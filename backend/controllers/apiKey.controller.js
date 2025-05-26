const ApiKey = require('../models/apiKey.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');

/**
 * Controller for API key management
 */
const apiKeyController = {
  /**
   * Get all API keys for a user
   */
  async getApiKeys(req, res) {
    try {
      const userId = req.user.id;
      const { organizationId } = req.query;
      
      // Build query
      const query = { user: userId };
      
      // Add organization filter if provided
      if (organizationId) {
        if (!mongoose.Types.ObjectId.isValid(organizationId)) {
          return res.status(400).json({ message: 'Invalid organization ID' });
        }
        query.organization = organizationId;
      }
      
      // Get API keys
      const apiKeys = await ApiKey.find(query)
        .select('-keyHash') // Don't send the hashed key
        .sort({ createdAt: -1 });
      
      res.status(200).json(apiKeys);
    } catch (error) {
      console.error('Error fetching API keys:', error);
      res.status(500).json({ message: 'Error fetching API keys', error: error.message });
    }
  },

  /**
   * Get an API key by ID
   */
  async getApiKey(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid API key ID' });
      }
      
      // Find the API key
      const apiKey = await ApiKey.findById(id)
        .select('-keyHash'); // Don't send the hashed key
      
      if (!apiKey) {
        return res.status(404).json({ message: 'API key not found' });
      }
      
      // Check if the user owns this API key
      if (apiKey.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to access this API key' });
      }
      
      res.status(200).json(apiKey);
    } catch (error) {
      console.error('Error fetching API key:', error);
      res.status(500).json({ message: 'Error fetching API key', error: error.message });
    }
  },

  /**
   * Create a new API key
   */
  async createApiKey(req, res) {
    try {
      const userId = req.user.id;
      const { name, permissions, rateLimit, ipRestrictions, expiresAt, organizationId } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'API key name is required' });
      }
      
      // Validate organization ID if provided
      if (organizationId && !mongoose.Types.ObjectId.isValid(organizationId)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Generate a new API key
      const { key, prefix, keyHash } = ApiKey.generateApiKey();
      
      // Create the API key
      const apiKey = new ApiKey({
        name,
        keyHash,
        prefix,
        user: userId,
        organization: organizationId || null,
        permissions: permissions || [],
        rateLimit: rateLimit || 60,
        ipRestrictions: ipRestrictions || [],
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await apiKey.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'apiKey',
        resourceId: apiKey._id,
        description: `Created new API key: ${name}`,
        metadata: {
          apiKeyId: apiKey._id,
          apiKeyName: name,
          organizationId
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Return the API key (including the actual key, which won't be accessible again)
      res.status(201).json({
        apiKey: {
          ...apiKey.toObject(),
          key // Include the actual API key
        },
        message: 'API key created successfully. Please save your API key as it won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error creating API key:', error);
      res.status(500).json({ message: 'Error creating API key', error: error.message });
    }
  },

  /**
   * Update an API key
   */
  async updateApiKey(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { name, permissions, rateLimit, ipRestrictions, expiresAt } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid API key ID' });
      }
      
      // Find the API key
      const apiKey = await ApiKey.findById(id);
      
      if (!apiKey) {
        return res.status(404).json({ message: 'API key not found' });
      }
      
      // Check if the user owns this API key
      if (apiKey.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this API key' });
      }
      
      // Check if the API key is active
      if (apiKey.status !== 'active') {
        return res.status(400).json({ message: 'Cannot update a revoked or expired API key' });
      }
      
      // Store previous state for audit log
      const previousState = { ...apiKey.toObject() };
      
      // Update fields
      if (name) apiKey.name = name;
      if (permissions) apiKey.permissions = permissions;
      if (rateLimit) apiKey.rateLimit = rateLimit;
      if (ipRestrictions) apiKey.ipRestrictions = ipRestrictions;
      if (expiresAt) apiKey.expiresAt = new Date(expiresAt);
      
      apiKey.updatedAt = new Date();
      
      await apiKey.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'apiKey',
        resourceId: apiKey._id,
        description: `Updated API key: ${apiKey.name}`,
        previousState,
        newState: apiKey.toObject(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        apiKey: {
          ...apiKey.toObject(),
          keyHash: undefined // Don't send the hashed key
        },
        message: 'API key updated successfully'
      });
    } catch (error) {
      console.error('Error updating API key:', error);
      res.status(500).json({ message: 'Error updating API key', error: error.message });
    }
  },

  /**
   * Revoke an API key
   */
  async revokeApiKey(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid API key ID' });
      }
      
      // Find the API key
      const apiKey = await ApiKey.findById(id);
      
      if (!apiKey) {
        return res.status(404).json({ message: 'API key not found' });
      }
      
      // Check if the user owns this API key
      if (apiKey.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to revoke this API key' });
      }
      
      // Check if the API key is already revoked
      if (apiKey.status === 'revoked') {
        return res.status(400).json({ message: 'API key is already revoked' });
      }
      
      // Revoke the API key
      apiKey.status = 'revoked';
      apiKey.updatedAt = new Date();
      
      await apiKey.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'revoke',
        resourceType: 'apiKey',
        resourceId: apiKey._id,
        description: `Revoked API key: ${apiKey.name}`,
        metadata: {
          apiKeyId: apiKey._id,
          apiKeyName: apiKey.name
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'API key revoked successfully'
      });
    } catch (error) {
      console.error('Error revoking API key:', error);
      res.status(500).json({ message: 'Error revoking API key', error: error.message });
    }
  },

  /**
   * Get API key usage statistics
   */
  async getApiKeyUsage(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid API key ID' });
      }
      
      // Find the API key
      const apiKey = await ApiKey.findById(id);
      
      if (!apiKey) {
        return res.status(404).json({ message: 'API key not found' });
      }
      
      // Check if the user owns this API key
      if (apiKey.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to access this API key' });
      }
      
      // Return usage statistics
      res.status(200).json({
        usage: apiKey.usage,
        lastUsedAt: apiKey.lastUsedAt
      });
    } catch (error) {
      console.error('Error fetching API key usage:', error);
      res.status(500).json({ message: 'Error fetching API key usage', error: error.message });
    }
  }
};

module.exports = apiKeyController;
