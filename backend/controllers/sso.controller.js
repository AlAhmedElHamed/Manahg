const SSOProvider = require('../models/ssoProvider.model');
const UserIdentity = require('../models/userIdentity.model');
const User = require('../models/user.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { OAuth2Client } = require('google-auth-library');
const saml = require('saml2-js');
const { Issuer, generators, custom } = require('openid-client');

// Configure OpenID Connect client to accept self-signed certificates in development
custom.setHttpOptionsDefaults({
  timeout: 10000,
  headers: {
    'User-Agent': 'CourseFunnels-OIDC-Client/1.0'
  }
});

/**
 * Controller for SSO management and authentication
 */
const ssoController = {
  /**
   * Get all SSO providers for an organization
   */
  async getProviders(req, res) {
    try {
      const userId = req.user.id;
      const { organizationId } = req.query;
      
      // Build query
      const query = { createdBy: userId };
      
      // Add organization filter if provided
      if (organizationId) {
        if (!mongoose.Types.ObjectId.isValid(organizationId)) {
          return res.status(400).json({ message: 'Invalid organization ID' });
        }
        query.organization = organizationId;
      }
      
      // Get SSO providers
      const providers = await SSOProvider.find(query)
        .select('-oauth2Config.clientSecret -samlConfig.privateKey -oidcConfig.clientSecret -customConfig.clientSecret')
        .sort({ createdAt: -1 });
      
      res.status(200).json(providers);
    } catch (error) {
      console.error('Error fetching SSO providers:', error);
      res.status(500).json({ message: 'Error fetching SSO providers', error: error.message });
    }
  },

  /**
   * Get an SSO provider by ID
   */
  async getProvider(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid SSO provider ID' });
      }
      
      // Find the SSO provider
      const provider = await SSOProvider.findById(id)
        .select('-oauth2Config.clientSecret -samlConfig.privateKey -oidcConfig.clientSecret -customConfig.clientSecret');
      
      if (!provider) {
        return res.status(404).json({ message: 'SSO provider not found' });
      }
      
      // Check if the user created this provider or is admin of the organization
      if (provider.createdBy.toString() !== userId) {
        // Check if user is admin of the organization
        // This would need to be implemented based on your organization/permission system
        
        return res.status(403).json({ message: 'Not authorized to access this SSO provider' });
      }
      
      res.status(200).json(provider);
    } catch (error) {
      console.error('Error fetching SSO provider:', error);
      res.status(500).json({ message: 'Error fetching SSO provider', error: error.message });
    }
  },

  /**
   * Create a new SSO provider
   */
  async createProvider(req, res) {
    try {
      const userId = req.user.id;
      const {
        name,
        type,
        iconUrl,
        enabled,
        organizationId,
        oauth2Config,
        samlConfig,
        oidcConfig,
        customConfig,
        domainRestrictions,
        autoProvision,
        jitProvisioning,
        accountLinking
      } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Provider name is required' });
      }
      
      if (!type || !['oauth2', 'saml', 'oidc', 'custom'].includes(type)) {
        return res.status(400).json({ message: 'Valid provider type is required' });
      }
      
      // Validate organization ID if provided
      if (organizationId && !mongoose.Types.ObjectId.isValid(organizationId)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Validate type-specific configuration
      if (type === 'oauth2' && (!oauth2Config || !oauth2Config.clientId || !oauth2Config.clientSecret || !oauth2Config.authorizationURL || !oauth2Config.tokenURL)) {
        return res.status(400).json({ message: 'OAuth2 configuration is incomplete' });
      }
      
      if (type === 'saml' && (!samlConfig || !samlConfig.entryPoint || !samlConfig.issuer)) {
        return res.status(400).json({ message: 'SAML configuration is incomplete' });
      }
      
      if (type === 'oidc' && (!oidcConfig || !oidcConfig.clientId || !oidcConfig.clientSecret || !oidcConfig.issuer)) {
        return res.status(400).json({ message: 'OIDC configuration is incomplete' });
      }
      
      if (type === 'custom' && (!customConfig || !customConfig.authorizationURL || !customConfig.tokenURL || !customConfig.userInfoURL)) {
        return res.status(400).json({ message: 'Custom provider configuration is incomplete' });
      }
      
      // Create the SSO provider
      const provider = new SSOProvider({
        name,
        type,
        iconUrl: iconUrl || null,
        enabled: enabled !== false,
        organization: organizationId || null,
        createdBy: userId,
        oauth2Config: type === 'oauth2' ? oauth2Config : undefined,
        samlConfig: type === 'saml' ? samlConfig : undefined,
        oidcConfig: type === 'oidc' ? oidcConfig : undefined,
        customConfig: type === 'custom' ? customConfig : undefined,
        domainRestrictions: domainRestrictions || [],
        autoProvision: autoProvision || { enabled: true },
        jitProvisioning: jitProvisioning || { enabled: true },
        accountLinking: accountLinking || { enabled: true, linkingStrategy: 'email' },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      // Generate callback URL
      const baseUrl = req.protocol + '://' + req.get('host');
      provider.callbackURL = provider.generateCallbackURL(baseUrl);
      
      await provider.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'ssoProvider',
        resourceId: provider._id,
        description: `Created new SSO provider: ${name}`,
        metadata: {
          providerId: provider._id,
          providerName: name,
          providerType: type,
          organizationId
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Return the provider (excluding sensitive information)
      const providerResponse = provider.toObject();
      if (providerResponse.oauth2Config) delete providerResponse.oauth2Config.clientSecret;
      if (providerResponse.samlConfig) delete providerResponse.samlConfig.privateKey;
      if (providerResponse.oidcConfig) delete providerResponse.oidcConfig.clientSecret;
      if (providerResponse.customConfig) delete providerResponse.customConfig.clientSecret;
      
      res.status(201).json(providerResponse);
    } catch (error) {
      console.error('Error creating SSO provider:', error);
      res.status(500).json({ message: 'Error creating SSO provider', error: error.message });
    }
  },

  /**
   * Update an SSO provider
   */
  async updateProvider(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const {
        name,
        iconUrl,
        enabled,
        oauth2Config,
        samlConfig,
        oidcConfig,
        customConfig,
        domainRestrictions,
        autoProvision,
        jitProvisioning,
        accountLinking
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid SSO provider ID' });
      }
      
      // Find the SSO provider
      const provider = await SSOProvider.findById(id);
      
      if (!provider) {
        return res.status(404).json({ message: 'SSO provider not found' });
      }
      
      // Check if the user created this provider
      if (provider.createdBy.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this SSO provider' });
      }
      
      // Store previous state for audit log
      const previousState = { ...provider.toObject() };
      
      // Update fields
      if (name) provider.name = name;
      if (iconUrl !== undefined) provider.iconUrl = iconUrl;
      if (enabled !== undefined) provider.enabled = enabled;
      
      // Update type-specific configuration
      if (provider.type === 'oauth2' && oauth2Config) {
        provider.oauth2Config = {
          ...provider.oauth2Config,
          ...oauth2Config,
          // Don't overwrite client secret if not provided
          clientSecret: oauth2Config.clientSecret || provider.oauth2Config.clientSecret
        };
      }
      
      if (provider.type === 'saml' && samlConfig) {
        provider.samlConfig = {
          ...provider.samlConfig,
          ...samlConfig,
          // Don't overwrite private key if not provided
          privateKey: samlConfig.privateKey || provider.samlConfig.privateKey
        };
      }
      
      if (provider.type === 'oidc' && oidcConfig) {
        provider.oidcConfig = {
          ...provider.oidcConfig,
          ...oidcConfig,
          // Don't overwrite client secret if not provided
          clientSecret: oidcConfig.clientSecret || provider.oidcConfig.clientSecret
        };
      }
      
      if (provider.type === 'custom' && customConfig) {
        provider.customConfig = {
          ...provider.customConfig,
          ...customConfig,
          // Don't overwrite client secret if not provided
          clientSecret: customConfig.clientSecret || provider.customConfig.clientSecret
        };
      }
      
      if (domainRestrictions) provider.domainRestrictions = domainRestrictions;
      if (autoProvision) provider.autoProvision = { ...provider.autoProvision, ...autoProvision };
      if (jitProvisioning) provider.jitProvisioning = { ...provider.jitProvisioning, ...jitProvisioning };
      if (accountLinking) provider.accountLinking = { ...provider.accountLinking, ...accountLinking };
      
      provider.updatedAt = new Date();
      
      await provider.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'ssoProvider',
        resourceId: provider._id,
        description: `Updated SSO provider: ${provider.name}`,
        previousState,
        newState: provider.toObject(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Return the provider (excluding sensitive information)
      const providerResponse = provider.toObject();
      if (providerResponse.oauth2Config) delete providerResponse.oauth2Config.clientSecret;
      if (providerResponse.samlConfig) delete providerResponse.samlConfig.privateKey;
      if (providerResponse.oidcConfig) delete providerResponse.oidcConfig.clientSecret;
      if (providerResponse.customConfig) delete providerResponse.customConfig.clientSecret;
      
      res.status(200).json(providerResponse);
    } catch (error) {
      console.error('Error updating SSO provider:', error);
      res.status(500).json({ message: 'Error updating SSO provider', error: error.message });
    }
  },

  /**
   * Delete an SSO provider
   */
  async deleteProvider(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid SSO provider ID' });
      }
      
      // Find the SSO provider
      const provider = await SSOProvider.findById(id);
      
      if (!provider) {
        return res.status(404).json({ message: 'SSO provider not found' });
      }
      
      // Check if the user created this provider
      if (provider.createdBy.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to delete this SSO provider' });
      }
      
      // Delete the provider
      await SSOProvider.deleteOne({ _id: id });
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'ssoProvider',
        resourceId: id,
        description: `Deleted SSO provider: ${provider.name}`,
        metadata: {
          providerId: id,
          providerName: provider.name,
          providerType: provider.type
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'SSO provider deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting SSO provider:', error);
      res.status(500).json({ message: 'Error deleting SSO provider', error: error.message });
    }
  }
};

module.exports = ssoController;
