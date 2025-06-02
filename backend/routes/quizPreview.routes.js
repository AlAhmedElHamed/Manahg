const express = require('express');
const router = express.Router();
const quizPreviewController = require('../controllers/quizPreview.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Quiz Preview Routes
 * 
 * Routes for previewing quizzes with randomized questions
 */

// Generate a preview of a quiz with randomized questions from banks
router.get('/quizzes/:quizId/preview-random', authenticate, quizPreviewController.previewQuizWithRandomQuestions);

module.exports = router;

