const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const auditLogger = require('../utils/auditLogger');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Auto-Grading System Controller
 * Handles automatic grading of quizzes and assessments
 */

/**
 * Auto-grade quiz attempt
 * @route POST /api/instructor/quizzes/:quizId/attempts/:attemptId/auto-grade
 */
const autoGradeAttempt = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { quizId, attemptId } = req.params;
    const { overrideExisting = false, gradingCriteria = {} } = req.body;
    const instructorId = req.user.id;

    // Verify quiz ownership
    const quiz = await Quiz.findById(quizId)
      .populate('course', 'instructor');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    if (quiz.course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only grade your own quizzes'
      });
    }

    // Get quiz attempt
    const attempt = await QuizAttempt.findById(attemptId)
      .populate('student', 'firstName lastName email');
    
    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Quiz attempt not found'
      });
    }

    if (attempt.quiz.toString() !== quizId) {
      return res.status(400).json({
        success: false,
        message: 'Attempt does not belong to this quiz'
      });
    }

    // Check if already graded and override not allowed
    if (attempt.isGraded && !overrideExisting) {
      return res.status(400).json({
        success: false,
        message: 'Attempt already graded. Set overrideExisting to true to re-grade'
      });
    }

    // Perform auto-grading
    const gradingResult = await performAutoGrading(attempt, quiz, gradingCriteria);

    // Update attempt with grading results
    attempt.autoGrading = {
      status: 'completed',
      gradedAt: new Date(),
      gradedBy: instructorId,
      result: gradingResult,
      criteria: gradingCriteria
    };
    attempt.score = gradingResult.totalScore;
    attempt.maxScore = gradingResult.maxPossibleScore;
    attempt.percentage = (gradingResult.totalScore / gradingResult.maxPossibleScore) * 100;
    attempt.isGraded = true;
    attempt.gradedAt = new Date();
    
    await attempt.save();

    // Log the action
    await auditLogger.log({
      action: 'AUTO_GRADING_PERFORMED',
      userId: instructorId,
      resourceType: 'quiz_attempt',
      resourceId: attemptId,
      details: {
        quizId,
        studentId: attempt.student._id,
        score: gradingResult.totalScore,
        maxScore: gradingResult.maxPossibleScore,
        percentage: attempt.percentage,
        overrideExisting
      }
    });

    res.json({
      success: true,
      message: 'Auto-grading completed successfully',
      data: {
        attemptId,
        studentName: `${attempt.student.firstName} ${attempt.student.lastName}`,
        score: gradingResult.totalScore,
        maxScore: gradingResult.maxPossibleScore,
        percentage: attempt.percentage,
        gradingResult,
        gradedAt: attempt.gradedAt
      }
    });

  } catch (error) {
    console.error('Error auto-grading attempt:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to auto-grade attempt',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Bulk auto-grade quiz attempts
 * @route POST /api/instructor/quizzes/:quizId/bulk-auto-grade
 */
const bulkAutoGrade = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { quizId } = req.params;
    const { 
      attemptIds, 
      overrideExisting = false, 
      gradingCriteria = {},
      filterCriteria = {} 
    } = req.body;
    const instructorId = req.user.id;

    // Verify quiz ownership
    const quiz = await Quiz.findById(quizId)
      .populate('course', 'instructor');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    if (quiz.course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only grade your own quizzes'
      });
    }

    // Build query for attempts to grade
    let query = { quiz: quizId };
    
    if (attemptIds && attemptIds.length > 0) {
      query._id = { $in: attemptIds };
    }
    
    if (!overrideExisting) {
      query.isGraded = { $ne: true };
    }

    // Apply additional filter criteria
    if (filterCriteria.submittedAfter) {
      query.submittedAt = { $gte: new Date(filterCriteria.submittedAfter) };
    }
    if (filterCriteria.submittedBefore) {
      query.submittedAt = { ...query.submittedAt, $lte: new Date(filterCriteria.submittedBefore) };
    }

    const attempts = await QuizAttempt.find(query)
      .populate('student', 'firstName lastName email');

    if (attempts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No attempts found to grade'
      });
    }

    // Process auto-grading for each attempt
    const results = [];
    let successCount = 0;
    let failureCount = 0;

    for (const attempt of attempts) {
      try {
        const gradingResult = await performAutoGrading(attempt, quiz, gradingCriteria);
        
        attempt.autoGrading = {
          status: 'completed',
          gradedAt: new Date(),
          gradedBy: instructorId,
          result: gradingResult,
          criteria: gradingCriteria
        };
        attempt.score = gradingResult.totalScore;
        attempt.maxScore = gradingResult.maxPossibleScore;
        attempt.percentage = (gradingResult.totalScore / gradingResult.maxPossibleScore) * 100;
        attempt.isGraded = true;
        attempt.gradedAt = new Date();
        
        await attempt.save();
        
        results.push({
          attemptId: attempt._id,
          studentName: `${attempt.student.firstName} ${attempt.student.lastName}`,
          status: 'completed',
          score: gradingResult.totalScore,
          maxScore: gradingResult.maxPossibleScore,
          percentage: attempt.percentage
        });
        
        successCount++;
      } catch (error) {
        results.push({
          attemptId: attempt._id,
          studentName: `${attempt.student.firstName} ${attempt.student.lastName}`,
          status: 'failed',
          error: error.message
        });
        
        failureCount++;
      }
    }

    // Log the bulk action
    await auditLogger.log({
      action: 'BULK_AUTO_GRADING_PERFORMED',
      userId: instructorId,
      resourceType: 'quiz',
      resourceId: quizId,
      details: {
        totalAttempts: attempts.length,
        successfulGradings: successCount,
        failedGradings: failureCount,
        overrideExisting,
        filterCriteria
      }
    });

    res.json({
      success: true,
      message: 'Bulk auto-grading completed',
      data: {
        quizId,
        totalAttempts: attempts.length,
        successfulGradings: successCount,
        failedGradings: failureCount,
        results,
        processedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Error performing bulk auto-grading:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to perform bulk auto-grading',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get auto-grading settings
 * @route GET /api/instructor/quizzes/auto-grading-settings
 */
const getAutoGradingSettings = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // Get instructor's auto-grading settings
    const instructor = await User.findById(instructorId);
    
    const defaultSettings = {
      enableAutoGrading: true,
      gradingCriteria: {
        partialCredit: true,
        caseSensitive: false,
        ignoreWhitespace: true,
        allowTypos: false,
        typoTolerance: 0.8
      },
      questionTypes: {
        multipleChoice: { enabled: true, weight: 1.0 },
        trueFalse: { enabled: true, weight: 1.0 },
        fillInBlank: { enabled: true, weight: 1.0, partialCredit: true },
        shortAnswer: { enabled: false, weight: 1.0, requiresManualReview: true },
        essay: { enabled: false, weight: 1.0, requiresManualReview: true }
      },
      notifications: {
        completedGrading: true,
        requiresReview: true
      },
      autoPublishResults: false,
      reviewThreshold: 70 // Percentage below which manual review is suggested
    };

    const settings = instructor.autoGradingSettings || defaultSettings;

    res.json({
      success: true,
      data: settings
    });

  } catch (error) {
    console.error('Error getting auto-grading settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get auto-grading settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update auto-grading settings
 * @route PUT /api/instructor/quizzes/auto-grading-settings
 */
const updateAutoGradingSettings = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const settings = req.body;

    // Update instructor's auto-grading settings
    await User.findByIdAndUpdate(instructorId, {
      autoGradingSettings: settings
    });

    // Log the action
    await auditLogger.log({
      action: 'AUTO_GRADING_SETTINGS_UPDATED',
      userId: instructorId,
      resourceType: 'user_settings',
      resourceId: instructorId,
      details: { updatedSettings: Object.keys(settings) }
    });

    res.json({
      success: true,
      message: 'Auto-grading settings updated successfully',
      data: settings
    });

  } catch (error) {
    console.error('Error updating auto-grading settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update auto-grading settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get grading analytics
 * @route GET /api/instructor/quizzes/:quizId/grading-analytics
 */
const getGradingAnalytics = async (req, res) => {
  try {
    const { quizId } = req.params;
    const instructorId = req.user.id;

    // Verify quiz ownership
    const quiz = await Quiz.findById(quizId)
      .populate('course', 'instructor');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    if (quiz.course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view analytics for your own quizzes'
      });
    }

    // Get all attempts for this quiz
    const attempts = await QuizAttempt.find({ quiz: quizId });
    
    const analytics = {
      totalAttempts: attempts.length,
      gradedAttempts: attempts.filter(a => a.isGraded).length,
      autoGradedAttempts: attempts.filter(a => a.autoGrading?.status === 'completed').length,
      manuallyGradedAttempts: attempts.filter(a => a.isGraded && !a.autoGrading?.status).length,
      averageScore: 0,
      scoreDistribution: {
        '90-100': 0,
        '80-89': 0,
        '70-79': 0,
        '60-69': 0,
        'below-60': 0
      },
      gradingEfficiency: {
        averageGradingTime: 0,
        autoGradingSuccessRate: 0
      }
    };

    if (analytics.gradedAttempts > 0) {
      const gradedAttempts = attempts.filter(a => a.isGraded);
      analytics.averageScore = gradedAttempts.reduce((sum, a) => sum + a.percentage, 0) / gradedAttempts.length;
      
      // Calculate score distribution
      gradedAttempts.forEach(attempt => {
        const percentage = attempt.percentage;
        if (percentage >= 90) analytics.scoreDistribution['90-100']++;
        else if (percentage >= 80) analytics.scoreDistribution['80-89']++;
        else if (percentage >= 70) analytics.scoreDistribution['70-79']++;
        else if (percentage >= 60) analytics.scoreDistribution['60-69']++;
        else analytics.scoreDistribution['below-60']++;
      });
    }

    if (analytics.autoGradedAttempts > 0) {
      analytics.gradingEfficiency.autoGradingSuccessRate = 
        (analytics.autoGradedAttempts / attempts.filter(a => a.autoGrading).length) * 100;
    }

    res.json({
      success: true,
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title
        },
        analytics,
        generatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Error getting grading analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get grading analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper Functions

/**
 * Perform auto-grading on a quiz attempt
 */
async function performAutoGrading(attempt, quiz, gradingCriteria = {}) {
  const questions = quiz.questions || [];
  const answers = attempt.answers || [];
  
  let totalScore = 0;
  let maxPossibleScore = 0;
  const questionResults = [];
  
  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];
    const answer = answers[i];
    
    maxPossibleScore += question.points || 1;
    
    const questionResult = await gradeQuestion(question, answer, gradingCriteria);
    totalScore += questionResult.score;
    
    questionResults.push({
      questionId: question._id || i,
      questionType: question.type,
      maxPoints: question.points || 1,
      earnedPoints: questionResult.score,
      isCorrect: questionResult.isCorrect,
      feedback: questionResult.feedback,
      partialCredit: questionResult.partialCredit
    });
  }
  
  return {
    totalScore,
    maxPossibleScore,
    percentage: (totalScore / maxPossibleScore) * 100,
    questionResults,
    gradingMethod: 'automatic',
    gradingCriteria,
    gradedAt: new Date()
  };
}

/**
 * Grade individual question
 */
async function gradeQuestion(question, answer, criteria = {}) {
  const questionType = question.type;
  const correctAnswer = question.correctAnswer;
  const studentAnswer = answer?.answer;
  const points = question.points || 1;
  
  let score = 0;
  let isCorrect = false;
  let feedback = '';
  let partialCredit = false;
  
  switch (questionType) {
    case 'multiple-choice':
    case 'single-choice':
      isCorrect = studentAnswer === correctAnswer;
      score = isCorrect ? points : 0;
      feedback = isCorrect ? 'Correct answer' : `Incorrect. The correct answer is: ${correctAnswer}`;
      break;
      
    case 'multiple-select':
      if (Array.isArray(correctAnswer) && Array.isArray(studentAnswer)) {
        const correctSet = new Set(correctAnswer);
        const studentSet = new Set(studentAnswer);
        
        const intersection = new Set([...correctSet].filter(x => studentSet.has(x)));
        const union = new Set([...correctSet, ...studentSet]);
        
        if (correctSet.size === studentSet.size && intersection.size === correctSet.size) {
          isCorrect = true;
          score = points;
          feedback = 'All correct answers selected';
        } else if (criteria.partialCredit && intersection.size > 0) {
          partialCredit = true;
          score = (intersection.size / correctSet.size) * points;
          feedback = `Partial credit: ${intersection.size}/${correctSet.size} correct selections`;
        } else {
          score = 0;
          feedback = 'Incorrect selections';
        }
      }
      break;
      
    case 'true-false':
      isCorrect = studentAnswer === correctAnswer;
      score = isCorrect ? points : 0;
      feedback = isCorrect ? 'Correct' : `Incorrect. The correct answer is: ${correctAnswer}`;
      break;
      
    case 'fill-in-blank':
    case 'short-answer':
      if (typeof correctAnswer === 'string' && typeof studentAnswer === 'string') {
        const similarity = calculateStringSimilarity(
          studentAnswer.trim(), 
          correctAnswer.trim(), 
          criteria
        );
        
        if (similarity >= 0.9) {
          isCorrect = true;
          score = points;
          feedback = 'Correct answer';
        } else if (criteria.partialCredit && similarity >= 0.7) {
          partialCredit = true;
          score = similarity * points;
          feedback = `Partial credit: ${Math.round(similarity * 100)}% match`;
        } else {
          score = 0;
          feedback = `Incorrect. Expected: ${correctAnswer}`;
        }
      }
      break;
      
    case 'essay':
    case 'long-answer':
      // Essays typically require manual grading
      score = 0;
      feedback = 'Requires manual grading';
      break;
      
    default:
      score = 0;
      feedback = 'Unknown question type';
  }
  
  return {
    score: Math.max(0, Math.min(score, points)), // Ensure score is within bounds
    isCorrect,
    feedback,
    partialCredit
  };
}

/**
 * Calculate string similarity for text-based answers
 */
function calculateStringSimilarity(str1, str2, criteria = {}) {
  if (!str1 || !str2) return 0;
  
  let s1 = str1;
  let s2 = str2;
  
  // Apply criteria
  if (!criteria.caseSensitive) {
    s1 = s1.toLowerCase();
    s2 = s2.toLowerCase();
  }
  
  if (criteria.ignoreWhitespace) {
    s1 = s1.replace(/\s+/g, ' ').trim();
    s2 = s2.replace(/\s+/g, ' ').trim();
  }
  
  // Exact match
  if (s1 === s2) return 1.0;
  
  // Levenshtein distance for similarity
  const distance = levenshteinDistance(s1, s2);
  const maxLength = Math.max(s1.length, s2.length);
  
  if (maxLength === 0) return 1.0;
  
  return 1 - (distance / maxLength);
}

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(str1, str2) {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

module.exports = {
  autoGradeAttempt,
  bulkAutoGrade,
  getAutoGradingSettings,
  updateAutoGradingSettings,
  getGradingAnalytics
};