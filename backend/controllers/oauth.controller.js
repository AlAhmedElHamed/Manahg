const OAuthClient = require('../models/oauthClient.model');
const OAuthToken = require('../models/oauthToken.model');
const User = require('../models/user.model');
const AuditLog = require('../models/audit.model');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

/**
 * Controller for OAuth 2.0 operations
 */
const oauthController = {
  /**
   * Register a new OAuth client application
   */
  async registerClient(req, res) {
    try {
      const userId = req.user._id;
      const { name, redirectUris, description, website, logoUrl } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Application name is required' });
      }
      
      if (!redirectUris || !Array.isArray(redirectUris) || redirectUris.length === 0) {
        return res.status(400).json({ message: 'At least one redirect URI is required' });
      }
      
      // Validate redirect URIs format
      for (const uri of redirectUris) {
        try {
          new URL(uri);
        } catch (error) {
          return res.status(400).json({ message: `Invalid redirect URI format: ${uri}` });
        }
      }
      
      // Generate client ID and secret
      const clientId = crypto.randomBytes(16).toString('hex');
      const clientSecret = crypto.randomBytes(32).toString('hex');
      
      // Create the OAuth client
      const oauthClient = new OAuthClient({
        name,
        clientId,
        clientSecret: crypto.createHash('sha256').update(clientSecret).digest('hex'),
        redirectUris,
        description: description || '',
        website: website || '',
        logoUrl: logoUrl || '',
        owner: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await oauthClient.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'oauthClient',
        resourceId: oauthClient._id,
        description: `Registered new OAuth client: ${name}`,
        metadata: {
          clientId,
          clientName: name
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Return the client details (including the secret, which won't be accessible again)
      res.status(201).json({
        client: {
          _id: oauthClient._id,
          name: oauthClient.name,
          clientId,
          clientSecret, // Include the actual secret
          redirectUris: oauthClient.redirectUris,
          description: oauthClient.description,
          website: oauthClient.website,
          logoUrl: oauthClient.logoUrl,
          createdAt: oauthClient.createdAt
        },
        message: 'OAuth client registered successfully. Please save your client secret as it won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error registering OAuth client:', error);
      res.status(500).json({ message: 'Error registering OAuth client', error: error.message });
    }
  },

  /**
   * Get all OAuth clients for a user
   */
  async getClients(req, res) {
    try {
      const userId = req.user._id;
      
      // Get OAuth clients
      const oauthClients = await OAuthClient.find({ owner: userId })
        .select('-clientSecret') // Don't send the hashed secret
        .sort({ createdAt: -1 });
      
      res.status(200).json(oauthClients);
    } catch (error) {
      console.error('Error fetching OAuth clients:', error);
      res.status(500).json({ message: 'Error fetching OAuth clients', error: error.message });
    }
  },

  /**
   * Get an OAuth client by ID
   */
  async getClient(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid OAuth client ID' });
      }
      
      // Find the OAuth client
      const oauthClient = await OAuthClient.findById(id)
        .select('-clientSecret'); // Don't send the hashed secret
      
      if (!oauthClient) {
        return res.status(404).json({ message: 'OAuth client not found' });
      }
      
      // Check if the user owns this OAuth client
      if (oauthClient.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to access this OAuth client' });
      }
      
      res.status(200).json(oauthClient);
    } catch (error) {
      console.error('Error fetching OAuth client:', error);
      res.status(500).json({ message: 'Error fetching OAuth client', error: error.message });
    }
  },

  /**
   * Update an OAuth client
   */
  async updateClient(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      const { name, redirectUris, description, website, logoUrl } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid OAuth client ID' });
      }
      
      // Find the OAuth client
      const oauthClient = await OAuthClient.findById(id);
      
      if (!oauthClient) {
        return res.status(404).json({ message: 'OAuth client not found' });
      }
      
      // Check if the user owns this OAuth client
      if (oauthClient.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this OAuth client' });
      }
      
      // Store previous state for audit log
      const previousState = { ...oauthClient.toObject() };
      
      // Update fields
      if (name) oauthClient.name = name;
      
      if (redirectUris && Array.isArray(redirectUris) && redirectUris.length > 0) {
        // Validate redirect URIs format
        for (const uri of redirectUris) {
          try {
            new URL(uri);
          } catch (error) {
            return res.status(400).json({ message: `Invalid redirect URI format: ${uri}` });
          }
        }
        
        oauthClient.redirectUris = redirectUris;
      }
      
      if (description !== undefined) oauthClient.description = description;
      if (website !== undefined) oauthClient.website = website;
      if (logoUrl !== undefined) oauthClient.logoUrl = logoUrl;
      
      oauthClient.updatedAt = new Date();
      
      await oauthClient.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'oauthClient',
        resourceId: oauthClient._id,
        description: `Updated OAuth client: ${oauthClient.name}`,
        previousState,
        newState: oauthClient.toObject(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        client: oauthClient,
        message: 'OAuth client updated successfully'
      });
    } catch (error) {
      console.error('Error updating OAuth client:', error);
      res.status(500).json({ message: 'Error updating OAuth client', error: error.message });
    }
  },

  /**
   * Regenerate client secret
   */
  async regenerateSecret(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid OAuth client ID' });
      }
      
      // Find the OAuth client
      const oauthClient = await OAuthClient.findById(id);
      
      if (!oauthClient) {
        return res.status(404).json({ message: 'OAuth client not found' });
      }
      
      // Check if the user owns this OAuth client
      if (oauthClient.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this OAuth client' });
      }
      
      // Generate new client secret
      const clientSecret = crypto.randomBytes(32).toString('hex');
      
      // Update the client secret
      oauthClient.clientSecret = crypto.createHash('sha256').update(clientSecret).digest('hex');
      oauthClient.updatedAt = new Date();
      
      await oauthClient.save();
      
      // Revoke all existing tokens for this client
      await OAuthToken.updateMany(
        { clientId: oauthClient.clientId },
        { $set: { revoked: true, revokedAt: new Date() } }
      );
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'oauthClient',
        resourceId: oauthClient._id,
        description: `Regenerated secret for OAuth client: ${oauthClient.name}`,
        metadata: {
          clientId: oauthClient.clientId,
          clientName: oauthClient.name
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        clientId: oauthClient.clientId,
        clientSecret,
        message: 'Client secret regenerated successfully. Please save your new client secret as it won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error regenerating client secret:', error);
      res.status(500).json({ message: 'Error regenerating client secret', error: error.message });
    }
  },

  /**
   * Delete an OAuth client
   */
  async deleteClient(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid OAuth client ID' });
      }
      
      // Find the OAuth client
      const oauthClient = await OAuthClient.findById(id);
      
      if (!oauthClient) {
        return res.status(404).json({ message: 'OAuth client not found' });
      }
      
      // Check if the user owns this OAuth client
      if (oauthClient.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to delete this OAuth client' });
      }
      
      // Store client details for audit log
      const clientDetails = { ...oauthClient.toObject() };
      
      // Delete the OAuth client
      await oauthClient.remove();
      
      // Revoke all tokens for this client
      await OAuthToken.updateMany(
        { clientId: clientDetails.clientId },
        { $set: { revoked: true, revokedAt: new Date() } }
      );
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'oauthClient',
        resourceId: clientDetails._id,
        description: `Deleted OAuth client: ${clientDetails.name}`,
        previousState: clientDetails,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({ message: 'OAuth client deleted successfully' });
    } catch (error) {
      console.error('Error deleting OAuth client:', error);
      res.status(500).json({ message: 'Error deleting OAuth client', error: error.message });
    }
  },

  /**
   * OAuth 2.0 authorization endpoint
   */
  async authorize(req, res) {
    try {
      const { client_id, redirect_uri, response_type, scope, state } = req.query;
      
      // Validate required parameters
      if (!client_id) {
        return res.status(400).json({ message: 'Missing client_id parameter' });
      }
      
      if (!redirect_uri) {
        return res.status(400).json({ message: 'Missing redirect_uri parameter' });
      }
      
      if (response_type !== 'code') {
        return res.status(400).json({ message: 'Unsupported response_type. Only "code" is supported' });
      }
      
      // Find the OAuth client
      const oauthClient = await OAuthClient.findOne({ clientId: client_id });
      
      if (!oauthClient) {
        return res.status(400).json({ message: 'Invalid client_id' });
      }
      
      // Validate redirect URI
      if (!oauthClient.redirectUris.includes(redirect_uri)) {
        return res.status(400).json({ message: 'Invalid redirect_uri' });
      }
      
      // Store authorization request in session for later use
      req.session.authRequest = {
        clientId: client_id,
        redirectUri: redirect_uri,
        scope: scope || '',
        state: state || ''
      };
      
      // If user is not logged in, redirect to login page
      if (!req.user) {
        return res.redirect(`/login?redirect=${encodeURIComponent(`/oauth/authorize?${req.originalUrl.split('?')[1]}`)}`);
      }
      
      // Render authorization page
      res.render('oauth/authorize', {
        client: oauthClient,
        user: req.user,
        scope: scope || '',
        state: state || ''
      });
    } catch (error) {
      console.error('Error in OAuth authorization:', error);
      res.status(500).json({ message: 'Error processing authorization request', error: error.message });
    }
  },

  /**
   * Handle authorization decision
   */
  async handleAuthorizationDecision(req, res) {
    try {
      const { decision } = req.body;
      const authRequest = req.session.authRequest;
      
      if (!authRequest) {
        return res.status(400).json({ message: 'Invalid authorization request' });
      }
      
      const { clientId, redirectUri, scope, state } = authRequest;
      
      // Clear the session
      delete req.session.authRequest;
      
      // If user denied the authorization
      if (decision !== 'approve') {
        const errorRedirectUri = new URL(redirectUri);
        errorRedirectUri.searchParams.append('error', 'access_denied');
        errorRedirectUri.searchParams.append('error_description', 'The user denied the authorization request');
        if (state) {
          errorRedirectUri.searchParams.append('state', state);
        }
        return res.redirect(errorRedirectUri.toString());
      }
      
      // Generate authorization code
      const authorizationCode = crypto.randomBytes(16).toString('hex');
      
      // Store the authorization code (typically in a database)
      // For simplicity, we'll use a temporary in-memory storage here
      // In a real application, you would store this in a database with an expiration
      global.authorizationCodes = global.authorizationCodes || {};
      global.authorizationCodes[authorizationCode] = {
        clientId,
        redirectUri,
        scope,
        userId: req.user._id,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
      };
      
      // Redirect back to the client with the authorization code
      const successRedirectUri = new URL(redirectUri);
      successRedirectUri.searchParams.append('code', authorizationCode);
      if (state) {
        successRedirectUri.searchParams.append('state', state);
      }
      
      res.redirect(successRedirectUri.toString());
    } catch (error) {
      console.error('Error handling authorization decision:', error);
      res.status(500).json({ message: 'Error processing authorization decision', error: error.message });
    }
  },

  /**
   * OAuth 2.0 token endpoint
   */
  async token(req, res) {
    try {
      const { grant_type, code, redirect_uri, client_id, client_secret } = req.body;
      
      // Validate grant type
      if (grant_type !== 'authorization_code') {
        return res.status(400).json({
          error: 'unsupported_grant_type',
          error_description: 'Only authorization_code grant type is supported'
        });
      }
      
      // Validate required parameters
      if (!code || !redirect_uri || !client_id || !client_secret) {
        return res.status(400).json({
          error: 'invalid_request',
          error_description: 'Missing required parameters'
        });
      }
      
      // Validate client credentials
      const oauthClient = await OAuthClient.findOne({ clientId: client_id });
      
      if (!oauthClient) {
        return res.status(401).json({
          error: 'invalid_client',
          error_description: 'Invalid client credentials'
        });
      }
      
      // Verify client secret
      const hashedSecret = crypto.createHash('sha256').update(client_secret).digest('hex');
      if (hashedSecret !== oauthClient.clientSecret) {
        return res.status(401).json({
          error: 'invalid_client',
          error_description: 'Invalid client credentials'
        });
      }
      
      // Validate authorization code
      if (!global.authorizationCodes || !global.authorizationCodes[code]) {
        return res.status(400).json({
          error: 'invalid_grant',
          error_description: 'Invalid authorization code'
        });
      }
      
      const authCode = global.authorizationCodes[code];
      
      // Check if the code has expired
      if (authCode.expiresAt < new Date()) {
        delete global.authorizationCodes[code];
        return res.status(400).json({
          error: 'invalid_grant',
          error_description: 'Authorization code has expired'
        });
      }
      
      // Verify client ID and redirect URI
      if (authCode.clientId !== client_id || authCode.redirectUri !== redirect_uri) {
        return res.status(400).json({
          error: 'invalid_grant',
          error_description: 'Authorization code was issued for a different client or redirect URI'
        });
      }
      
      // Delete the used authorization code
      delete global.authorizationCodes[code];
      
      // Get the user
      const user = await User.findById(authCode.userId);
      if (!user) {
        return res.status(400).json({
          error: 'invalid_grant',
          error_description: 'User not found'
        });
      }
      
      // Generate access token
      const accessToken = jwt.sign(
        {
          sub: user._id,
          clientId: client_id,
          scope: authCode.scope,
          type: 'access_token'
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      
      // Generate refresh token
      const refreshToken = crypto.randomBytes(32).toString('hex');
      
      // Store the tokens
      const oauthToken = new OAuthToken({
        accessToken,
        refreshToken: crypto.createHash('sha256').update(refreshToken).digest('hex'),
        clientId: client_id,
        userId: user._id,
        scope: authCode.scope,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
        createdAt: new Date()
      });
      
      await oauthToken.save();
      
      // Return the tokens
      res.status(200).json({
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: 3600, // 1 hour in seconds
        refresh_token: refreshToken,
        scope: authCode.scope
      });
    } catch (error) {
      console.error('Error in OAuth token endpoint:', error);
      res.status(500).json({
        error: 'server_error',
        error_description: 'An error occurred while processing the request'
      });
    }
  },

  /**
   * Refresh an access token
   */
  async refreshToken(req, res) {
    try {
      const { grant_type, refresh_token, client_id, client_secret } = req.body;
      
      // Validate grant type
      if (grant_type !== 'refresh_token') {
        return res.status(400).json({
          error: 'unsupported_grant_type',
          error_description: 'Invalid grant type for this endpoint'
        });
      }
      
      // Validate required parameters
      if (!refresh_token || !client_id || !client_secret) {
        return res.status(400).json({
          error: 'invalid_request',
          error_description: 'Missing required parameters'
        });
      }
      
      // Validate client credentials
      const oauthClient = await OAuthClient.findOne({ clientId: client_id });
      
      if (!oauthClient) {
        return res.status(401).json({
          error: 'invalid_client',
          error_description: 'Invalid client credentials'
        });
      }
      
      // Verify client secret
      const hashedSecret = crypto.createHash('sha256').update(client_secret).digest('hex');
      if (hashedSecret !== oauthClient.clientSecret) {
        return res.status(401).json({
          error: 'invalid_client',
          error_description: 'Invalid client credentials'
        });
      }
      
      // Find the token
      const hashedRefreshToken = crypto.createHash('sha256').update(refresh_token).digest('hex');
      const oauthToken = await OAuthToken.findOne({
        refreshToken: hashedRefreshToken,
        clientId: client_id,
        revoked: false
      });
      
      if (!oauthToken) {
        return res.status(400).json({
          error: 'invalid_grant',
          error_description: 'Invalid refresh token'
        });
      }
      
      // Get the user
      const user = await User.findById(oauthToken.userId);
      if (!user) {
        return res.status(400).json({
          error: 'invalid_grant',
          error_description: 'User not found'
        });
      }
      
      // Generate new access token
      const accessToken = jwt.sign(
        {
          sub: user._id,
          clientId: client_id,
          scope: oauthToken.scope,
          type: 'access_token'
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      
      // Generate new refresh token
      const newRefreshToken = crypto.randomBytes(32).toString('hex');
      
      // Update the token
      oauthToken.accessToken = accessToken;
      oauthToken.refreshToken = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
      oauthToken.expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      oauthToken.updatedAt = new Date();
      
      await oauthToken.save();
      
      // Return the new tokens
      res.status(200).json({
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: 3600, // 1 hour in seconds
        refresh_token: newRefreshToken,
        scope: oauthToken.scope
      });
    } catch (error) {
      console.error('Error refreshing token:', error);
      res.status(500).json({
        error: 'server_error',
        error_description: 'An error occurred while processing the request'
      });
    }
  },

  /**
   * Revoke a token
   */
  async revokeToken(req, res) {
    try {
      const { token, token_type_hint, client_id, client_secret } = req.body;
      
      // Validate required parameters
      if (!token || !client_id || !client_secret) {
        return res.status(400).json({
          error: 'invalid_request',
          error_description: 'Missing required parameters'
        });
      }
      
      // Validate client credentials
      const oauthClient = await OAuthClient.findOne({ clientId: client_id });
      
      if (!oauthClient) {
        return res.status(401).json({
          error: 'invalid_client',
          error_description: 'Invalid client credentials'
        });
      }
      
      // Verify client secret
      const hashedSecret = crypto.createHash('sha256').update(client_secret).digest('hex');
      if (hashedSecret !== oauthClient.clientSecret) {
        return res.status(401).json({
          error: 'invalid_client',
          error_description: 'Invalid client credentials'
        });
      }
      
      // Find and revoke the token
      let tokenField = 'accessToken';
      if (token_type_hint === 'refresh_token') {
        tokenField = 'refreshToken';
        // Hash the refresh token
        token = crypto.createHash('sha256').update(token).digest('hex');
      }
      
      const query = { [tokenField]: token, clientId: client_id };
      const update = { $set: { revoked: true, revokedAt: new Date() } };
      
      await OAuthToken.updateOne(query, update);
      
      // The spec requires a 200 OK response with an empty JSON object
      res.status(200).json({});
    } catch (error) {
      console.error('Error revoking token:', error);
      res.status(500).json({
        error: 'server_error',
        error_description: 'An error occurred while processing the request'
      });
    }
  },

  /**
   * Get user info (OpenID Connect)
   */
  async userInfo(req, res) {
    try {
      // The user should already be authenticated via the access token
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({
          error: 'invalid_token',
          error_description: 'Invalid or expired token'
        });
      }
      
      // Return user info based on scopes
      const scopes = req.oauth.scope.split(' ');
      const userInfo = {
        sub: user._id.toString()
      };
      
      if (scopes.includes('profile')) {
        userInfo.name = `${user.firstName} ${user.lastName}`;
        userInfo.given_name = user.firstName;
        userInfo.family_name = user.lastName;
        userInfo.preferred_username = user.username;
        if (user.avatar) userInfo.picture = user.avatar;
      }
      
      if (scopes.includes('email')) {
        userInfo.email = user.email;
        userInfo.email_verified = user.emailVerified || false;
      }
      
      res.status(200).json(userInfo);
    } catch (error) {
      console.error('Error getting user info:', error);
      res.status(500).json({
        error: 'server_error',
        error_description: 'An error occurred while processing the request'
      });
    }
  }
};

module.exports = oauthController;
