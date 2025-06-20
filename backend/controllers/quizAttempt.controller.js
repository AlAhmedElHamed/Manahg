const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Course = require('../models/course.model');
const QuestionBank = require('../models/questionBank.model');
const Certificate = require('../models/certificate.model');
const mongoose = require('mongoose');
 

const { ObjectId } = mongoose.Types;

/**
 * Helper function to get randomized questions from question banks
 * @param {Object} quiz - The quiz object
 * @param {String} userId - The user ID
 * @returns {Array} Array of questions for the attempt
 */
async function getRandomizedQuestionsFromBanks(quiz, userId) {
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
      
      // Check if we need to prevent repetition
      if (quiz.questionBankSettings && quiz.questionBankSettings.preventRepetition) {
        // Get previous attempts by this user for this quiz
        const previousAttempts = await QuizAttempt.find({
          quizId: quiz._id,
          userId,
          status: 'completed'
        }).sort({ startTime: -1 }).limit(3); // Look at last 3 attempts
        
        if (previousAttempts.length > 0) {
          // Get all question IDs from previous attempts
          const previousQuestionIds = new Set();
          previousAttempts.forEach(attempt => {
            if (attempt.questions) {
              attempt.questions.forEach(q => {
                if (q._id) previousQuestionIds.add(q._id.toString());
              });
            }
          });
          
          // Filter out questions that were in recent attempts
          eligibleQuestions = eligibleQuestions.filter(q => 
            !previousQuestionIds.has(q._id.toString())
          );
          
          // If we've filtered out too many, add some back to meet minimum
          if (eligibleQuestions.length < numToSelect && questionBank.questions.length >= numToSelect) {
            // Sort by least recently used
            const remainingQuestions = questionBank.questions.filter(q => 
              !eligibleQuestions.some(eq => eq._id.toString() === q._id.toString())
            );
            
            // Add questions until we have enough
            while (eligibleQuestions.length < numToSelect && remainingQuestions.length > 0) {
              eligibleQuestions.push(remainingQuestions.shift());
            }
          }
        }
      }
      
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
 * @param {Array} questions - Array of questions
 * @param {Number} count - Number of questions to select
 * @returns {Array} Array of selected questions
 */
function selectRandomQuestions(questions, count) {
  // If we don't have enough questions, return all of them
  if (questions.length <= count) return [...questions];
  
  // Createconst questionsCopy = mockData.quizAttempt_controller_questionsCopy;id modifying the original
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
 * Helper function to shuffle an array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @retconst shuffled = mockData.quizAttempt_controller_shuffled; */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Helper function to issue a certificate when a student passes a quiz
 * @param {Object} quiz - The quiz object
 * @param {Object} attempt - The quiz attempt object
 * @param {Object} user - The user object
 * @returns {Object} The created certificate
 */
async function issueCertificate(quiz, attempt, user) {
  try {
    // Check if a certificate already exists for this user and quiz
    const existingCertificate = await Certificate.findOne({
      userId: user._id,
      quizId: quiz._id,
      courseId: quiz.courseId
    });
    
    if (existingCertificate) {
      // Update existing certificate
      existingCertificate.attemptId = attempt._id;
      existingCertificate.score = attempt.score;
      existingCertificate.issueDate = new Date();
      await existingCertificate.save();
      return existingCertificate;
    }
    
    // Create new certificate
    const newCertificate = new Certificate({
      userId: user._id,
      quizId: quiz._id,
      courseId: quiz.courseId,
      attemptId: attempt._id,
      score: attempt.score,
      title: quiz.certificate.title || 'Certificate of Completion',
      message: quiz.certificate.message || `This is to certify that ${user.firstName} ${user.lastName} has successfully completed the quiz ${quiz.title}`,
      template: quiz.certificate.template || 'default',
      issuerName: quiz.certificate.issuerName || '',
      issuerTitle: quiz.certificate.issuerTitle || '',
      issueDate: new Date(),
      expiryDate: quiz.certificate.expiryDays ? new Date(Date.now() + quiz.certificate.expiryDays * 24 * 60 * 60 * 1000) : null,
      verified: false
    });
    
    await newCertificate.save();
    return newCertificate;
  } catch (error) {
    console.error('Error issuing certificate:', error);
    throw error;
  }
}

/**
 * Helper function to calculate quiz score
 * @param {Object} attempt - The quiz attempt object
 * @param {Object} quiz - The quiz object
 * @returns {Object} Object containing score, totalPoints, and earnedPoints
 */
async function calculateQuizScore(attempt, quiz) {
  let totalPoints = 0;
  let earnedPoints = 0;
  
  // Get all answers from the attempt
  const answers = attempt.answers || [];
  
  // Process each question in the quiz
  for (const question of quiz.questions) {
    // Add question points to total
    const questionPoints = question.points || 1;
    totalPoints += questionPoints;
    
    // Find the answer for this question
    const answer = answers.find(a => a.questionId.toString() === question._id.toString());
    
    // If no answer was provided, skip to next question
    if (!answer) continue;
    
    // Grade based on question type
    switch (question.questionType) {
      case 'multiple_choice':
        // Check if all correct options are selected and no incorrect ones
        const correctOptions = question.options
          .filter(opt => opt.isCorrect)
          .map(opt => opt._id.toString());
        
        const selectedOptions = answer.selectedOptions
          .map(opt => opt.toString());
        
        // All correct options must be selected and no incorrect ones
        if (
          correctOptions.every(opt => selectedOptions.includes(opt)) &&
          selectedOptions.every(opt => correctOptions.includes(opt))
        ) {
          earnedPoints += questionPoints;
        }
        break;
        
      case 'single_choice':
      case 'true_false':
        // Check if the selected option is correct
        if (answer.selectedOptions && answer.selectedOptions.length === 1) {
          const selectedOption = answer.selectedOptions[0].toString();
          const correctOption = question.options.find(opt => opt.isCorrect);
          
          if (correctOption && selectedOption === correctOption._id.toString()) {
            earnedPoints += questionPoints;
          }
        }
        break;
        
      case 'short_answer':
        // Check if the answer matches any of the correct answers (case insensitive)
        if (answer.textAnswer && question.correctAnswers && question.correctAnswers.length > 0) {
          const userAnswer = answer.textAnswer.toLowerCase().trim();
          const correctAnswers = question.correctAnswers.map(ans => ans.toLowerCase().trim());
          
          if (correctAnswers.includes(userAnswer)) {
            earnedPoints += questionPoints;
          }
        }
        break;
        
      case 'matching':
        // Check if all pairs are correctly matched
        if (answer.matchingAnswers && answer.matchingAnswers.length > 0 && question.matchingPairs) {
          let allCorrect = true;
          
          for (const pair of question.matchingPairs) {
            const userMatch = answer.matchingAnswers.find(m => m.leftId.toString() === pair._id.toString());
            
            if (!userMatch || userMatch.rightId.toString() !== pair.rightId.toString()) {
              allCorrect = false;
              break;
            }
          }
          
          if (allCorrect) {
            earnedPoints += questionPoints;
          }
        }
        break;
        
      case 'fill_in_blanks':
        // Check if all blanks are filled correctly
        if (answer.blankAnswers && answer.blankAnswers.length > 0 && question.blanks) {
          let allBlanksCorrect = true;
          
          for (const blank of question.blanks) {
            const userBlankAnswer = answer.blankAnswers.find(b => b.position === blank.position);
            
            if (
              !userBlankAnswer ||
              !blank.acceptableAnswers.some(
                ans => ans.toLowerCase().trim() === userBlankAnswer.answer.toLowerCase().trim()
              )
            ) {
              allBlanksCorrect = false;
              break;
            }
          }
          
          if (allBlanksCorrect) {
            earnedPoints += questionPoints;
          }
        }
        break;
        
      // For essay questions, they need manual grading
      case 'essay':
        // Skip automatic grading for essays
        break;
        
      // For advanced question types
      case 'drag_and_drop':
      case 'hotspot':
      case 'drawing':
        // These would need specific grading logic based on implementation
        // For now, we'll skip automatic grading for these types
        break;
    }
  }
  
  // Calculate percentage score
  const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  
  return { score, totalPoints, earnedPoints };
}

/**
 * Auto-submit a quiz attempt when time expires
 */
exports.autoSubmitQuizAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    
    // Find the attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Verify user ownership
    if (attempt.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You do not have permission to access this attempt' });
    }
    
    // Check if attempt is already completed
    if (attempt.status !== 'in_progress') {
      return res.status(400).json({ message: 'This attempt is already completed' });
    }
    
    // Get the quiz
    const quiz = await Quiz.findById(attempt.quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Calculate score
    const { score, totalPoints, earnedPoints } = await calculateQuizScore(attempt, quiz);
    
    // Update attempt
    attempt.status = 'timed_out';
    attempt.endTime = new Date();
    attempt.score = score;
    attempt.totalPoints = totalPoints;
    attempt.earnedPoints = earnedPoints;
    attempt.timeSpent = Math.floor((attempt.endTime - attempt.startTime) / 1000); // in seconds
    
    await attempt.save();
    
    // Check if student passed and issue certificate if applicable
    if (score >= quiz.passingScore && quiz.certificate && quiz.certificate.enabled) {
      await issueCertificate(quiz, attempt, req.user);
    }
    
    return res.status(200).json({
      message: 'Quiz auto-submitted successfully',
      attempt
    });
    
  } catch (error) {
    console.error('Error auto-submitting quiz:', error);
    return res.status(500).json({ message: 'Failed to auto-submit quiz', error: error.message });
  }
};

/**
 * Start a new quiz attempt
 */
exports.startQuizAttempt = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course access
    const course = await Course.findById(quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is enrolled in the course
    const isEnrolled = course.students && course.students.some(student => student.toString() === req.user._id.toString());
    
    if (!isEnrolled) {
      return res.status(403).json({ message: 'You must be enrolled in this course to take the quiz' });
    }
    
    // Check if quiz is published
    if (!quiz.isPublished) {
      return res.status(403).json({ message: 'This quiz is not available yet' });
    }
    
    // Check if user has reached maximum attempts
    const previousAttempts = await QuizAttempt.find({ 
      quizId, 
      userId: req.user._id,
      status: { $in: ['completed', 'timed_out'] }
    });
    
    if (previousAttempts.length >= quiz.maxAttempts && !quiz.allowRetake) {
      return res.status(403).json({ message: 'You have reached the maximum number of attempts for this quiz' });
    }
    
    // Determine questions for this attempt
    let attemptQuestions = [];
    let maxScore = 0;
    
    // Check if quiz uses question banks
    if (quiz.useQuestionBanks && quiz.questionBanks && quiz.questionBanks.length > 0) {
      // Get questions from question banks
      attemptQuestions = await getRandomizedQuestionsFromBanks(quiz, req.user._id);
      maxScore = attemptQuestions.reduce((total, question) => total + question.points, 0);
    } else {
      // Use regular questions
      attemptQuestions = quiz.questions;
      maxScore = quiz.questions.reduce((total, question) => total + question.points, 0);
      
      // Randomize questions if enabled
      if (quiz.randomizeQuestions) {
        attemptQuestions = shuffleArray([...attemptQuestions]);
      }
    }
    
    // Create a new attempt
    const newAttempt = new QuizAttempt({
      quizId,
      userId: req.user._id,
      courseId: quiz.courseId,
      startTime: new Date(),
      status: 'in_progress',
      attemptNumber: previousAttempts.length + 1,
      maxScore,
      questions: attemptQuestions
    });
    
    await newAttempt.save();
    
    return res.status(201).json({
      message: 'Quiz attempt started successfully',
      attempt: newAttempt
    });
    
  } catch (error) {
    console.error('Error starting quiz attempt:', error);
    return res.status(500).json({ message: 'Failed to start quiz attempt', error: error.message });
  }
};

