const express = require('express');
const router = express.Router();
const questionBankController = require('../controllers/questionBank.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Question Bank Routes
 * 
 * Routes for managing question banks and their questions
 */

// Get all question banks for a course
router.get('/courses/:courseId/question-banks', authenticate, questionBankController.getCourseQuestionBanks);

// Create a new question bank
router.post('/question-banks', authenticate, questionBankController.createQuestionBank);

// Get a specific question bank
router.get('/question-banks/:bankId', authenticate, questionBankController.getQuestionBank);

// Update a question bank
router.put('/question-banks/:bankId', authenticate, questionBankController.updateQuestionBank);

// Delete a question bank
router.delete('/question-banks/:bankId', authenticate, questionBankController.deleteQuestionBank);

// Add a question to a question bank
router.post('/question-banks/:bankId/questions', authenticate, questionBankController.addQuestion);

// Update a question in a question bank
router.put('/question-banks/:bankId/questions/:questionId', authenticate, questionBankController.updateQuestion);

// Delete a question from a question bank
router.delete('/question-banks/:bankId/questions/:questionId', authenticate, questionBankController.deleteQuestion);

module.exports = router;

