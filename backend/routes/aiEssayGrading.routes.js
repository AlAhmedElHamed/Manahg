const express = require('express');
const router = express.Router();
const aiEssayGradingController = require('../controllers/aiEssayGrading.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * AI Essay Grading Routes
 * 
 * Routes for AI-powered grading of essay and short answer questions
 */

// Grade a quiz attempt's essay questions using AI (instructor only)
router.post('/quiz-attempts/:attemptId/ai-grade', authenticate, aiEssayGradingController.gradeQuizAttemptEssays);

// Accept or reject AI grading for a specific question (instructor only)
router.post('/quiz-attempts/:attemptId/questions/:questionId/process-ai-grade', authenticate, aiEssayGradingController.processAIGradingResult);

// Get AI grading suggestions for an essay answer (instructor only)
router.post('/questions/:questionId/ai-suggestions', authenticate, aiEssayGradingController.getGradingSuggestions);

// Update AI grading settings for a quiz (instructor only)
router.put('/quizzes/:quizId/ai-grading-settings', authenticate, aiEssayGradingController.updateAIGradingSettings);

// Submit an appeal for an AI-graded question (student)
router.post('/quiz-attempts/:attemptId/questions/:questionId/appeal', authenticate, aiEssayGradingController.submitAppeal);

// Process a student appeal (instructor only)
router.post('/quiz-attempts/:attemptId/questions/:questionId/process-appeal', authenticate, aiEssayGradingController.processAppeal);

module.exports = router;

