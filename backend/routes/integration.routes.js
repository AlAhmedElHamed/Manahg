const express = require('express');
const router = express.Router();
const integrationController = require('../controllers/integration.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/integrations
 * @desc    Get all integrations for the current user
 * @access  Private
 */
router.get('/', authenticate, integrationController.getIntegrations);

/**
 * @route   GET /api/integrations/providers
 * @desc    Get available integration providers
 * @access  Private
 */
router.get('/providers', authenticate, integrationController.getProviders);

/**
 * @route   GET /api/integrations/:id
 * @desc    Get integration by ID
 * @access  Private
 */
router.get('/:id', authenticate, integrationController.getIntegration);

/**
 * @route   POST /api/integrations
 * @desc    Create a new integration
 * @access  Private
 */
router.post('/', authenticate, integrationController.createIntegration);

/**
 * @route   PUT /api/integrations/:id
 * @desc    Update an integration
 * @access  Private
 */
router.put('/:id', authenticate, integrationController.updateIntegration);

/**
 * @route   DELETE /api/integrations/:id
 * @desc    Delete an integration
 * @access  Private
 */
router.delete('/:id', authenticate, integrationController.deleteIntegration);

/**
 * @route   POST /api/integrations/:id/test
 * @desc    Test an integration connection
 * @access  Private
 */
router.post('/:id/test', authenticate, integrationController.testIntegration);

/**
 * @route   POST /api/integrations/:id/sync
 * @desc    Trigger a manual sync
 * @access  Private
 */
router.post('/:id/sync', authenticate, integrationController.triggerSync);

/**
 * @route   GET /api/integrations/:id/events
 * @desc    Get integration events
 * @access  Private
 */
router.get('/:id/events', authenticate, integrationController.getIntegrationEvents);

/**
 * @route   POST /api/integrations/:id/webhooks
 * @desc    Add a webhook to an integration
 * @access  Private
 */
router.post('/:id/webhooks', authenticate, integrationController.addWebhook);

/**
 * @route   PUT /api/integrations/:id/webhooks/:webhookId
 * @desc    Update a webhook
 * @access  Private
 */
router.put('/:id/webhooks/:webhookId', authenticate, integrationController.updateWebhook);

/**
 * @route   DELETE /api/integrations/:id/webhooks/:webhookId
 * @desc    Delete a webhook
 * @access  Private
 */
router.delete('/:id/webhooks/:webhookId', authenticate, integrationController.deleteWebhook);

module.exports = router;

