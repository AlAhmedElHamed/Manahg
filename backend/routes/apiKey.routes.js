const express = require('express');
const router = express.Router();
const apiKeyController = require('../controllers/apiKey.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/api-keys
 * @desc    Get all API keys for a user
 * @access  Private
 */
router.get('/', auth, apiKeyController.getApiKeys);

/**
 * @route   GET /api/api-keys/:id
 * @desc    Get an API key by ID
 * @access  Private
 */
router.get('/:id', auth, apiKeyController.getApiKey);

/**
 * @route   POST /api/api-keys
 * @desc    Create a new API key
 * @access  Private
 */
router.post('/', auth, apiKeyController.createApiKey);

/**
 * @route   PUT /api/api-keys/:id
 * @desc    Update an API key
 * @access  Private
 */
router.put('/:id', auth, apiKeyController.updateApiKey);

/**
 * @route   POST /api/api-keys/:id/revoke
 * @desc    Revoke an API key
 * @access  Private
 */
router.post('/:id/revoke', auth, apiKeyController.revokeApiKey);

/**
 * @route   GET /api/api-keys/:id/usage
 * @desc    Get API key usage statistics
 * @access  Private
 */
router.get('/:id/usage', auth, apiKeyController.getApiKeyUsage);

module.exports = router;
