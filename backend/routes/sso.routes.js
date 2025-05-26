const express = require('express');
const router = express.Router();
const ssoController = require('../controllers/sso.controller');
const ssoCallbackController = require('../controllers/ssoCallback.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/sso/providers
 * @desc    Get all SSO providers for a user/organization
 * @access  Private
 */
router.get('/providers', auth, ssoController.getProviders);

/**
 * @route   GET /api/sso/providers/:id
 * @desc    Get an SSO provider by ID
 * @access  Private
 */
router.get('/providers/:id', auth, ssoController.getProvider);

/**
 * @route   POST /api/sso/providers
 * @desc    Create a new SSO provider
 * @access  Private (Admin)
 */
router.post('/providers', auth, checkPermission('manage_sso'), ssoController.createProvider);

/**
 * @route   PUT /api/sso/providers/:id
 * @desc    Update an SSO provider
 * @access  Private (Admin)
 */
router.put('/providers/:id', auth, checkPermission('manage_sso'), ssoController.updateProvider);

/**
 * @route   DELETE /api/sso/providers/:id
 * @desc    Delete an SSO provider
 * @access  Private (Admin)
 */
router.delete('/providers/:id', auth, checkPermission('manage_sso'), ssoController.deleteProvider);

/**
 * @route   GET /api/sso/:providerId
 * @desc    Initiate SSO authentication
 * @access  Public
 */
router.get('/:providerId', ssoController.initiateSSO);

/**
 * @route   GET /api/sso/:providerId/callback
 * @desc    Handle OAuth2 callback
 * @access  Public
 */
router.get('/:providerId/callback', (req, res, next) => {
  const { providerId } = req.params;
  
  // Find provider type in session and route to appropriate callback handler
  const providerType = req.session.providerType;
  
  switch (providerType) {
    case 'oauth2':
      return ssoCallbackController.handleOAuth2Callback(req, res, next);
    case 'oidc':
      return ssoCallbackController.handleOIDCCallback(req, res, next);
    default:
      return res.status(400).json({ message: 'Invalid provider type' });
  }
});

/**
 * @route   POST /api/sso/:providerId/callback
 * @desc    Handle SAML callback
 * @access  Public
 */
router.post('/:providerId/callback', ssoCallbackController.handleSAMLCallback);

module.exports = router;
