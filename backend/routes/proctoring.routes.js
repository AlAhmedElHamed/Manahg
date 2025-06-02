const express = require('express');
const router = express.Router();
const proctoringController = require('../controllers/proctoring.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Proctoring Routes
 * 
 * Routes for managing proctoring and anti-cheating features
 */

// Start a proctoring session for a quiz attempt
router.post('/quiz-attempts/:attemptId/proctoring', authenticate, proctoringController.startProctoringSession);

// Log a proctoring event during a quiz attempt
router.post('/proctoring-sessions/:sessionId/events', authenticate, proctoringController.logProctoringEvent);

// End a proctoring session
router.post('/proctoring-sessions/:sessionId/end', authenticate, proctoringController.endProctoringSession);

// Get proctoring session details (instructor only)
router.get('/proctoring-sessions/:sessionId', authenticate, proctoringController.getProctoringSession);

// Get all proctoring sessions for a quiz (instructor only)
router.get('/quizzes/:quizId/proctoring-sessions', authenticate, proctoringController.getQuizProctoringSessions);

// Flag a proctoring session for review (instructor only)
router.post('/proctoring-sessions/:sessionId/flag', authenticate, proctoringController.flagProctoringSession);

// Update quiz proctoring settings (instructor only)
router.put('/quizzes/:quizId/proctoring-settings', authenticate, proctoringController.updateQuizProctoringSettings);

module.exports = router;

