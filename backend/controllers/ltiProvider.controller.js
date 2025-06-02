/**
 * LTI Provider Controller
 * Implements Learning Tools Interoperability (LTI) 1.3 provider endpoints
 */

const LtiProvider = require('../models/ltiProvider.model');
const School = require('../models/school.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const ltiUtils = require('../utils/lti');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const crypto = require('crypto');

/**
 * Create LTI provider
 * @route POST /api/lti/providers
 * @access Private (Admin, School Admin)
 */
exports.createLtiProvider = async (req, res) => {
  try {
    const { 
      schoolId, 
      toolName, 
      toolDescription, 
      toolUrl,
      redirectUris = []
    } = req.body;
    
    // Validate required parameters
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Check if school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Generate key pair
    const { publicKey, privateKey } = ltiUtils.generateKeyPair();
    
    // Generate client ID
    const clientId = `lti-client-${crypto.randomBytes(8).toString('hex')}`;
    
    // Generate key ID
    const keyId = crypto.createHash('sha256').update(publicKey).digest('hex');
    
    // Create LTI provider
    const ltiProvider = new LtiProvider({
      school: schoolId,
      clientId,
      publicKey,
      privateKey,
      keyId,
      jwksUrl: `${toolUrl}/api/lti/jwks`,
      authTokenUrl: `${toolUrl}/api/lti/auth-token`,
      oidcAuthUrl: `${toolUrl}/api/lti/oidc-auth`,
      toolName: toolName || 'CourseFunnels LTI Tool',
      toolDescription: toolDescription || 'CourseFunnels LTI integration for course content',
      toolUrl,
      redirectUris,
      status: 'active'
    });
    
    // Save LTI provider
    await ltiProvider.save();
    
    // Log creation
    logger.logger.info(`LTI provider created for school ${schoolId}`, {
      schoolId,
      ltiProviderId: ltiProvider._id,
      clientId,
      initiatedBy: req.user._id
    });
    
    return res.status(201).json({
      message: 'LTI provider created successfully',
      ltiProvider: {
        _id: ltiProvider._id,
        school: ltiProvider.school,
        clientId: ltiProvider.clientId,
        toolName: ltiProvider.toolName,
        toolUrl: ltiProvider.toolUrl,
        status: ltiProvider.status,
        createdAt: ltiProvider.createdAt
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get LTI providers for school
 * @route GET /api/lti/providers/school/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.getLtiProvidersForSchool = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Find LTI providers for school
    const ltiProviders = await LtiProvider.find({ school: schoolId });
    
    // Format response
    const formattedProviders = ltiProviders.map(provider => ({
      _id: provider._id,
      school: provider.school,
      clientId: provider.clientId,
      toolName: provider.toolName,
      toolUrl: provider.toolUrl,
      status: provider.status,
      deployments: provider.deployments.length,
      createdAt: provider.createdAt,
      updatedAt: provider.updatedAt
    }));
    
    return res.status(200).json({
      ltiProviders: formattedProviders
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get LTI provider by ID
 * @route GET /api/lti/providers/:id
 * @access Private (Admin, School Admin)
 */
exports.getLtiProviderById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find LTI provider
    const ltiProvider = await LtiProvider.findById(id);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Format response
    const formattedProvider = {
      _id: ltiProvider._id,
      school: ltiProvider.school,
      clientId: ltiProvider.clientId,
      issuer: ltiProvider.issuer,
      jwksUrl: ltiProvider.jwksUrl,
      authTokenUrl: ltiProvider.authTokenUrl,
      oidcAuthUrl: ltiProvider.oidcAuthUrl,
      toolName: ltiProvider.toolName,
      toolDescription: ltiProvider.toolDescription,
      toolUrl: ltiProvider.toolUrl,
      redirectUris: ltiProvider.redirectUris,
      deployments: ltiProvider.deployments,
      status: ltiProvider.status,
      createdAt: ltiProvider.createdAt,
      updatedAt: ltiProvider.updatedAt
    };
    
    return res.status(200).json({
      ltiProvider: formattedProvider
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update LTI provider
 * @route PUT /api/lti/providers/:id
 * @access Private (Admin, School Admin)
 */
exports.updateLtiProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      toolName, 
      toolDescription, 
      toolUrl,
      redirectUris,
      status
    } = req.body;
    
    // Find LTI provider
    const ltiProvider = await LtiProvider.findById(id);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Update fields
    if (toolName) ltiProvider.toolName = toolName;
    if (toolDescription) ltiProvider.toolDescription = toolDescription;
    if (toolUrl) {
      ltiProvider.toolUrl = toolUrl;
      ltiProvider.jwksUrl = `${toolUrl}/api/lti/jwks`;
      ltiProvider.authTokenUrl = `${toolUrl}/api/lti/auth-token`;
      ltiProvider.oidcAuthUrl = `${toolUrl}/api/lti/oidc-auth`;
    }
    if (redirectUris) ltiProvider.redirectUris = redirectUris;
    if (status) ltiProvider.status = status;
    
    // Save LTI provider
    await ltiProvider.save();
    
    // Log update
    logger.logger.info(`LTI provider updated: ${id}`, {
      ltiProviderId: id,
      updates: req.body,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'LTI provider updated successfully',
      ltiProvider: {
        _id: ltiProvider._id,
        school: ltiProvider.school,
        clientId: ltiProvider.clientId,
        toolName: ltiProvider.toolName,
        toolUrl: ltiProvider.toolUrl,
        status: ltiProvider.status,
        updatedAt: ltiProvider.updatedAt
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Delete LTI provider
 * @route DELETE /api/lti/providers/:id
 * @access Private (Admin, School Admin)
 */
exports.deleteLtiProvider = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find and delete LTI provider
    const ltiProvider = await LtiProvider.findByIdAndDelete(id);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Log deletion
    logger.logger.info(`LTI provider deleted: ${id}`, {
      ltiProviderId: id,
      schoolId: ltiProvider.school,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'LTI provider deleted successfully'
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Add LTI deployment
 * @route POST /api/lti/providers/:id/deployments
 * @access Private (Admin, School Admin)
 */
exports.addLtiDeployment = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      deploymentId, 
      platformName, 
      status = 'active',
      customProperties = {}
    } = req.body;
    
    // Validate required parameters
    if (!deploymentId || !platformName) {
      return res.status(400).json({ message: 'Deployment ID and platform name are required' });
    }
    
    // Find LTI provider
    const ltiProvider = await LtiProvider.findById(id);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Add deployment
    ltiProvider.addDeployment({
      deploymentId,
      platformName,
      status,
      customProperties
    });
    
    // Save LTI provider
    await ltiProvider.save();
    
    // Log deployment addition
    logger.logger.info(`LTI deployment added: ${deploymentId}`, {
      ltiProviderId: id,
      deploymentId,
      platformName,
      initiatedBy: req.user._id
    });
    
    return res.status(201).json({
      message: 'LTI deployment added successfully',
      deployment: ltiProvider.findDeploymentById(deploymentId)
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Remove LTI deployment
 * @route DELETE /api/lti/providers/:id/deployments/:deploymentId
 * @access Private (Admin, School Admin)
 */
exports.removeLtiDeployment = async (req, res) => {
  try {
    const { id, deploymentId } = req.params;
    
    // Find LTI provider
    const ltiProvider = await LtiProvider.findById(id);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Check if deployment exists
    const deployment = ltiProvider.findDeploymentById(deploymentId);
    
    if (!deployment) {
      return res.status(404).json({ message: 'Deployment not found' });
    }
    
    // Remove deployment
    ltiProvider.removeDeployment(deploymentId);
    
    // Save LTI provider
    await ltiProvider.save();
    
    // Log deployment removal
    logger.logger.info(`LTI deployment removed: ${deploymentId}`, {
      ltiProviderId: id,
      deploymentId,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'LTI deployment removed successfully'
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get LTI configuration
 * @route GET /api/lti/providers/:id/config
 * @access Private (Admin, School Admin)
 */
exports.getLtiConfiguration = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find LTI provider
    const ltiProvider = await LtiProvider.findById(id);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Get LTI configuration
    const config = ltiProvider.getLtiConfiguration();
    
    return res.status(200).json(config);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get JWKS
 * @route GET /api/lti/jwks
 * @access Public
 */
exports.getJwks = async (req, res) => {
  try {
    const { client_id } = req.query;
    
    if (!client_id) {
      return res.status(400).json({ message: 'Client ID is required' });
    }
    
    // Find LTI provider by client ID
    const ltiProvider = await LtiProvider.findOne({ clientId: client_id });
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Get JWKS
    const jwks = ltiProvider.getJwks();
    
    return res.status(200).json(jwks);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * OIDC login initiation
 * @route POST /api/lti/login-initiation
 * @access Public
 */
exports.oidcLoginInitiation = async (req, res) => {
  try {
    const { 
      iss, 
      login_hint, 
      target_link_uri,
      client_id,
      lti_message_hint = '',
      lti_deployment_id = ''
    } = req.body;
    
    // Validate required parameters
    if (!iss || !login_hint || !target_link_uri || !client_id) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }
    
    // Find LTI provider by client ID
    const ltiProvider = await LtiProvider.findOne({ clientId: client_id });
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Generate state and nonce
    const state = crypto.randomBytes(16).toString('hex');
    const nonce = crypto.randomBytes(16).toString('hex');
    
    // Store state and nonce in session
    req.session.lti_state = state;
    req.session.lti_nonce = nonce;
    req.session.lti_target_link_uri = target_link_uri;
    
    // Redirect to platform's authentication endpoint
    const authUrl = new URL(iss);
    authUrl.searchParams.append('response_type', 'id_token');
    authUrl.searchParams.append('response_mode', 'form_post');
    authUrl.searchParams.append('client_id', client_id);
    authUrl.searchParams.append('redirect_uri', target_link_uri);
    authUrl.searchParams.append('scope', 'openid');
    authUrl.searchParams.append('login_hint', login_hint);
    authUrl.searchParams.append('state', state);
    authUrl.searchParams.append('nonce', nonce);
    
    if (lti_message_hint) {
      authUrl.searchParams.append('lti_message_hint', lti_message_hint);
    }
    
    if (lti_deployment_id) {
      authUrl.searchParams.append('lti_deployment_id', lti_deployment_id);
    }
    
    // Log login initiation
    logger.logger.info('LTI login initiation', {
      clientId: client_id,
      issuer: iss,
      targetLinkUri: target_link_uri
    });
    
    return res.redirect(authUrl.toString());
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * LTI launch
 * @route POST /api/lti/launch
 * @access Public
 */
exports.ltiLaunch = async (req, res) => {
  try {
    const { id_token, state } = req.body;
    
    // Validate required parameters
    if (!id_token || !state) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }
    
    // Verify state
    if (req.session.lti_state !== state) {
      return res.status(400).json({ message: 'Invalid state parameter' });
    }
    
    // Decode JWT without verification to get client ID and issuer
    const decodedToken = JSON.parse(Buffer.from(id_token.split('.')[1], 'base64').toString());
    
    // Find LTI provider by client ID
    const ltiProvider = await LtiProvider.findOne({ clientId: decodedToken.aud });
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Validate JWT
    const validationResult = await ltiUtils.validateLaunchRequest(req, {
      platformPublicKey: ltiProvider.publicKey,
      clientId: ltiProvider.clientId,
      platformIssuer: decodedToken.iss,
      validateNonce: true
    });
    
    if (!validationResult.valid) {
      return res.status(400).json({ message: validationResult.error });
    }
    
    // Extract user info from token
    const { token } = validationResult;
    
    // Store token in session
    req.session.lti_token = token;
    
    // Log launch
    logger.logger.info('LTI launch', {
      clientId: ltiProvider.clientId,
      userId: token.sub,
      context: token['https://purl.imsglobal.org/spec/lti/claim/context']
    });
    
    // Determine redirect URL based on message type
    const messageType = token['https://purl.imsglobal.org/spec/lti/claim/message_type'];
    
    if (messageType === 'LtiDeepLinkingRequest') {
      // Redirect to deep linking page
      return res.redirect(`/lti/deep-linking?provider=${ltiProvider._id}`);
    } else {
      // Redirect to content page
      const resourceLink = token['https://purl.imsglobal.org/spec/lti/claim/resource_link'];
      return res.redirect(`/lti/content?provider=${ltiProvider._id}&resource=${resourceLink.id}`);
    }
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * LTI deep linking
 * @route POST /api/lti/deep-linking
 * @access Private
 */
exports.ltiDeepLinking = async (req, res) => {
  try {
    const { 
      providerId, 
      contentItems = []
    } = req.body;
    
    // Validate required parameters
    if (!providerId || !contentItems || contentItems.length === 0) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }
    
    // Find LTI provider
    const ltiProvider = await LtiProvider.findById(providerId);
    
    if (!ltiProvider) {
      return res.status(404).json({ message: 'LTI provider not found' });
    }
    
    // Get token from session
    const token = req.session.lti_token;
    
    if (!token) {
      return res.status(401).json({ message: 'No LTI session found' });
    }
    
    // Get deployment ID from token
    const deploymentId = token['https://purl.imsglobal.org/spec/lti/claim/deployment_id'];
    
    // Get deep linking settings from token
    const deepLinkingSettings = token['https://purl.imsglobal.org/spec/lti-dl/claim/deep_linking_settings'];
    
    // Create deep linking response
    const deepLinkingResponse = ltiUtils.getLtiDeepLinkingResponse({
      contentItems,
      deploymentId,
      data: deepLinkingSettings.data || '',
      privateKey: ltiProvider.privateKey,
      clientId: ltiProvider.clientId,
      platformIssuer: token.iss
    });
    
    // Log deep linking
    logger.logger.info('LTI deep linking response', {
      clientId: ltiProvider.clientId,
      deploymentId,
      contentItemCount: contentItems.length
    });
    
    // Return HTML form for auto-submission
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Redirecting...</title>
        </head>
        <body onload="document.forms[0].submit()">
          <form action="${deepLinkingSettings.deep_link_return_url}" method="post">
            <input type="hidden" name="JWT" value="${deepLinkingResponse.id_token}" />
            <button type="submit">Continue</button>
          </form>
        </body>
      </html>
    `;
    
    return res.send(html);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Send grade passback
 * @route POST /api/lti/grade-passback
 * @access Private
 */
exports.sendGradePassback = async (req, res) => {
  try {
    const { 
      score, 
      userId, 
      courseId,
      comment = ''
    } = req.body;
    
    // Validate required parameters
    if (score === undefined || !userId || !courseId) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }
    
    // Get token from session
    const token = req.session.lti_token;
    
    if (!token) {
      return res.status(401).json({ message: 'No LTI session found' });
    }
    
    // Get line items service from token
    const ags = token['https://purl.imsglobal.org/spec/lti-ags/claim/endpoint'];
    
    if (!ags || !ags.lineitem) {
      return res.status(400).json({ message: 'No grade service available' });
    }
    
    // Send grade passback
    const result = await ltiUtils.sendGradePassback({
      score,
      userId,
      lineItemUrl: ags.lineitem,
      accessToken: token.access_token,
      comment
    });
    
    // Log grade passback
    logger.logger.info('LTI grade passback', {
      userId,
      courseId,
      score,
      success: result.success
    });
    
    if (!result.success) {
      return res.status(400).json({ message: result.error, details: result.details });
    }
    
    return res.status(200).json({
      message: 'Grade passback sent successfully',
      result
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get available courses for LTI
 * @route GET /api/lti/courses
 * @access Private (Admin, School Admin)
 */
exports.getAvailableCoursesForLti = async (req, res) => {
  try {
    const { schoolId } = req.query;
    
    // Validate required parameters
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Find courses for school
    const courses = await Course.find({ 
      school: schoolId,
      status: 'published'
    }).select('_id title description');
    
    return res.status(200).json({
      courses
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