/**
 * Submit an answer for a question
 */
exports.submitAnswer = async (req, res) => {
  try {
    const { attemptId, questionId } = req.params;
    const answerData = req.body;
    
    // Find the attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Validate user ownership
    if (attempt.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You do not have permission to submit answers for this attempt' });
    }
    
    // Check if attempt is still in progress
    if (attempt.status !== 'in_progress') {
      return res.status(403).json({ message: 'This quiz attempt is no longer active' });
    }
    
    // Find the quiz
    const quiz = await Quiz.findById(attempt.quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Find the question
    const question = quiz.questions.find(q => q._id.toString() === questionId);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Check if answer already exists for this question
    const existingAnswerIndex = attempt.answers.findIndex(a => a.questionId.toString() === questionId);
    
    // Prepare the answer object
    const answer = {
      questionId: new ObjectId(questionId),
      questionType: question.questionType,
      ...answerData
    };
    
    // Auto-grade the answer if possible
    if (['multiple_choice', 'single_choice', 'true_false'].includes(question.questionType)) {
      // For multiple choice, single choice, and true/false questions
      if (question.questionType === 'multiple_choice') {
        // Check if all correct options are selected and no incorrect options are selected
        const selectedOptionIds = answer.selectedOptions.map(id => id.toString());
        const correctOptionIds = question.options
          .filter(option => option.isCorrect)
          .map(option => option._id.toString());
        
        const allCorrectSelected = correctOptionIds.every(id => selectedOptionIds.includes(id));
        const noIncorrectSelected = selectedOptionIds.every(id => correctOptionIds.includes(id));
        
        answer.isCorrect = allCorrectSelected && noIncorrectSelected;
        answer.pointsEarned = answer.isCorrect ? question.points : 0;
      } else {
        // For single choice and true/false
        const selectedOptionId = answer.selectedOptions[0].toString();
        const correctOption = question.options.find(option => option.isCorrect);
        
        if (correctOption) {
          answer.isCorrect = selectedOptionId === correctOption._id.toString();
          answer.pointsEarned = answer.isCorrect ? question.points : 0;
        }
      }
    } else if (question.questionType === 'short_answer') {
      // For short answer questions, do a case-insensitive match
      const userAnswer = answer.textAnswer.trim().toLowerCase();
      const correctAnswer = question.correctAnswer.trim().toLowerCase();
      
      answer.isCorrect = userAnswer === correctAnswer;
      answer.pointsEarned = answer.isCorrect ? question.points : 0;
    } else if (question.questionType === 'fill_in_blanks') {
      // For fill in the blanks, check each blank
      const userAnswers = answer.blankAnswers || [];
      const correctAnswers = question.blanks || [];
      
      let allCorrect = true;
      
      if (userAnswers.length === correctAnswers.length) {
        for (let i = 0; i < userAnswers.length; i++) {
          const userBlank = userAnswers.find(b => b.position === correctAnswers[i].position);
          
          if (!userBlank || userBlank.answer.trim().toLowerCase() !== correctAnswers[i].answer.trim().toLowerCase()) {
            allCorrect = false;
            break;
          }
        }
      } else {
        allCorrect = false;
      }
      
      answer.isCorrect = allCorrect;
      answer.pointsEarned = answer.isCorrect ? question.points : 0;
    } else if (question.questionType === 'matching') {
      // For matching questions, check all pairs
      const userMatches = answer.matchingAnswers || [];
      const correctMatches = question.matchingPairs || [];
      
      let allCorrect = true;
      
      if (userMatches.length === correctMatches.length) {
        for (let i = 0; i < correctMatches.length; i++) {
          const correctLeft = correctMatches[i].left;
          const correctRight = correctMatches[i].right;
          
          const userMatch = userMatches.find(m => 
            m.leftId.toString() === correctMatches[i]._id.toString()
          );
          
          if (!userMatch || userMatch.rightId.toString() !== correctMatches[i]._id.toString()) {
            allCorrect = false;
            break;
          }
        }
      } else {
        allCorrect = false;
      }
      
      answer.isCorrect = allCorrect;
      answer.pointsEarned = answer.isCorrect ? question.points : 0;
    } else {
      // For essay questions, mark as needing manual grading
      answer.isCorrect = null;
      answer.pointsEarned = 0;
    }
    
    // Update or add the answer
    if (existingAnswerIndex !== -1) {
      attempt.answers[existingAnswerIndex] = answer;
    } else {
      attempt.answers.push(answer);
    }
    
    // Update the attempt's time spent
    const now = new Date();
    const timeSpentMs = now - new Date(attempt.startTime);
    attempt.timeSpent = Math.floor(timeSpentMs / 1000); // Convert to seconds
    
    await attempt.save();
    
    return res.status(200).json({
      message: 'Answer submitted successfully',
      answer
    });
    
  } catch (error) {
    console.error('Error submitting answer:', error);
    return res.status(500).json({ message: 'Failed to submit answer', error: error.message });
  }
};

/**
 * Complete a quiz attempt
 */
exports.completeQuizAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    
    // Find the attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Validate user ownership
    if (attempt.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You do not have permission to complete this attempt' });
    }
    
    // Check if attempt is still in progress
    if (attempt.status !== 'in_progress') {
      return res.status(403).json({ message: 'This quiz attempt is no longer active' });
    }
    
    // Find the quiz
    const quiz = await Quiz.findById(attempt.quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Update attempt status and end time
    attempt.status = 'completed';
    attempt.endTime = new Date();
    
    // Calculate time spent
    const timeSpentMs = new Date(attempt.endTime) - new Date(attempt.startTime);
    attempt.timeSpent = Math.floor(timeSpentMs / 1000); // Convert to seconds
    
    // Calculate score
    const totalPoints = attempt.answers.reduce((total, answer) => total + (answer.pointsEarned || 0), 0);
    attempt.score = totalPoints;
    
    // Calculate percentage
    if (attempt.maxScore > 0) {
      attempt.percentage = (attempt.score / attempt.maxScore) * 100;
    }
    
    // Determine if passed
    attempt.passed = attempt.percentage >= quiz.passingScore;
    
    // Issue certificate if passed and certificates are enabled
    if (attempt.passed && quiz.certificate && quiz.certificate.enabled) {
      // Check if a certificate already exists
      const existingCertificate = await Certificate.findOne({
        userId: req.user._id,
        quizId: quiz._id,
        quizAttemptId: attempt._id
      });
      
      if (!existingCertificate) {
        // Create a new certificate
        const newCertificate = new Certificate({
          userId: req.user._id,
          courseId: quiz.courseId,
          quizId: quiz._id,
          quizAttemptId: attempt._id,
          title: quiz.certificate.title || 'Certificate of Completion',
          recipientName: `${req.user.firstName} ${req.user.lastName}`,
          issuerName: quiz.certificate.issuerName || course.instructor.name || 'Course Instructor',
          issuerTitle: quiz.certificate.issuerTitle || 'Instructor',
          message: quiz.certificate.message || `This is to certify that ${req.user.firstName} ${req.user.lastName} has successfully completed the quiz "${quiz.title}"`,
          templateUsed: quiz.certificate.template || 'default',
          certificateUrl: `/certificates/${attempt._id}`,
          status: 'active'
        });
        
        await newCertificate.save();
        
        // Update attempt with certificate info
        attempt.certificateIssued = true;
        attempt.certificateUrl = newCertificate.certificateUrl;
      }
    }
    
    await attempt.save();
    
    return res.status(200).json({
      message: 'Quiz attempt completed successfully',
      attempt
    });
    
  } catch (error) {
    console.error('Error completing quiz attempt:', error);
    return res.status(500).json({ message: 'Failed to complete quiz attempt', error: error.message });
  }
};

