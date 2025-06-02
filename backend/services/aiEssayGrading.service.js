const axios = require('axios');
const config = require('../config/config');
const QuizAttempt = require('../models/quizAttempt.model');
const Quiz = require('../models/quiz.model');

/**
 * AI Essay Grading Service
 * 
 * Handles AI-powered grading of essay and short answer questions
 */

/**
 * Grade an essay or short answer using AI
 * @param {String} text - The student's essay or short answer text
 * @param {Object} criteria - Grading criteria and rubric
 * @param {Number} maxScore - Maximum possible score
 * @returns {Promise<Object>} - Grading result with score and feedback
 */
exports.gradeEssay = async (text, criteria, maxScore) => {
  try {
    if (!text || text.trim() === '') {
      return {
        score: 0,
        feedback: 'No answer provided.',
        confidenceScore: 1.0
      };
    }
    
    // Prepare the prompt for the AI model
    const prompt = createGradingPrompt(text, criteria, maxScore);
    
    // Call the AI model API (OpenAI GPT or similar)
    const response = await axios.post(
      config.ai.endpoint,
      {
        model: config.ai.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert educational assessor tasked with grading student essays and short answers. Provide fair, consistent, and detailed feedback.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.ai.apiKey}`
        }
      }
    );
    
    // Parse the AI response
    const aiResponse = response.data.choices[0].message.content;
    const gradingResult = parseAIResponse(aiResponse);
    
    return {
      ...gradingResult,
      originalText: text,
      aiResponse
    };
  } catch (error) {
    console.error('Error grading essay with AI:', error);
    throw new Error('Failed to grade essay with AI');
  }
};

/**
 * Create a grading prompt for the AI model
 * @param {String} text - The student's essay or short answer text
 * @param {Object} criteria - Grading criteria and rubric
 * @param {Number} maxScore - Maximum possible score
 * @returns {String} - Formatted prompt for the AI model
 */
const createGradingPrompt = (text, criteria, maxScore) => {
  let prompt = `Grade the following student response according to the provided criteria. The maximum score is ${maxScore} points.\n\n`;
  
  prompt += `STUDENT RESPONSE:\n"${text}"\n\n`;
  
  prompt += 'GRADING CRITERIA:\n';
  if (criteria.rubric) {
    prompt += 'Rubric:\n';
    criteria.rubric.forEach((item, index) => {
      prompt += `${index + 1}. ${item.criterion} (${item.weight}% of total score)\n`;
      if (item.levels) {
        item.levels.forEach(level => {
          prompt += `   - ${level.score} points: ${level.description}\n`;
        });
      }
    });
  }
  
  if (criteria.keyPoints) {
    prompt += '\nKey Points to Look For:\n';
    criteria.keyPoints.forEach((point, index) => {
      prompt += `${index + 1}. ${point}\n`;
    });
  }
  
  if (criteria.keywords) {
    prompt += '\nImportant Keywords/Concepts:\n';
    prompt += criteria.keywords.join(', ') + '\n';
  }
  
  prompt += `\nPlease provide your assessment in the following JSON format:
{
  "score": [numerical score between 0 and ${maxScore}],
  "feedback": [detailed feedback explaining the score, strengths, and areas for improvement],
  "breakdown": [
    {
      "criterion": [name of criterion],
      "score": [points awarded for this criterion],
      "feedback": [specific feedback for this criterion]
    },
    ...
  ],
  "confidenceScore": [your confidence in this assessment from 0.0 to 1.0]
}`;
  
  return prompt;
};

/**
 * Parse the AI response into a structured grading result
 * @param {String} aiResponse - The raw response from the AI model
 * @returns {Object} - Structured grading result
 */
const parseAIResponse = (aiResponse) => {
  try {
    // Extract JSON from the response (in case there's additional text)
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const jsonResponse = JSON.parse(jsonMatch[0]);
      
      // Validate the required fields
      if (typeof jsonResponse.score !== 'number') {
        throw new Error('Invalid score in AI response');
      }
      
      if (!jsonResponse.feedback) {
        throw new Error('Missing feedback in AI response');
      }
      
      return {
        score: jsonResponse.score,
        feedback: jsonResponse.feedback,
        breakdown: jsonResponse.breakdown || [],
        confidenceScore: jsonResponse.confidenceScore || 0.8
      };
    } else {
      // Fallback if JSON parsing fails
      return {
        score: 0,
        feedback: 'Unable to parse AI grading response. Please try again or grade manually.',
        confidenceScore: 0
      };
    }
  } catch (error) {
    console.error('Error parsing AI response:', error);
    return {
      score: 0,
      feedback: 'Error processing AI grading result. Please try again or grade manually.',
      confidenceScore: 0
    };
  }
};

/**
 * Grade a quiz attempt's essay questions using AI
 * @param {String} attemptId - The quiz attempt ID
 * @returns {Promise<Object>} - Grading results for all essay questions
 */
exports.gradeQuizAttemptEssays = async (attemptId) => {
  try {
    // Find the quiz attempt
    const attempt = await QuizAttempt.findById(attemptId)
      .populate({
        path: 'quiz',
        populate: {
          path: 'questions',
          match: { questionType: { $in: ['essay', 'short_answer'] } }
        }
      });
    
    if (!attempt) {
      throw new Error('Quiz attempt not found');
    }
    
    // Get essay questions from the quiz
    const essayQuestions = attempt.quiz.questions;
    
    if (!essayQuestions || essayQuestions.length === 0) {
      return {
        message: 'No essay questions found in this quiz',
        gradedQuestions: []
      };
    }
    
    // Grade each essay question
    const gradingResults = [];
    
    for (const question of essayQuestions) {
      // Find the student's answer for this question
      const answer = attempt.answers.find(a => a.questionId.toString() === question._id.toString());
      
      if (!answer || !answer.textAnswer) {
        gradingResults.push({
          questionId: question._id,
          originalScore: 0,
          aiScore: 0,
          feedback: 'No answer provided',
          status: 'graded',
          confidenceScore: 1.0
        });
        continue;
      }
      
      // Prepare grading criteria
      const criteria = {
        rubric: question.gradingRubric || [],
        keyPoints: question.keyPoints || [],
        keywords: question.keywords || []
      };
      
      // Grade the essay
      const gradingResult = await exports.gradeEssay(
        answer.textAnswer,
        criteria,
        question.points
      );
      
      // Add to results
      gradingResults.push({
        questionId: question._id,
        questionText: question.questionText,
        originalScore: answer.score || 0,
        aiScore: gradingResult.score,
        feedback: gradingResult.feedback,
        breakdown: gradingResult.breakdown,
        status: 'ai_graded',
        confidenceScore: gradingResult.confidenceScore
      });
      
      // Update the answer with AI grading result
      answer.aiGradingResult = {
        score: gradingResult.score,
        feedback: gradingResult.feedback,
        breakdown: gradingResult.breakdown,
        confidenceScore: gradingResult.confidenceScore,
        gradedAt: new Date()
      };
      
      // If auto-accept AI grades is enabled, update the score
      if (attempt.quiz.aiGradingSettings && attempt.quiz.aiGradingSettings.autoAcceptGrades) {
        answer.score = gradingResult.score;
        answer.feedback = gradingResult.feedback;
        answer.gradedBy = 'ai';
        answer.gradedAt = new Date();
      }
    }
    
    // Save the updated attempt
    await attempt.save();
    
    // Recalculate quiz score if auto-accept is enabled
    if (attempt.quiz.aiGradingSettings && attempt.quiz.aiGradingSettings.autoAcceptGrades) {
      await recalculateQuizScore(attempt);
    }
    
    return {
      message: 'Essay questions graded successfully',
      gradedQuestions: gradingResults
    };
  } catch (error) {
    console.error('Error grading quiz attempt essays:', error);
    throw new Error('Failed to grade quiz attempt essays');
  }
};

/**
 * Accept or reject AI grading for a specific question
 * @param {String} attemptId - The quiz attempt ID
 * @param {String} questionId - The question ID
 * @param {Boolean} accept - Whether to accept the AI grading
 * @param {Object} overrides - Optional overrides for score and feedback
 * @returns {Promise<Object>} - Updated quiz attempt
 */
exports.processAIGradingResult = async (attemptId, questionId, accept, overrides = {}) => {
  try {
    // Find the quiz attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      throw new Error('Quiz attempt not found');
    }
    
    // Find the answer for this question
    const answer = attempt.answers.find(a => a.questionId.toString() === questionId);
    
    if (!answer) {
      throw new Error('Answer not found for this question');
    }
    
    if (!answer.aiGradingResult) {
      throw new Error('No AI grading result found for this question');
    }
    
    if (accept) {
      // Accept the AI grading, with optional overrides
      answer.score = overrides.score !== undefined ? overrides.score : answer.aiGradingResult.score;
      answer.feedback = overrides.feedback || answer.aiGradingResult.feedback;
      answer.gradedBy = 'ai_approved';
    } else {
      // Reject the AI grading and use instructor's values
      answer.score = overrides.score !== undefined ? overrides.score : answer.score;
      answer.feedback = overrides.feedback || '';
      answer.gradedBy = 'instructor';
    }
    
    answer.gradedAt = new Date();
    
    // Save the updated attempt
    await attempt.save();
    
    // Recalculate quiz score
    await recalculateQuizScore(attempt);
    
    return attempt;
  } catch (error) {
    console.error('Error processing AI grading result:', error);
    throw new Error('Failed to process AI grading result');
  }
};

/**
 * Recalculate the quiz score based on all answers
 * @param {Object} attempt - The quiz attempt object
 * @returns {Promise<Object>} - Updated quiz attempt
 */
const recalculateQuizScore = async (attempt) => {
  try {
    // Get the quiz
    const quiz = await Quiz.findById(attempt.quiz);
    
    if (!quiz) {
      throw new Error('Quiz not found');
    }
    
    // Calculate total points and earned points
    let totalPoints = 0;
    let earnedPoints = 0;
    
    for (const answer of attempt.answers) {
      // Find the question in the quiz
      const question = quiz.questions.find(q => q._id.toString() === answer.questionId.toString());
      
      if (question) {
        totalPoints += question.points;
        earnedPoints += answer.score || 0;
      }
    }
    
    // Update the attempt
    attempt.totalPoints = totalPoints;
    attempt.earnedPoints = earnedPoints;
    attempt.score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    
    // Check if the student passed
    attempt.passed = attempt.score >= quiz.passingScore;
    
    // Save the updated attempt
    await attempt.save();
    
    return attempt;
  } catch (error) {
    console.error('Error recalculating quiz score:', error);
    throw error;
  }
};

/**
 * Get AI grading suggestions for essay questions
 * @param {String} text - The essay text to analyze
 * @param {Object} question - The question object with grading criteria
 * @returns {Promise<Object>} - AI suggestions for grading
 */
exports.getGradingSuggestions = async (text, question) => {
  try {
    // Prepare grading criteria
    const criteria = {
      rubric: question.gradingRubric || [],
      keyPoints: question.keyPoints || [],
      keywords: question.keywords || []
    };
    
    // Get suggestions from AI
    const suggestions = await exports.gradeEssay(
      text,
      criteria,
      question.points
    );
    
    return {
      suggestions,
      question: {
        id: question._id,
        text: question.questionText,
        points: question.points
      }
    };
  } catch (error) {
    console.error('Error getting AI grading suggestions:', error);
    throw new Error('Failed to get AI grading suggestions');
  }
};
