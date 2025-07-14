const Webhook = require('../models/webhook.model');
const AuditLog = require('../models/audit.model');
const stripeWebhookService = require('../services/stripe-webhook.service');
const mongoose = require('mongoose');
const axios = require('axios');
 


/**
 * Controller for webhook management
 */
const webhookController = {
  /**
   * Get all webhooks for a user
   */
  async getWebhooks(req, res) {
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
      
      // Get webhooks
      const webhooks = await Webhook.find(query)
        .select('-secret') // Don't send the secret
        .sort({ createdAt: -1 });
      
      res.status(200).json(webhooks);
    } catch (error) {
      console.error('Error fetching webhooks:', error);
      res.status(500).json({ message: 'Error fetching webhooks', error: error.message });
    }
  },

  /**
   * Get a webhook by ID
   */
  async getWebhook(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid webhook ID' });
      }
      
      // Find the webhook
      const webhook = await Webhook.findById(id)
        .select('-secret'); // Don't send the secret
      
      if (!webhook) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Check if the user owns this webhook
      if (webhook.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to access this webhook' });
      }
      
      res.status(200).json(webhook);
    } catch (error) {
      console.error('Error fetching webhook:', error);
      res.status(500).json({ message: 'Error fetching webhook', error: error.message });
    }
  },

  /**
   * Create a new webhook
   */
  async createWebhook(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, url, events, contentType, headers, organizationId } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Webhook name is required' });
      }
      
      if (!url) {
        return res.status(400).json({ message: 'Webhook URL is required' });
      }
      
      if (!events || !Array.isArray(events) || events.length === 0) {
        return res.status(400).json({ message: 'At least one event is required' });
      }
      
      // Validate URL format
      try {
        new URL(url);
      } catch (error) {
        return res.status(400).json({ message: 'Invalid URL format' });
      }
      
      // Validate organization ID if provided
      if (organizationId && !mongoose.Types.ObjectId.isValid(organizationId)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Generate a webhook secret
      const secret = Webhook.generateSecret();
      
      // Create the webhook
      const webhook = new Webhook({
        name,
        description: description || '',
        url,
        secret,
        events,
        user: userId,
        organization: organizationId || null,
        contentType: contentType || 'application/json',
        headers: headers || {},
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await webhook.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'webhook',
        resourceId: webhook._id,
        description: `Created new webhook: ${name}`,
        metadata: {
          webhookId: webhook._id,
          webhookName: name,
          url,
          organizationId
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Return the webhook (including the secret, which won't be accessible again)
      res.status(201).json({
        webhook: {
          ...webhook.toObject(),
          secret // Include the secret
        },
        message: 'Webhook created successfully. Please save your webhook secret as it won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error creating webhook:', error);
      res.status(500).json({ message: 'Error creating webhook', error: error.message });
    }
  },

  /**
   * Update a webhook
   */
  async updateWebhook(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { name, description, url, events, contentType, headers, active } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid webhook ID' });
      }
      
      // Find the webhook
      const webhook = await Webhook.findById(id);
      
      if (!webhook) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Check if the user owns this webhook
      if (webhook.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this webhook' });
      }
      
      // Store previous state for audit log
      const previousState = { ...webhook.toObject() };
      
      // Update fields
      if (name) webhook.name = name;
      if (description !== undefined) webhook.description = description;
      if (url) {
        // Validate URL format
        try {
          new URL(url);
          webhook.url = url;
        } catch (error) {
          return res.status(400).json({ message: 'Invalid URL format' });
        }
      }
      if (events && Array.isArray(events) && events.length > 0) webhook.events = events;
      if (contentType) webhook.contentType = contentType;
      if (headers) webhook.headers = headers;
      if (active !== undefined) webhook.active = active;
      
      webhook.updatedAt = new Date();
      
      await webhook.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'webhook',
        resourceId: webhook._id,
        description: `Updated webhook: ${webhook.name}`,
        previousState,
        newState: webhook.toObject(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        webhook: {
          ...webhook.toObject(),
          secret: undefined // Don't send the secret
        },
        message: 'Webhook updated successfully'
      });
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
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid webhook ID' });
      }
      
      // Find the webhook
      const webhook = await Webhook.findById(id);
      
      if (!webhook) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Check if the user owns this webhook
      if (webhook.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to delete this webhook' });
      }
      
      // Delete the webhook
      await Webhook.deleteOne({ _id: id });
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'webhook',
        resourceId: id,
        description: `Deleted webhook: ${webhook.name}`,
        metadata: {
          webhookId: id,
          webhookName: webhook.name,
          url: webhook.url
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Webhook deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting webhook:', error);
      res.status(500).json({ message: 'Error deleting webhook', error: error.message });
    }
  },

  /**
   * Regenerate webhook secret
   */
  async regenerateSecret(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid webhook ID' });
      }
      
      // Find the webhook
      const webhook = await Webhook.findById(id);
      
      if (!webhook) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Check if the user owns this webhook
      if (webhook.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to regenerate secret for this webhook' });
      }
      
      // Generate a new secret
      const newSecret = Webhook.generateSecret();
      
      // Update the webhook
      webhook.secret = newSecret;
      webhook.updatedAt = new Date();
      
      await webhook.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'webhook',
        resourceId: webhook._id,
        description: `Regenerated secret for webhook: ${webhook.name}`,
        metadata: {
          webhookId: webhook._id,
          webhookName: webhook.name
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        webhook: {
          ...webhook.toObject(),
          secret: newSecret // Include the new secret
        },
        message: 'Webhook secret regenerated successfully. Please save your new webhook secret as it won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error regenerating webhook secret:', error);
      res.status(500).json({ message: 'Error regenerating webhook secret', error: error.message });
    }
  },

  /**
   * Test a webhook
   */
  async testWebhook(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid webhook ID' });
      }
      
      // Find the webhook
      const webhook = await Webhook.findById(id);
      
      if (!webhook) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Check if the user owns this webhook
      if (webhook.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to test this webhconst testPayload = mockData.webhook_controller_testPayload;
          webhookId: webhook._id.toString()
        }
      };
      
      // Sign the payload
      const signature = webhook.siconst headers = mockData.webhook_controller_headers;st',
        'User-Agent': 'CourseFunnels-Webhook/1.0'
      };
      
      // Add custom headers
      if (webhook.headers && webhook.headers.size > 0) {
        webhook.headers.forEach((value, key) => {
          headers[key] = value;
        });
      }
      
      // Send the test webhook
      const startTime = Date.now();
      let response;
      let error;
      
      try {
        response = await axios({
          method: 'POST',
          url: webhook.url,
          headers,
          data: testPayload,
          timeout: 10000 // 10 second timeout
        });
      } catch (err) {
        error = err;
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Create a delivery attempt record
      const deliveryAttempt = {
        timestamp: new Date(),
        statusCode: response ? response.status : (error && error.response ? error.response.status : 0),
        response: response ? JSON.stringify(response.data) : null,
        error: error ? error.message : null,
        duration,
        requestHeaders: headers,
        requestBody: testPayload
      };
      
      // Record the delivery attempt
      await webhook.recordDeliveryAttempt(deliveryAttempt);
      
      // Determine if the test was successful
      const isSuccess = response && response.status >= 200 && response.status < 300;
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'test',
        resourceType: 'webhook',
        resourceId: webhook._id,
        description: `Tested webhook: ${webhook.name}`,
        metadata: {
          webhookId: webhook._id,
          webhookName: webhook.name,
          url: webhook.url,
          success: isSuccess,
          statusCode: deliveryAttempt.statusCode,
          duration
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: isSuccess ? 'success' : 'failure',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: isSuccess ? 'Webhook test successful' : 'Webhook test failed',
        success: isSuccess,
        deliveryAttempt
      });
    } catch (error) {
      console.error('Error testing webhook:', error);
      res.status(500).json({ message: 'Error testing webhook', error: error.message });
    }
  },

  /**
   * Get webhook delivery history
   */
  async getWebhookDeliveries(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid webhook ID' });
      }
      
      // Find the webhook
      const webhook = await Webhook.findById(id);
      
      if (!webhook) {
        return res.status(404).json({ message: 'Webhook not found' });
      }
      
      // Check if the user owns this webhook
      if (webhook.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to access this webhook' });
      }
      
      // Return the delivery history
      res.status(200).json({
        stats: webhook.stats,
        recentDeliveries: webhook.recentDeliveries
      });
    } catch (error) {
      console.error('Error fetching webhook deliveries:', error);
      res.status(500).json({ message: 'Error fetching webhook deliveries', error: error.message });
    }
  },

  /**
   * Handle Stripe webhook events
   */
  async handleStripeWebhook(req, res) {
    try {
      // Get the raw body and signature
      const payload = req.body;
      const signature = req.get('stripe-signature');

      if (!signature) {
        console.error('Missing Stripe signature header');
        return res.status(400).json({ error: 'Missing signature header' });
      }

      // Verify the webhook signature
      const event = stripeWebhookService.verifyWebhookSignature(payload, signature);
      if (!event) {
        console.error('Invalid webhook signature');
        return res.status(400).json({ error: 'Invalid signature' });
      }

      // Process the webhook event
      await stripeWebhookService.processWebhookEvent(event);

      // Respond to Stripe
      res.status(200).json({ received: true });
    } catch (error) {
      console.error('Error handling Stripe webhook:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  },

  /**
   * Handle PayPal webhook events (placeholder for future implementation)
   */
  async handlePayPalWebhook(req, res) {
    try {
      // TODO: Implement PayPal webhook handling
      console.log('PayPal webhook received:', req.body);
      res.status(200).json({ received: true });
    } catch (error) {
      console.error('Error handling PayPal webhook:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  },

  /**
   * Get payment webhook status and statistics
   */
  async getPaymentWebhookStatus(req, res) {
    try {
      const status = {
        stripe: {
          configured: !!process.env.STRIPE_WEBHOOK_SECRET,
          lastProcessed: null, // TODO: Get from database
          totalProcessed: 0,   // TODO: Get from database
          failureRate: 0       // TODO: Calculate from database
        },
        paypal: {
          configured: false,   // TODO: Check PayPal configuration
          lastProcessed: null,
          totalProcessed: 0,
          failureRate: 0
        }
      };

      res.status(200).json(status);
    } catch (error) {
      console.error('Error getting payment webhook status:', error);
      res.status(500).json({ error: 'Failed to get webhook status' });
    }
  }
};

module.exports = webhookController;
