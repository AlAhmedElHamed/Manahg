const express = require('express');
const router = express.Router();
const aiContentController = require('../controllers/aiContent.controller');
const { authenticateToken, isInstructor } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Apply instructor role check to all routes
router.use(isInstructor);

// Generate content with AI
router.post('/generate', aiContentController.generateContent);

// Improve existing content with AI
router.post('/improve', aiContentController.improveContent);

// Generate quiz questions from content
router.post('/generate-quiz', aiContentController.generateQuizQuestions);

// Generate course outline
router.post('/generate-outline', aiContentController.generateCourseOutline);

// Get AI content by ID
router.get('/:id', aiContentController.getAIContent);

// Get all AI content for user
router.get('/', aiContentController.getAllAIContent);

// Update AI content
router.put('/:id', aiContentController.updateAIContent);

// Delete AI content
router.delete('/:id', aiContentController.deleteAIContent);

// Apply AI content to target
router.post('/:id/apply', aiContentController.applyAIContent);

module.exports = router;
