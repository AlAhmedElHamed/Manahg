const express = require('express');
const router = express.Router();
const feedbackTemplateController = require('../controllers/feedbackTemplate.controller');
const { authenticateToken, isInstructor } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Apply instructor role check to all routes
router.use(isInstructor);

// Create a new feedback template
router.post('/', feedbackTemplateController.createTemplate);

// Get all feedback templates for user
router.get('/', feedbackTemplateController.getAllTemplates);

// Get a feedback template by ID
router.get('/:id', feedbackTemplateController.getTemplateById);

// Update a feedback template
router.put('/:id', feedbackTemplateController.updateTemplate);

// Delete a feedback template
router.delete('/:id', feedbackTemplateController.deleteTemplate);

// Apply a feedback template
router.post('/:id/apply', feedbackTemplateController.applyTemplate);

// Generate personalized feedback using AI
router.post('/generate-personalized', feedbackTemplateController.generatePersonalizedFeedback);

module.exports = router;
