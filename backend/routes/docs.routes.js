const express = require('express');
const router = express.Router();
const docsController = require('../controllers/docs.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/docs/spec
 * @desc    Get the OpenAPI specification
 * @access  Public
 */
router.get('/spec', docsController.getOpenApiSpec);

/**
 * @route   GET /api/docs/endpoints
 * @desc    Get information about available API endpoints
 * @access  Public
 */
router.get('/endpoints', docsController.getApiEndpoints);

/**
 * @route   GET /api/docs/usage-stats
 * @desc    Get usage statistics for API endpoints
 * @access  Private
 */
router.get('/usage-stats', auth, checkPermission('view_api_stats'), docsController.getApiUsageStats);

module.exports = router;
