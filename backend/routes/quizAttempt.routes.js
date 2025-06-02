const express = require('express');
const router = express.Router();
const quizAttemptController = require('../controllers/quizAttempt.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Quiz Attempt Routes
 * 
 * Routes for managing quiz attempts
 */

// Start a new quiz attempt
router.post('/quizzes/:quizId/attempts', authenticate, quizAttemptController.startQuizAttempt);

// Submit an answer for a question
router.post('/quiz-attempts/:attemptId/answers', authenticate, quizAttemptController.submitAnswer);

// Auto-submit a quiz attempt when time expires
router.post('/quiz-attempts/:attemptId/auto-submit', authenticate, quizAttemptController.autoSubmitQuizAttempt);

// Complete a quiz attempt
router.post('/quiz-attempts/:attemptId/complete', authenticate, quizAttemptController.completeQuizAttempt);

// Get all attempts for a quiz by a user
router.get('/quizzes/:quizId/my-attempts', authenticate, quizAttemptController.getUserQuizAttempts);

// Get a specific quiz attempt
router.get('/quiz-attempts/:attemptId', authenticate, quizAttemptController.getQuizAttempt);

// Grade an essay or short answer question (instructor only)
router.post('/quiz-attempts/:attemptId/questions/:questionId/grade', authenticate, quizAttemptController.gradeQuestion);

// Get all attempts for a quiz (instructor only)
router.get('/quizzes/:quizId/attempts', authenticate, quizAttemptController.getAllQuizAttempts);

// Get quiz results analytics (instructor only)
router.get('/quizzes/:quizId/analytics', authenticate, quizAttemptController.getQuizAnalytics);

module.exports = router;

