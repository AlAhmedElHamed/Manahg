const Quiz = require('../models/quiz.model');
const QuestionBank = require('../models/questionBank.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
 

const { ObjectId } = mongoose.Types;

/**
 * Helper function to get randomized questions from question banks
 * Similar to the one in quizAttempt.controller.js but simplified for preview
 */
async function getRandomizedQuestionsFromBanks(quiz) {
  try {
    // Array to hold selected questions
    let selectedQuestions = [];
    
    // Process each question bank
    for (const bankConfig of quiz.questionBanks) {
      // Skip if bank is not properly configured
      if (!bankConfig.bankId) continue;
      
      // Get the question bank
      const questionBank = await QuestionBank.findById(bankConfig.bankId);
      if (!questionBank || !questionBank.questions || questionBank.questions.length === 0) continue;
      
      // Filter questions based on difficulty if specified
      let eligibleQuestions = questionBank.questions;
      if (bankConfig.difficultyLevel && bankConfig.difficultyLevel !== 'any') {
        // For now, we don't have difficulty on individual questions, so we'll use the bank's difficulty
        if (questionBank.difficulty !== bankConfig.difficultyLevel && questionBank.difficulty !== 'mixed') {
          continue;
        }
      }
      
      // Filter by categories if specified
      if (bankConfig.categories && bankConfig.categories.length > 0) {
        // This would require category on individual questions, which we don't have yet
        // For now, we'll just use the bank's category
        if (bankConfig.categories.indexOf(questionBank.category) === -1) {
          continue;
        }
      }
      
      // Filter by tags if specified
      if (bankConfig.tags && bankConfig.tags.length > 0 && questionBank.tags) {
        // Check if there's at least one matching tag
        const hasMatchingTag = questionBank.tags.some(tag => bankConfig.tags.includes(tag));
        if (!hasMatchingTag) {
          continue;
        }
      }
      
      // Determine how many questions to select
      const numToSelect = Math.min(bankConfig.questionsToSelect, eligibleQuestions.length);
      
      // Select random questions
      const bankQuestions = selectRandomQuestions(eligibleQuestions, numToSelect);
      
      // Add selected questions to the list
      selectedQuestions = [...selectedQuestions, ...bankQuestions];
    }
    
    // If we didn't get any questions from banks, use the quiz's regular questions
    if (selectedQuestions.length === 0) {
      return quiz.randomizeQuestions ? shuffleArray([...quiz.questions]) : quiz.questions;
    }
    
    // Apply selection strategy if configured
    if (quiz.questionBankSettings && quiz.questionBankSettings.selectionStrategy) {
      switch (quiz.questionBankSettings.selectionStrategy) {
        case 'difficulty_balanced':
          // This would require difficulty on individual questions
          // For now, we'll just shuffle
          selectedQuestions = shuffleArray(selectedQuestions);
          break;
        case 'category_balanced':
          // This would require category on individual questions
          // For now, we'll just shuffle
          selectedQuestions = shuffleArray(selectedQuestions);
          break;
        case 'random':
        default:
          selectedQuestions = shuffleArray(selectedQuestions);
      }
    } else {
      // Default to random shuffle
      selectedQuestions = shuffleArray(selectedQuestions);
    }
    
    return selectedQuestions;
  } catch (error) {
    console.error('Error getting randomized questions from banks:', error);
    // Fallback to quiz questions
    return quiz.questions;
  }
}

/**
 * Helper function to select random questions from an array
 */
function selectRandomQuestions(questions, count) {
  // If we don't have enough questions, return all of them
  if (questions.length <= count) return [...questions];
  
  // Createconst questionsCopy = mockData.quizPreview_controller_questionsCopy;id modifying the original
  const questionsCopy = [...questions];
  const selected = [];
  
  // Select random questions
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * questionsCopy.length);
    selected.push(questionsCopy.splice(randomIndex, 1)[0]);
  }
  
  return selected;
}

/**
 * Helper function to shuffle an array uconst shuffled = mockData.quizPreview_controller_shuffled; */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate a preview of a quiz with randomized questions from banks
 */
exports.previewQuizWithRandomQuestions = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to preview this quiz' });
    }
    
    // Create a preview version of the quiz
    const previewQuiz = { ...quiz.toObject() };
    
    // Check if quiz uses question banks
    if (previewQuiz.useQuestionBanks && previewQuiz.questionBanks && previewQuiz.questionBanks.length > 0) {
      // Get randomized questions from banks
      const randomizedQuestions = await getRandomizedQuestionsFromBanks(previewQuiz);
      previewQuiz.questions = randomizedQuestions;
    } else if (previewQuiz.randomizeQuestions) {
      // Just randomize the existing questions
      previewQuiz.questions = shuffleArray(previewQuiz.questions);
    }
    
    return res.status(200).json({
      message: 'Quiz preview generated successfully',
      quiz: previewQuiz
    });
    
  } catch (error) {
    console.error('Error generating quiz preview:', error);
    return res.status(500).json({ message: 'Failed to generate quiz preview', error: error.message });
  }
};
