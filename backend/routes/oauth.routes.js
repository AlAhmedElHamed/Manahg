const express = require('express');
const router = express.Router();
const oauthController = require('../controllers/oauth.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/oauth/clients
 * @desc    Get all OAuth clients for a user
 * @access  Private
 */
router.get('/clients', auth, oauthController.getClients);

/**
 * @route   GET /api/oauth/clients/:id
 * @desc    Get an OAuth client by ID
 * @access  Private
 */
router.get('/clients/:id', auth, oauthController.getClient);

/**
 * @route   POST /api/oauth/clients
 * @desc    Register a new OAuth client
 * @access  Private
 */
router.post('/clients', auth, oauthController.registerClient);

/**
 * @route   PUT /api/oauth/clients/:id
 * @desc    Update an OAuth client
 * @access  Private
 */
router.put('/clients/:id', auth, oauthController.updateClient);

/**
 * @route   DELETE /api/oauth/clients/:id
 * @desc    Delete an OAuth client
 * @access  Private
 */
router.delete('/clients/:id', auth, oauthController.deleteClient);

/**
 * @route   POST /api/oauth/clients/:id/regenerate-secret
 * @desc    Regenerate client secret
 * @access  Private
 */
router.post('/clients/:id/regenerate-secret', auth, oauthController.regenerateSecret);

/**
 * @route   GET /api/oauth/authorize
 * @desc    OAuth 2.0 authorization endpoint
 * @access  Public
 */
router.get('/authorize', oauthController.authorize);

/**
 * @route   POST /api/oauth/authorize/decision
 * @desc    Handle authorization decision
 * @access  Private
 */
router.post('/authorize/decision', auth, oauthController.handleAuthorizationDecision);

/**
 * @route   POST /api/oauth/token
 * @desc    OAuth 2.0 token endpoint
 * @access  Public
 */
router.post('/token', oauthController.token);

/**
 * @route   POST /api/oauth/token/refresh
 * @desc    Refresh an access token
 * @access  Public
 */
router.post('/token/refresh', oauthController.refreshToken);

/**
 * @route   POST /api/oauth/token/revoke
 * @desc    Revoke a token
 * @access  Public
 */
router.post('/token/revoke', oauthController.revokeToken);

/**
 * @route   GET /api/oauth/userinfo
 * @desc    Get user info (OpenID Connect)
 * @access  Private (OAuth)
 */
router.get('/userinfo', auth, oauthController.userInfo);

module.exports = router;