/**
 * Get all attempts for a quiz by a user
 */
exports.getUserQuizAttempts = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Get all attempts by the user
    const attempts = await QuizAttempt.find({ 
      quizId, 
      userId: req.user._id 
    }).sort({ startTime: -1 });
    
    return res.status(200).json(attempts);
    
  } catch (error) {
    console.error('Error getting user quiz attempts:', error);
    return res.status(500).json({ message: 'Failed to get quiz attempts', error: error.message });
  }
};

/**
 * Get a specific quiz attempt
 */
exports.getQuizAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    
    // Find the attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Validate user ownership or instructor access
    const quiz = await Quiz.findById(attempt.quizId);
    const course = await Course.findById(attempt.courseId);
    
    const isOwner = attempt.userId.toString() === req.user._id.toString();
    const isInstructor = course && course.instructor.toString() === req.user._id.toString();
    
    if (!isOwner && !isInstructor) {
      return res.status(403).json({ message: 'You do not have permission to view this attempt' });
    }
    
    return res.status(200).json(attempt);
    
  } catch (error) {
    console.error('Error getting quiz attempt:', error);
    return res.status(500).json({ message: 'Failed to get quiz attempt', error: error.message });
  }
};

/**
 * Grade an essay or short answer question
 */
exports.gradeQuestion = async (req, res) => {
  try {
    const { attemptId, questionId } = req.params;
    const { pointsEarned, gradingNotes } = req.body;
    
    // Find the attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Find the quiz
    const quiz = await Quiz.findById(attempt.quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate instructor access
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to grade this attempt' });
    }
    
    // Find the question in the quiz
    const question = quiz.questions.find(q => q._id.toString() === questionId);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Find the answer in the attempt
    const answerIndex = attempt.answers.findIndex(a => a.questionId.toString() === questionId);
    
    if (answerIndex === -1) {
      return res.status(404).json({ message: 'Answer not found' });
    }
    
    // Update the answer with grading information
    attempt.answers[answerIndex].pointsEarned = Math.min(pointsEarned, question.points);
    attempt.answers[answerIndex].isCorrect = pointsEarned >= question.points;
    attempt.answers[answerIndex].gradedBy = req.user._id;
    attempt.answers[answerIndex].gradingNotes = gradingNotes;
    
    // Recalculate score and percentage
    const totalPoints = attempt.answers.reduce((total, answer) => total + (answer.pointsEarned || 0), 0);
    attempt.score = totalPoints;
    
    if (attempt.maxScore > 0) {
      attempt.percentage = (attempt.score / attempt.maxScore) * 100;
    }
    
    // Update passed status
    attempt.passed = attempt.percentage >= quiz.passingScore;
    
    // Issue certificate if passed and certificates are enabled
    if (attempt.passed && quiz.certificate && quiz.certificate.enabled && !attempt.certificateIssued) {
      // Create a new certificate
      const newCertificate = new Certificate({
        userId: attempt.userId,
        courseId: quiz.courseId,
        quizId: quiz._id,
        quizAttemptId: attempt._id,
        title: quiz.certificate.title || 'Certificate of Completion',
        recipientName: `${req.user.firstName} ${req.user.lastName}`,
        issuerName: quiz.certificate.issuerName || course.instructor.name || 'Course Instructor',
        issuerTitle: quiz.certificate.issuerTitle || 'Instructor',
        message: quiz.certificate.message || `This is to certify that the student has successfully completed the quiz "${quiz.title}"`,
        templateUsed: quiz.certificate.template || 'default',
        certificateUrl: `/certificates/${attempt._id}`,
        status: 'active'
      });
      
      await newCertificate.save();
      
      // Update attempt with certificate info
      attempt.certificateIssued = true;
      attempt.certificateUrl = newCertificate.certificateUrl;
    }
    
    await attempt.save();
    
    return res.status(200).json({
      message: 'Question graded successfully',
      attempt
    });
    
  } catch (error) {
    console.error('Error grading question:', error);
    return res.status(500).json({ message: 'Failed to grade question', error: error.message });
  }
};

