const express = require('express');
const router = express.Router();
const customEndpointController = require('../controllers/customEndpoint.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/custom-endpoints
 * @desc    Get all custom endpoints for a user
 * @access  Private
 */
router.get('/', auth, customEndpointController.getCustomEndpoints);

/**
 * @route   GET /api/custom-endpoints/:id
 * @desc    Get a custom endpoint by ID
 * @access  Private
 */
router.get('/:id', auth, customEndpointController.getCustomEndpoint);

/**
 * @route   POST /api/custom-endpoints
 * @desc    Create a new custom endpoint
 * @access  Private
 */
router.post('/', auth, customEndpointController.createCustomEndpoint);

/**
 * @route   PUT /api/custom-endpoints/:id
 * @desc    Update a custom endpoint
 * @access  Private
 */
router.put('/:id', auth, customEndpointController.updateCustomEndpoint);

/**
 * @route   DELETE /api/custom-endpoints/:id
 * @desc    Delete a custom endpoint
 * @access  Private
 */
router.delete('/:id', auth, customEndpointController.deleteCustomEndpoint);

/**
 * @route   POST /api/custom-endpoints/:id/test
 * @desc    Test a custom endpoint
 * @access  Private
 */
router.post('/:id/test', auth, customEndpointController.testCustomEndpoint);

/**
 * @route   GET /api/custom-endpoints/:id/stats
 * @desc    Get custom endpoint usage statistics
 * @access  Private
 */
router.get('/:id/stats', auth, customEndpointController.getCustomEndpointStats);

module.exports = router;
