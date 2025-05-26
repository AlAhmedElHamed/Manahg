const { Integration, IntegrationEvent } = require('../models/integration.model');
const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * Controller for managing integrations
 */
const integrationController = {
  /**
   * Get all integrations for the current user
   */
  async getIntegrations(req, res) {
    try {
      const userId = req.user.id;
      const { 
        type, 
        provider, 
        status,
        limit = 10, 
        page = 1
      } = req.query;
      
      const query = { user: userId };
      
      // Apply filters if provided
      if (type) query.type = type;
      if (provider) query.provider = provider;
      if (status) query.status = status;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const integrations = await Integration.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      const total = await Integration.countDocuments(query);
      
      res.status(200).json({
        integrations,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching integrations:', error);
      res.status(500).json({ message: 'Error fetching integrations', error: error.message });
    }
  },

  /**
   * Get integration by ID
   */
  async getIntegration(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      });
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      res.status(200).json(integration);
    } catch (error) {
      console.error('Error fetching integration:', error);
      res.status(500).json({ message: 'Error fetching integration', error: error.message });
    }
  },

  /**
   * Create a new integration
   */
  async createIntegration(req, res) {
    try {
      const userId = req.user.id;
      const integrationData = req.body;
      
      // Validate required fields
      if (!integrationData.type || !integrationData.provider || !integrationData.name) {
        return res.status(400).json({ 
          message: 'Integration type, provider, and name are required' 
        });
      }
      
      // Check if integration already exists
      const existingIntegration = await Integration.findOne({
        user: userId,
        type: integrationData.type,
        provider: integrationData.provider
      });
      
      if (existingIntegration) {
        return res.status(400).json({ 
          message: 'An integration with this type and provider already exists' 
        });
      }
      
      // Create new integration
      const integration = new Integration({
        ...integrationData,
        user: userId
      });
      
      await integration.save();
      
      // Remove sensitive data before returning
      const result = integration.toObject();
      if (result.auth) {
        delete result.auth.accessToken;
        delete result.auth.refreshToken;
        delete result.auth.apiKey;
        delete result.auth.apiSecret;
        delete result.auth.password;
      }
      
      res.status(201).json(result);
    } catch (error) {
      console.error('Error creating integration:', error);
      res.status(500).json({ message: 'Error creating integration', error: error.message });
    }
  },

  /**
   * Update an integration
   */
  async updateIntegration(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Find the integration
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      });
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // Update fields
      Object.keys(updates).forEach(key => {
        if (key !== '_id' && key !== 'user' && key !== 'createdAt') {
          if (key === 'auth' || key === 'settings' || key === 'sync' || key === 'dataMapping') {
            integration[key] = { ...integration[key], ...updates[key] };
          } else if (key === 'webhooks' && Array.isArray(updates[key])) {
            integration[key] = updates[key];
          } else {
            integration[key] = updates[key];
          }
        }
      });
      
      integration.updatedAt = Date.now();
      
      await integration.save();
      
      // Remove sensitive data before returning
      const result = integration.toObject();
      if (result.auth) {
        delete result.auth.accessToken;
        delete result.auth.refreshToken;
        delete result.auth.apiKey;
        delete result.auth.apiSecret;
        delete result.auth.password;
      }
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Error updating integration:', error);
      res.status(500).json({ message: 'Error updating integration', error: error.message });
    }
  },

  /**
   * Delete an integration
   */
  async deleteIntegration(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const result = await Integration.findOneAndDelete({
        _id: id,
        user: userId
      });
      
      if (!result) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // Delete related events
      await IntegrationEvent.deleteMany({ integration: id });
      
      res.status(200).json({ message: 'Integration deleted successfully' });
    } catch (error) {
      console.error('Error deleting integration:', error);
      res.status(500).json({ message: 'Error deleting integration', error: error.message });
    }
  },

  /**
   * Test an integration connection
   */
  async testIntegration(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Find the integration
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      }).select('+auth.accessToken +auth.apiKey +auth.apiSecret');
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // In a real implementation, this would make an API call to the provider
      // For now, simulate a successful connection
      
      // Update last connection timestamp
      integration.lastSuccessfulConnection = new Date();
      integration.status = 'active';
      
      // Clear any previous errors
      if (integration.errorLog && integration.errorLog.length > 0) {
        // Keep only the last 5 errors
        integration.errorLog = integration.errorLog.slice(-5);
      }
      
      await integration.save();
      
      res.status(200).json({
        success: true,
        message: 'Integration connection successful',
        lastConnected: integration.lastSuccessfulConnection
      });
    } catch (error) {
      console.error('Error testing integration:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error testing integration', 
        error: error.message 
      });
    }
  },

  /**
   * Add a webhook to an integration
   */
  async addWebhook(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const webhookData = req.body;
      
      // Validate required fields
      if (!webhookData.event || !webhookData.url) {
        return res.status(400).json({ 
          message: 'Webhook event and URL are required' 
        });
      }
      
      // Find the integration
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      });
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // Generate a webhook secret
      const secret = crypto.randomBytes(32).toString('hex');
      
      // Add the webhook
      integration.webhooks.push({
        ...webhookData,
        secret,
        createdAt: new Date()
      });
      
      await integration.save();
      
      // Return the webhook without the secret
      const webhook = integration.webhooks[integration.webhooks.length - 1].toObject();
      delete webhook.secret;
      
      res.status(201).json(webhook);
    } catch (error) {
      console.error('Error adding webhook:', error);
      res.status(500).json({ message: 'Error adding webhook', error: error.message });
    }
  },

  /**
   * Update a webhook
   */
  async updateWebhook(req, res) {
    try {
      const { id, webhookId } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Find the integration
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      });
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // Find the webhook
      const webhookIndex = integration.webhooks.findIndex(
        webhook => webhook._id.toString() === webhookId
      );
      
      if (webhookIndex === -1) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Update webhook fields
      Object.keys(updates).forEach(key => {
        if (key !== '_id' && key !== 'secret' && key !== 'createdAt') {
          integration.webhooks[webhookIndex][key] = updates[key];
        }
      });
      
      await integration.save();
      
      // Return the updated webhook without the secret
      const webhook = integration.webhooks[webhookIndex].toObject();
      delete webhook.secret;
      
      res.status(200).json(webhook);
    } catch (error) {
      console.error('Error updating webhook:', error);
      res.status(500).json({ message: 'Error updating webhook', error: error.message });
    }
  },

  /**
   * Delete a webhook
   */
  async deleteWebhook(req, res) {
    try {
      const { id, webhookId } = req.params;
      const userId = req.user.id;
      
      // Find the integration
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      });
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // Remove the webhook
      integration.webhooks = integration.webhooks.filter(
        webhook => webhook._id.toString() !== webhookId
      );
      
      await integration.save();
      
      res.status(200).json({ message: 'Webhook deleted successfully' });
    } catch (error) {
      console.error('Error deleting webhook:', error);
      res.status(500).json({ message: 'Error deleting webhook', error: error.message });
    }
  },

  /**
   * Get integration events
   */
  async getIntegrationEvents(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { 
        status, 
        eventType,
        direction,
        limit = 10, 
        page = 1
      } = req.query;
      
      // Verify integration ownership
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      });
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      const query = { integration: id };
      
      // Apply filters if provided
      if (status) query.status = status;
      if (eventType) query.eventType = eventType;
      if (direction) query.direction = direction;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const events = await IntegrationEvent.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      const total = await IntegrationEvent.countDocuments(query);
      
      res.status(200).json({
        events,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching integration events:', error);
      res.status(500).json({ message: 'Error fetching integration events', error: error.message });
    }
  },

  /**
   * Trigger a manual sync
   */
  async triggerSync(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { direction = 'export' } = req.body;
      
      // Find the integration
      const integration = await Integration.findOne({
        _id: id,
        user: userId
      }).select('+auth.accessToken +auth.apiKey +auth.apiSecret');
      
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }
      
      // In a real implementation, this would trigger the actual sync process
      // For now, just record an event
      
      const event = new IntegrationEvent({
        integration: id,
        eventType: 'manual_sync',
        direction,
        status: 'success',
        payload: { trigger: 'manual', direction },
        response: { message: 'Sync completed successfully' },
        processingTime: 1500 // mock processing time in ms
      });
      
      await event.save();
      
      // Update integration sync info
      integration.sync.lastSync = new Date();
      integration.sync.nextSync = new Date(Date.now() + 24 * 60 * 60 * 1000); // next day
      
      await integration.save();
      
      res.status(200).json({
        success: true,
        message: 'Sync triggered successfully',
        event
      });
    } catch (error) {
      console.error('Error triggering sync:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error triggering sync', 
        error: error.message 
      });
    }
  },

  /**
   * Get available integration providers
   */
  async getProviders(req, res) {
    try {
      // In a real implementation, this might come from a database
      // For now, return a static list
      
      const providers = {
        email_marketing: [
          { id: 'mailchimp', name: 'Mailchimp', logo: 'mailchimp.png', features: ['contacts', 'campaigns', 'automation'] },
          { id: 'convertkit', name: 'ConvertKit', logo: 'convertkit.png', features: ['subscribers', 'sequences', 'broadcasts'] },
          { id: 'activecampaign', name: 'ActiveCampaign', logo: 'activecampaign.png', features: ['contacts', 'campaigns', 'automation'] },
          { id: 'aweber', name: 'AWeber', logo: 'aweber.png', features: ['subscribers', 'campaigns'] }
        ],
        payment_processor: [
          { id: 'stripe', name: 'Stripe', logo: 'stripe.png', features: ['payments', 'subscriptions', 'invoices'] },
          { id: 'paypal', name: 'PayPal', logo: 'paypal.png', features: ['payments', 'subscriptions'] },
          { id: 'paddle', name: 'Paddle', logo: 'paddle.png', features: ['payments', 'subscriptions', 'taxes'] }
        ],
        video_platform: [
          { id: 'youtube', name: 'YouTube', logo: 'youtube.png', features: ['videos', 'playlists', 'analytics'] },
          { id: 'vimeo', name: 'Vimeo', logo: 'vimeo.png', features: ['videos', 'showcases', 'analytics'] },
          { id: 'wistia', name: 'Wistia', logo: 'wistia.png', features: ['videos', 'channels', 'analytics'] }
        ],
        analytics: [
          { id: 'google_analytics', name: 'Google Analytics', logo: 'google_analytics.png', features: ['pageviews', 'events', 'conversions'] },
          { id: 'mixpanel', name: 'Mixpanel', logo: 'mixpanel.png', features: ['events', 'funnels', 'retention'] }
        ],
        crm: [
          { id: 'hubspot', name: 'HubSpot', logo: 'hubspot.png', features: ['contacts', 'deals', 'marketing'] },
          { id: 'salesforce', name: 'Salesforce', logo: 'salesforce.png', features: ['leads', 'opportunities', 'accounts'] }
        ],
        social_media: [
          { id: 'facebook', name: 'Facebook', logo: 'facebook.png', features: ['pages', 'posts', 'ads'] },
          { id: 'twitter', name: 'Twitter', logo: 'twitter.png', features: ['tweets', 'followers', 'analytics'] }
        ],
        sso: [
          { id: 'google', name: 'Google', logo: 'google.png', features: ['authentication', 'user_info'] },
          { id: 'facebook', name: 'Facebook', logo: 'facebook.png', features: ['authentication', 'user_info'] },
          { id: 'github', name: 'GitHub', logo: 'github.png', features: ['authentication', 'user_info'] }
        ],
        lms: [
          { id: 'moodle', name: 'Moodle', logo: 'moodle.png', features: ['courses', 'users', 'grades'] },
          { id: 'canvas', name: 'Canvas', logo: 'canvas.png', features: ['courses', 'assignments', 'grades'] }
        ]
      };
      
      res.status(200).json(providers);
    } catch (error) {
      console.error('Error fetching providers:', error);
      res.status(500).json({ message: 'Error fetching providers', error: error.message });
    }
  }
};

module.exports = integrationController;
