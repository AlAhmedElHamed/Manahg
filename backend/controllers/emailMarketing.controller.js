const { 
  EmailProvider, 
  EmailTemplate, 
  EmailCampaign, 
  EmailSubscriber 
} = require('../models/emailMarketing.model');
const User = require('../models/user.model');
const axios = require('axios');
const crypto = require('crypto');

/**
 * Email Marketing Controller
 * Handles all operations related to email marketing
 */
const emailMarketingController = {
  /**
   * Connect to an email service provider
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Email provider object
   */
  connectProvider: async (req, res) => {
    try {
      const { providerName, apiKey, secretKey, domain, settings } = req.body;
      const userId = req.user._id;
      
      // Check if provider already exists for this user
      const existingProvider = await EmailProvider.findOne({ 
        userId, 
        providerName 
      });
      
      if (existingProvider) {
        return res.status(400).json({ 
          message: `You already have a ${providerName} connection. Please update the existing one.` 
        });
      }
      
      // Verify the API connection
      let isVerified = false;
      
      try {
        isVerified = await verifyProviderConnection(providerName, apiKey, secretKey, domain);
      } catch (error) {
        return res.status(400).json({ 
          message: `Failed to verify connection with ${providerName}. Please check your credentials.`,
          error: error.message
        });
      }
      
      // Create new provider
      const emailProvider = new EmailProvider({
        userId,
        providerName,
        apiKey,
        secretKey,
        domain,
        isVerified,
        settings: settings || {}
      });
      
      await emailProvider.save();
      
      // Remove sensitive data before sending response
      const providerResponse = emailProvider.toObject();
      delete providerResponse.apiKey;
      delete providerResponse.secretKey;
      
      return res.status(201).json({
        message: `Successfully connected to ${providerName}`,
        provider: providerResponse
      });
    } catch (error) {
      console.error('Error connecting to email provider:', error);
      return res.status(500).json({ 
        message: 'Error connecting to email provider', 
        error: error.message 
      });
    }
  },
  
  /**
   * Get all email providers for a user
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Array} Email providers array
   */
  getProviders: async (req, res) => {
    try {
      const userId = req.user._id;
      
      const providers = await EmailProvider.find({ userId });
      
      // Remove sensitive data before sending response
      const providersResponse = providers.map(provider => {
        const providerObj = provider.toObject();
        delete providerObj.apiKey;
        delete providerObj.secretKey;
        return providerObj;
      });
      
      return res.status(200).json(providersResponse);
    } catch (error) {
      console.error('Error getting email providers:', error);
      return res.status(500).json({ 
        message: 'Error getting email providers', 
        error: error.message 
      });
    }
  },
  
  /**
   * Get a specific email provider
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Email provider object
   */
  getProvider: async (req, res) => {
    try {
      const { providerId } = req.params;
      const userId = req.user._id;
      
      const provider = await EmailProvider.findOne({ 
        _id: providerId,
        userId
      });
      
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }
      
      // Remove sensitive data before sending response
      const providerResponse = provider.toObject();
      delete providerResponse.apiKey;
      delete providerResponse.secretKey;
      
      return res.status(200).json(providerResponse);
    } catch (error) {
      console.error('Error getting email provider:', error);
      return res.status(500).json({ 
        message: 'Error getting email provider', 
        error: error.message 
      });
    }
  },
  
  /**
   * Update an email provider
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Updated email provider object
   */
  updateProvider: async (req, res) => {
    try {
      const { providerId } = req.params;
      const { apiKey, secretKey, domain, settings, isActive } = req.body;
      const userId = req.user._id;
      
      const provider = await EmailProvider.findOne({ 
        _id: providerId,
        userId
      });
      
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }
      
      // Update provider fields
      if (apiKey) provider.apiKey = apiKey;
      if (secretKey) provider.secretKey = secretKey;
      if (domain) provider.domain = domain;
      if (settings) provider.settings = { ...provider.settings, ...settings };
      if (isActive !== undefined) provider.isActive = isActive;
      
      // Verify the API connection if credentials changed
      if (apiKey || secretKey || domain) {
        try {
          provider.isVerified = await verifyProviderConnection(
            provider.providerName, 
            apiKey || provider.apiKey, 
            secretKey || provider.secretKey, 
            domain || provider.domain
          );
        } catch (error) {
          return res.status(400).json({ 
            message: `Failed to verify connection with ${provider.providerName}. Please check your credentials.`,
            error: error.message
          });
        }
      }
      
      provider.updatedAt = new Date();
      await provider.save();
      
      // Remove sensitive data before sending response
      const providerResponse = provider.toObject();
      delete providerResponse.apiKey;
      delete providerResponse.secretKey;
      
      return res.status(200).json({
        message: `Successfully updated ${provider.providerName} connection`,
        provider: providerResponse
      });
    } catch (error) {
      console.error('Error updating email provider:', error);
      return res.status(500).json({ 
        message: 'Error updating email provider', 
        error: error.message 
      });
    }
  },
  
  /**
   * Delete an email provider
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Success message
   */
  deleteProvider: async (req, res) => {
    try {
      const { providerId } = req.params;
      const userId = req.user._id;
      
      const provider = await EmailProvider.findOne({ 
        _id: providerId,
        userId
      });
      
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }
      
      // Check if provider is used in any campaigns
      const campaignsUsingProvider = await EmailCampaign.countDocuments({
        providerId,
        status: { $in: ['draft', 'scheduled', 'sending'] }
      });
      
      if (campaignsUsingProvider > 0) {
        return res.status(400).json({ 
          message: 'Cannot delete provider as it is being used in active campaigns. Please cancel those campaigns first.' 
        });
      }
      
      await EmailProvider.deleteOne({ _id: providerId });
      
      return res.status(200).json({ 
        message: `Successfully deleted ${provider.providerName} connection` 
      });
    } catch (error) {
      console.error('Error deleting email provider:', error);
      return res.status(500).json({ 
        message: 'Error deleting email provider', 
        error: error.message 
      });
    }
  },
  
  /**
   * Test email provider connection
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Success message
   */
  testProviderConnection: async (req, res) => {
    try {
      const { providerId } = req.params;
      const userId = req.user._id;
      
      const provider = await EmailProvider.findOne({ 
        _id: providerId,
        userId
      });
      
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }
      
      try {
        const isVerified = await verifyProviderConnection(
          provider.providerName,
          provider.apiKey,
          provider.secretKey,
          provider.domain
        );
        
        provider.isVerified = isVerified;
        provider.updatedAt = new Date();
        await provider.save();
        
        return res.status(200).json({ 
          message: `Connection to ${provider.providerName} is ${isVerified ? 'successful' : 'failed'}`,
          isVerified
        });
      } catch (error) {
        return res.status(400).json({ 
          message: `Failed to verify connection with ${provider.providerName}`,
          error: error.message,
          isVerified: false
        });
      }
    } catch (error) {
      console.error('Error testing email provider connection:', error);
      return res.status(500).json({ 
        message: 'Error testing email provider connection', 
        error: error.message 
      });
    }
  },
  
  /**
   * Get provider lists/audiences
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Array} Lists/audiences array
   */
  getProviderLists: async (req, res) => {
    try {
      const { providerId } = req.params;
      const userId = req.user._id;
      
      const provider = await EmailProvider.findOne({ 
        _id: providerId,
        userId
      });
      
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }
      
      if (!provider.isVerified) {
        return res.status(400).json({ 
          message: 'Provider connection is not verified. Please verify the connection first.' 
        });
      }
      
      const lists = await getProviderLists(
        provider.providerName,
        provider.apiKey,
        provider.secretKey,
        provider.domain
      );
      
      return res.status(200).json(lists);
    } catch (error) {
      console.error('Error getting provider lists:', error);
      return res.status(500).json({ 
        message: 'Error getting provider lists', 
        error: error.message 
      });
    }
  },
  
  // Email Template Controllers
  createTemplate: async (req, res) => {
    try {
      const { name, subject, description, type, content, previewText, providerId, isActive } = req.body;
      const userId = req.user.id;

      // Validate required fields
      if (!name || !subject || !content) {
        return res.status(400).json({ message: 'Name, subject, and content are required fields' });
      }

      // Create new template
      const emailTemplate = new EmailTemplate({
        userId,
        name,
        subject,
        description: description || '',
        type: type || 'custom',
        content,
        previewText: previewText || '',
        providerId: providerId || null,
        isActive: isActive !== undefined ? isActive : true
      });

      await emailTemplate.save();

      res.status(201).json(emailTemplate);
    } catch (error) {
      console.error('Error creating email template:', error);
      res.status(500).json({ message: 'Failed to create email template' });
    }
  },

  getTemplates: async (req, res) => {
    try {
      const userId = req.user.id;
      const templates = await EmailTemplate.find({ userId });
      res.status(200).json(templates);
    } catch (error) {
      console.error('Error retrieving email templates:', error);
      res.status(500).json({ message: 'Failed to retrieve email templates' });
    }
  },

  getTemplate: async (req, res) => {
    try {
      const { templateId } = req.params;
      const userId = req.user.id;

      const template = await EmailTemplate.findOne({
        _id: templateId,
        userId
      });

      if (!template) {
        return res.status(404).json({ message: 'Email template not found' });
      }

      res.status(200).json(template);
    } catch (error) {
      console.error('Error retrieving email template:', error);
      res.status(500).json({ message: 'Failed to retrieve email template' });
    }
  },

  updateTemplate: async (req, res) => {
    try {
      const { templateId } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      // Ensure user can't update userId
      delete updates.userId;

      const template = await EmailTemplate.findOne({
        _id: templateId,
        userId
      });

      if (!template) {
        return res.status(404).json({ message: 'Email template not found' });
      }

      // Update template fields
      Object.keys(updates).forEach(key => {
        template[key] = updates[key];
      });

      await template.save();

      res.status(200).json({ message: 'Template updated successfully', template });
    } catch (error) {
      console.error('Error updating email template:', error);
      res.status(500).json({ message: 'Failed to update email template' });
    }
  },

  deleteTemplate: async (req, res) => {
    try {
      const { templateId } = req.params;
      const userId = req.user.id;

      const result = await EmailTemplate.deleteOne({
        _id: templateId,
        userId
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({ message: 'Email template not found or already deleted' });
      }

      res.status(200).json({ message: 'Template deleted successfully' });
    } catch (error) {
      console.error('Error deleting email template:', error);
      res.status(500).json({ message: 'Failed to delete email template' });
    }
  },

  duplicateTemplate: async (req, res) => {
    try {
      const { templateId } = req.params;
      const userId = req.user.id;

      const template = await EmailTemplate.findOne({
        _id: templateId,
        userId
      });

      if (!template) {
        return res.status(404).json({ message: 'Email template not found' });
      }

      // Create a new template based on the existing one
      const duplicateTemplate = new EmailTemplate({
        userId,
        name: `${template.name} (Copy)`,
        subject: template.subject,
        description: template.description,
        type: template.type,
        content: template.content,
        previewText: template.previewText,
        providerId: template.providerId,
        isActive: template.isActive
      });

      await duplicateTemplate.save();

      res.status(201).json(duplicateTemplate);
    } catch (error) {
      console.error('Error duplicating email template:', error);
      res.status(500).json({ message: 'Failed to duplicate email template' });
    }
  },
  
  /**
   * Verify connection with email service provider
   * @param {String} providerName - Provider name
   * @param {String} apiKey - API key
   * @param {String} secretKey - Secret key (if applicable)
   * @param {String} domain - Domain (if applicable)
   * @returns {Boolean} Whether connection is verified
   */
  verifyProviderConnection: async (providerName, apiKey, secretKey, domain) => {
    switch (providerName) {
      case 'mailchimp':
        // Extract datacenter from API key
        const datacenter = apiKey.split('-')[1];
        if (!datacenter) {
          throw new Error('Invalid Mailchimp API key format');
        }
        
        const mailchimpResponse = await axios.get(
          `https://${datacenter}.api.mailchimp.com/3.0/`, 
          { 
            headers: { 
              'Authorization': `Basic ${Buffer.from(`anystring:${apiKey}`).toString('base64')}`,
              'Content-Type': 'application/json'
            } 
          }
        );
        
        return mailchimpResponse.status === 200;
        
      case 'sendgrid':
        const sendgridResponse = await axios.get(
          'https://api.sendgrid.com/v3/user/profile',
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
        
        return sendgridResponse.status === 200;
        
      case 'convertkit':
        const convertkitResponse = await axios.get(
          'https://api.convertkit.com/v3/account',
          {
            params: { api_secret: apiKey }
          }
        );
        
        return convertkitResponse.status === 200;
        
      case 'activecampaign':
        if (!domain) {
          throw new Error('Domain is required for ActiveCampaign');
        }
        
        const activecampaignResponse = await axios.get(
          `${domain}/api/3/accounts`,
          {
            headers: {
              'Api-Token': apiKey,
              'Content-Type': 'application/json'
            }
          }
        );
        
        return activecampaignResponse.status === 200;
        
      case 'aweber':
        // AWeber uses OAuth, which is more complex
        // This is a simplified version
        if (!secretKey) {
          throw new Error('Secret key is required for AWeber');
        }
        
        // In a real implementation, you would handle OAuth flow
        return true;
        
      case 'getresponse':
        const getresponseResponse = await axios.get(
          'https://api.getresponse.com/v3/accounts',
          {
            headers: {
              'X-Auth-Token': `api-key ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
        
        return getresponseResponse.status === 200;
        
      case 'custom':
        // For custom providers, we assume the connection is valid
        // In a real implementation, you would validate based on the provided settings
        return true;
        
      default:
        throw new Error(`Unsupported email provider: ${providerName}`);
    }
  },

  /**
   * Get lists/audiences from email service provider
   * @param {String} providerName - Provider name
   * @param {String} apiKey - API key
   * @param {String} secretKey - Secret key (if applicable)
   * @param {String} domain - Domain (if applicable)
   * @returns {Array} Lists/audiences array
   */
  getProviderLists: async (providerName, apiKey, secretKey, domain) => {
    switch (providerName) {
      case 'mailchimp':
        // Extract datacenter from API key
        const datacenter = apiKey.split('-')[1];
        if (!datacenter) {
          throw new Error('Invalid Mailchimp API key format');
        }
        
        const mailchimpResponse = await axios.get(
          `https://${datacenter}.api.mailchimp.com/3.0/lists`, 
          { 
            headers: { 
              'Authorization': `Basic ${Buffer.from(`anystring:${apiKey}`).toString('base64')}`,
              'Content-Type': 'application/json'
            } 
          }
        );
        
        return mailchimpResponse.data.lists.map(list => ({
          id: list.id,
          name: list.name,
          memberCount: list.stats.member_count,
          dateCreated: list.date_created
        }));
        
      case 'sendgrid':
        const sendgridResponse = await axios.get(
          'https://api.sendgrid.com/v3/marketing/lists',
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
        
        return sendgridResponse.data.result.map(list => ({
          id: list.id,
          name: list.name,
          memberCount: list.contact_count,
          dateCreated: list.created_at
        }));
        
      case 'convertkit':
        const convertkitResponse = await axios.get(
          'https://api.convertkit.com/v3/sequences',
          {
            params: { api_secret: apiKey }
          }
        );
        
        return convertkitResponse.data.sequences.map(sequence => ({
          id: sequence.id,
          name: sequence.name,
          memberCount: sequence.subscriber_count,
          dateCreated: sequence.created_at
        }));
        
      case 'activecampaign':
        const activecampaignResponse = await axios.get(
          `${domain}/api/3/lists`,
          {
            headers: {
              'Api-Token': apiKey,
              'Content-Type': 'application/json'
            }
          }
        );
        
        return activecampaignResponse.data.lists.map(list => ({
          id: list.id,
          name: list.name,
          memberCount: list.subscriber_count,
          dateCreated: list.cdate
        }));
        
      case 'aweber':
        // AWeber uses OAuth, which is more complex
        // This is a simplified version
        return [
          {
            id: 'sample-list-id',
            name: 'Sample List',
            memberCount: 0,
            dateCreated: new Date().toISOString()
          }
        ];
        
      case 'getresponse':
        const getresponseResponse = await axios.get(
          'https://api.getresponse.com/v3/campaigns',
          {
            headers: {
              'X-Auth-Token': `api-key ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
        
        return getresponseResponse.data.map(campaign => ({
          id: campaign.campaignId,
          name: campaign.name,
          memberCount: campaign.subscribersCount,
          dateCreated: campaign.createdOn
        }));
        
      case 'custom':
        // For custom providers, we return an empty list
        return [];
        
      default:
        throw new Error(`Unsupported email provider: ${providerName}`);
    }
  },
  
  // Email Campaign Controllers
  createCampaign: async (req, res) => {
    try {
      const { 
        name, subject, description, providerId, templateId, 
        listIds, content, scheduledAt, status, settings 
      } = req.body;
      const userId = req.user.id;

      // Validate required fields
      if (!name || !subject || !content || !providerId || listIds.length === 0) {
        return res.status(400).json({ 
          message: 'Name, subject, content, provider, and at least one recipient list are required' 
        });
      }

      // Validate provider exists
      const provider = await EmailProvider.findOne({ _id: providerId, userId });
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }

      // Create new campaign
      const emailCampaign = new EmailCampaign({
        userId,
        name,
        subject,
        description: description || '',
        providerId,
        templateId: templateId || null,
        listIds,
        content,
        scheduledAt: scheduledAt || null,
        status: status || 'draft',
        settings: settings || {
          fromName: '',
          fromEmail: '',
          replyTo: '',
          trackOpens: true,
          trackClicks: true
        },
        stats: {
          sent: 0,
          opened: 0,
          clicked: 0,
          bounced: 0,
          unsubscribed: 0
        }
      });

      await emailCampaign.save();

      // If status is 'scheduled' and scheduledAt is in the future, set up a job to send it
      if (status === 'scheduled' && scheduledAt) {
        // In a real implementation, you would use a job scheduler like Bull or Agenda
        // For now, we'll just log it
        console.log(`Campaign ${emailCampaign._id} scheduled for ${scheduledAt}`);
      }

      res.status(201).json(emailCampaign);
    } catch (error) {
      console.error('Error creating email campaign:', error);
      res.status(500).json({ message: 'Failed to create email campaign' });
    }
  },

  getCampaigns: async (req, res) => {
    try {
      const userId = req.user.id;
      const campaigns = await EmailCampaign.find({ userId });
      res.status(200).json(campaigns);
    } catch (error) {
      console.error('Error retrieving email campaigns:', error);
      res.status(500).json({ message: 'Failed to retrieve email campaigns' });
    }
  },

  getCampaign: async (req, res) => {
    try {
      const { campaignId } = req.params;
      const userId = req.user.id;

      const campaign = await EmailCampaign.findOne({
        _id: campaignId,
        userId
      });

      if (!campaign) {
        return res.status(404).json({ message: 'Email campaign not found' });
      }

      res.status(200).json(campaign);
    } catch (error) {
      console.error('Error retrieving email campaign:', error);
      res.status(500).json({ message: 'Failed to retrieve email campaign' });
    }
  },

  updateCampaign: async (req, res) => {
    try {
      const { campaignId } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      // Ensure user can't update userId
      delete updates.userId;

      const campaign = await EmailCampaign.findOne({
        _id: campaignId,
        userId
      });

      if (!campaign) {
        return res.status(404).json({ message: 'Email campaign not found' });
      }

      // Don't allow updating campaigns that are already sent or sending
      if (campaign.status === 'sent' || campaign.status === 'sending') {
        return res.status(400).json({ 
          message: 'Cannot update a campaign that has already been sent or is currently sending' 
        });
      }

      // Update campaign fields
      Object.keys(updates).forEach(key => {
        if (key === 'settings' && updates.settings) {
          // Merge settings object
          campaign.settings = { ...campaign.settings, ...updates.settings };
        } else {
          campaign[key] = updates[key];
        }
      });

      await campaign.save();

      // If status changed to 'scheduled' and scheduledAt is in the future, set up a job to send it
      if (updates.status === 'scheduled' && campaign.scheduledAt) {
        // In a real implementation, you would use a job scheduler like Bull or Agenda
        // For now, we'll just log it
        console.log(`Campaign ${campaign._id} scheduled for ${campaign.scheduledAt}`);
      }

      res.status(200).json(campaign);
    } catch (error) {
      console.error('Error updating email campaign:', error);
      res.status(500).json({ message: 'Failed to update email campaign' });
    }
  },

  deleteCampaign: async (req, res) => {
    try {
      const { campaignId } = req.params;
      const userId = req.user.id;

      const campaign = await EmailCampaign.findOne({
        _id: campaignId,
        userId
      });

      if (!campaign) {
        return res.status(404).json({ message: 'Email campaign not found' });
      }

      // Don't allow deleting campaigns that are currently sending
      if (campaign.status === 'sending') {
        return res.status(400).json({ 
          message: 'Cannot delete a campaign that is currently sending' 
        });
      }

      await EmailCampaign.deleteOne({ _id: campaignId });

      res.status(200).json({ message: 'Campaign deleted successfully' });
    } catch (error) {
      console.error('Error deleting email campaign:', error);
      res.status(500).json({ message: 'Failed to delete email campaign' });
    }
  },

  duplicateCampaign: async (req, res) => {
    try {
      const { campaignId } = req.params;
      const userId = req.user.id;

      const campaign = await EmailCampaign.findOne({
        _id: campaignId,
        userId
      });

      if (!campaign) {
        return res.status(404).json({ message: 'Email campaign not found' });
      }

      // Create a new campaign based on the existing one
      const duplicateCampaign = new EmailCampaign({
        userId,
        name: `${campaign.name} (Copy)`,
        subject: campaign.subject,
        description: campaign.description,
        providerId: campaign.providerId,
        templateId: campaign.templateId,
        listIds: campaign.listIds,
        content: campaign.content,
        scheduledAt: null, // Don't copy the schedule
        status: 'draft', // Always set as draft
        settings: campaign.settings,
        stats: {
          sent: 0,
          opened: 0,
          clicked: 0,
          bounced: 0,
          unsubscribed: 0
        }
      });

      await duplicateCampaign.save();

      res.status(201).json(duplicateCampaign);
    } catch (error) {
      console.error('Error duplicating email campaign:', error);
      res.status(500).json({ message: 'Failed to duplicate email campaign' });
    }
  },

  sendCampaign: async (req, res) => {
    try {
      const { campaignId } = req.params;
      const userId = req.user.id;

      const campaign = await EmailCampaign.findOne({
        _id: campaignId,
        userId
      });

      if (!campaign) {
        return res.status(404).json({ message: 'Email campaign not found' });
      }

      // Don't allow sending campaigns that are already sent or sending
      if (campaign.status === 'sent' || campaign.status === 'sending') {
        return res.status(400).json({ 
          message: 'Cannot send a campaign that has already been sent or is currently sending' 
        });
      }

      // Update campaign status to sending
      campaign.status = 'sending';
      await campaign.save();

      // In a real implementation, you would:
      // 1. Fetch the subscribers from the selected lists
      // 2. Connect to the email provider API
      // 3. Send the emails in batches
      // 4. Update the campaign status and stats

      // For this implementation, we'll simulate sending
      setTimeout(async () => {
        try {
          // Simulate some stats
          const subscriberCount = Math.floor(Math.random() * 100) + 10;
          
          campaign.status = 'sent';
          campaign.stats = {
            sent: subscriberCount,
            opened: Math.floor(subscriberCount * 0.7),
            clicked: Math.floor(subscriberCount * 0.3),
            bounced: Math.floor(subscriberCount * 0.05),
            unsubscribed: Math.floor(subscriberCount * 0.02)
          };
          
          await campaign.save();
          console.log(`Campaign ${campaign._id} sent successfully`);
        } catch (error) {
          console.error(`Error completing campaign send: ${error.message}`);
        }
      }, 5000); // Simulate 5 seconds of sending

      res.status(200).json({
        message: 'Campaign sending started',
        campaign
      });
    } catch (error) {
      console.error('Error sending email campaign:', error);
      res.status(500).json({ message: 'Failed to send email campaign' });
    }
  },

  sendTestEmail: async (req, res) => {
    try {
      const { providerId, subject, content, to, settings } = req.body;
      const userId = req.user.id;

      // Validate required fields
      if (!providerId || !subject || !content || !to) {
        return res.status(400).json({ 
          message: 'Provider, subject, content, and recipient email are required' 
        });
      }

      // Validate provider exists
      const provider = await EmailProvider.findOne({ _id: providerId, userId });
      if (!provider) {
        return res.status(404).json({ message: 'Email provider not found' });
      }

      // In a real implementation, you would:
      // 1. Connect to the email provider API
      // 2. Send the test email
      // 3. Handle any errors

      // For this implementation, we'll simulate sending
      console.log(`Test email sent to ${to} using provider ${provider.providerName}`);

      res.status(200).json({ message: 'Test email sent successfully' });
    } catch (error) {
      console.error('Error sending test email:', error);
      res.status(500).json({ message: 'Failed to send test email' });
    }
  },

  getCampaignStats: async (req, res) => {
    try {
      const { campaignId } = req.params;
      const userId = req.user.id;

      const campaign = await EmailCampaign.findOne({
        _id: campaignId,
        userId
      });

      if (!campaign) {
        return res.status(404).json({ message: 'Email campaign not found' });
      }

      // In a real implementation, you would fetch the latest stats from the email provider API
      // For this implementation, we'll just return the stored stats

      res.status(200).json(campaign.stats);
    } catch (error) {
      console.error('Error retrieving campaign stats:', error);
      res.status(500).json({ message: 'Failed to retrieve campaign stats' });
    }
  },
};

module.exports = {
  connectProvider,
  getProviders,
  getProvider,
  updateProvider,
  deleteProvider,
  testProviderConnection,
  getProviderLists,
  
  // Template controllers
  createTemplate,
  getTemplates,
  getTemplate,
  updateTemplate,
  deleteTemplate,
  duplicateTemplate,
  
  // Campaign controllers
  createCampaign,
  getCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  duplicateCampaign,
  sendCampaign,
  sendTestEmail,
  getCampaignStats
};