/**
 * Get all attempts for a quiz (instructor only)
 */
exports.getAllQuizAttempts = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate instructor access
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to view these attempts' });
    }
    
    // Get all attempts for the quiz
    const attempts = await QuizAttempt.find({ quizId })
      .sort({ startTime: -1 })
      .populate('userId', 'firstName lastName email');
    
    return res.status(200).json(attempts);
    
  } catch (error) {
    console.error('Error getting all quiz attempts:', error);
    return res.status(500).json({ message: 'Failed to get quiz attempts', error: error.message });
  }
};

/**
 * Get quiz results analytics (instructor only)
 */
exports.getQuizAnalytics = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate instructor access
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to view these analytics' });
    }
    
    // Get all completed attempts for the quiz
    const attempts = await QuizAttempt.find({ 
      quizId,
      status: 'completed'
    });
    
    // Calculate analytics
    const totalAttempts = attempts.length;
    const passedAttempts = attempts.filter(a => a.passed).length;
    const passingRate = totalAttempts > 0 ? (passedAttempts / totalAttempts) * 100 : 0;
    
    // Calculate average score
    const totalScore = attempts.reduce((sum, attempt) => sum + attempt.percentage, 0);
    const averageScore = totalAttempts > 0 ? totalScore / totalAttempts : 0;
    
    // Calculate average time spent (in seconds)
    const totalTimeSpent = attempts.reduce((sum, attempt) => sum + attempt.timeSpent, 0);
    const averageTimeSpent = totalAttempts > 0 ? totalTimeSpent / totalAttempts : 0;
    
    // Calculate question-specific analytics
    const questionAnalytics = quiz.questions.map(question => {
      const questionId = question._id.toString();
      const answersForQuestion = attempts.flatMap(attempt => 
        attempt.answers.filter(answer => answer.questionId.toString() === questionId)
      );
      
      const totalAnswers = answersForQuestion.length;
      const correctAnswers = answersForQuestion.filter(answer => answer.isCorrect).length;
      const correctRate = totalAnswers > 0 ? (correctAnswers / totalAnswers) * 100 : 0;
      
      return {
        questionId,
        questionText: question.questionText,
        questionType: question.questionType,
        totalAnswers,
        correctAnswers,
        correctRate,
        averagePoints: totalAnswers > 0 
          ? answersForQuestion.reduce((sum, answer) => sum + (answer.pointsEarned || 0), 0) / totalAnswers 
          : 0
      };
    });
    
    // Calculate unique students
    const uniqueStudents = new Set(attempts.map(a => a.userId.toString())).size;
    
    // Calculate certificates issued
    const certificatesIssued = attempts.filter(a => a.certificateIssued).length;
    
    const analytics = {
      totalAttempts,
      uniqueStudents,
      passedAttempts,
      passingRate,
      averageScore,
      averageTimeSpent,
      certificatesIssued,
      questionAnalytics
    };
    
    return res.status(200).json(analytics);
    
  } catch (error) {
    console.error('Error getting quiz analytics:', error);
    return res.status(500).json({ message: 'Failed to get quiz analytics', error: error.message });
  }
};
