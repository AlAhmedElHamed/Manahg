const express = require('express');
const router = express.Router();
const ltiController = require('../controllers/lti.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/lti/tools
 * @desc    Get all LTI tools for a user
 * @access  Private
 */
router.get('/tools', auth, ltiController.getLTITools);

/**
 * @route   GET /api/lti/tools/:id
 * @desc    Get an LTI tool by ID
 * @access  Private
 */
router.get('/tools/:id', auth, ltiController.getLTITool);

/**
 * @route   POST /api/lti/tools
 * @desc    Create a new LTI tool
 * @access  Private
 */
router.post('/tools', auth, checkPermission('manage_integrations'), ltiController.createLTITool);

/**
 * @route   PUT /api/lti/tools/:id
 * @desc    Update an LTI tool
 * @access  Private
 */
router.put('/tools/:id', auth, checkPermission('manage_integrations'), ltiController.updateLTITool);

/**
 * @route   DELETE /api/lti/tools/:id
 * @desc    Delete an LTI tool
 * @access  Private
 */
router.delete('/tools/:id', auth, checkPermission('manage_integrations'), ltiController.deleteLTITool);

/**
 * @route   POST /api/lti/tools/:id/regenerate-credentials
 * @desc    Regenerate credentials for an LTI tool
 * @access  Private
 */
router.post('/tools/:id/regenerate-credentials', auth, checkPermission('manage_integrations'), ltiController.regenerateCredentials);

/**
 * @route   GET /api/lti/tools/:id/launches
 * @desc    Get LTI launch history for a tool
 * @access  Private
 */
router.get('/tools/:id/launches', auth, ltiController.getLTILaunches);

/**
 * @route   POST /api/lti/launch/v1
 * @desc    Handle LTI 1.0/1.1 launch
 * @access  Public
 */
router.post('/launch/v1', ltiController.handleLTI1Launch);

/**
 * @route   POST /api/lti/launch/v1p3
 * @desc    Handle LTI 1.3 launch
 * @access  Public
 */
router.post('/launch/v1p3', ltiController.handleLTI13Launch);

/**
 * @route   POST /api/lti/launch/:launchId/complete
 * @desc    Complete an LTI launch
 * @access  Public
 */
router.post('/launch/:launchId/complete', ltiController.completeLTILaunch);

module.exports = router;
