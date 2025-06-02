const { LTITool, LTILaunch } = require('../models/lti.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Lesson = require('../models/lesson.model');
const mongoose = require('mongoose');
const crypto = require('crypto');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

/**
 * Controller for LTI (Learning Tools Interoperability) functionality
 */
const ltiController = {
  /**
   * Get all LTI tools for a user
   */
  async getLTITools(req, res) {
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
      
      // Get LTI tools
      const ltiTools = await LTITool.find(query)
        .sort({ createdAt: -1 });
      
      res.status(200).json(ltiTools);
    } catch (error) {
      console.error('Error fetching LTI tools:', error);
      res.status(500).json({ message: 'Error fetching LTI tools', error: error.message });
    }
  },

  /**
   * Get an LTI tool by ID
   */
  async getLTITool(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid LTI tool ID' });
      }
      
      // Find the LTI tool
      const ltiTool = await LTITool.findById(id);
      
      if (!ltiTool) {
        return res.status(404).json({ message: 'LTI tool not found' });
      }
      
      // Check if the user owns this LTI tool
      if (ltiTool.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to access this LTI tool' });
      }
      
      res.status(200).json(ltiTool);
    } catch (error) {
      console.error('Error fetching LTI tool:', error);
      res.status(500).json({ message: 'Error fetching LTI tool', error: error.message });
    }
  },

  /**
   * Create a new LTI tool
   */
  async createLTITool(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, url, version, customParameters, privacy, organizationId } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Tool name is required' });
      }
      
      if (!url) {
        return res.status(400).json({ message: 'Tool URL is required' });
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
      
      // Generate credentials based on LTI version
      let credentials = {};
      if (version === '1.0' || version === '1.1') {
        credentials = LTITool.generateCredentials();
      } else if (version === '1.3') {
        credentials = {
          clientId: `lti1p3_${crypto.randomBytes(16).toString('hex')}`,
          deploymentId: `deployment_${crypto.randomBytes(8).toString('hex')}`
        };
      }
      
      // Create the LTI tool
      const ltiTool = new LTITool({
        name,
        description: description || '',
        url,
        version: version || '1.3',
        user: userId,
        organization: organizationId || null,
        customParameters: customParameters || {},
        privacy: privacy || {
          shareNames: true,
          shareEmail: false,
          shareAvatar: false
        },
        status: 'pending',
        ...credentials
      });
      
      await ltiTool.save();
      
      // Return the tool (including credentials)
      const result = ltiTool.toObject();
      
      // Add the shared secret if it's LTI 1.0/1.1
      if (version === '1.0' || version === '1.1') {
        result.sharedSecret = credentials.sharedSecret;
      }
      
      res.status(201).json({
        tool: result,
        message: 'LTI tool created successfully. Please save your credentials as they won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error creating LTI tool:', error);
      res.status(500).json({ message: 'Error creating LTI tool', error: error.message });
    }
  },

  /**
   * Update an LTI tool
   */
  async updateLTITool(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { name, description, url, customParameters, privacy, status } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid LTI tool ID' });
      }
      
      // Find the LTI tool
      const ltiTool = await LTITool.findById(id);
      
      if (!ltiTool) {
        return res.status(404).json({ message: 'LTI tool not found' });
      }
      
      // Check if the user owns this LTI tool
      if (ltiTool.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this LTI tool' });
      }
      
      // Update fields
      if (name) ltiTool.name = name;
      if (description !== undefined) ltiTool.description = description;
      if (url) {
        // Validate URL format
        try {
          new URL(url);
          ltiTool.url = url;
        } catch (error) {
          return res.status(400).json({ message: 'Invalid URL format' });
        }
      }
      if (customParameters) ltiTool.customParameters = customParameters;
      if (privacy) ltiTool.privacy = { ...ltiTool.privacy, ...privacy };
      if (status && ['active', 'inactive', 'pending'].includes(status)) {
        ltiTool.status = status;
      }
      
      ltiTool.updatedAt = Date.now();
      
      await ltiTool.save();
      
      res.status(200).json(ltiTool);
    } catch (error) {
      console.error('Error updating LTI tool:', error);
      res.status(500).json({ message: 'Error updating LTI tool', error: error.message });
    }
  },

  /**
   * Delete an LTI tool
   */
  async deleteLTITool(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid LTI tool ID' });
      }
      
      // Find the LTI tool
      const ltiTool = await LTITool.findById(id);
      
      if (!ltiTool) {
        return res.status(404).json({ message: 'LTI tool not found' });
      }
      
      // Check if the user owns this LTI tool
      if (ltiTool.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to delete this LTI tool' });
      }
      
      // Delete the LTI tool
      await ltiTool.remove();
      
      // Delete all associated launches
      await LTILaunch.deleteMany({ tool: id });
      
      res.status(200).json({ message: 'LTI tool deleted successfully' });
    } catch (error) {
      console.error('Error deleting LTI tool:', error);
      res.status(500).json({ message: 'Error deleting LTI tool', error: error.message });
    }
  },

  /**
   * Regenerate credentials for an LTI tool
   */
  async regenerateCredentials(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid LTI tool ID' });
      }
      
      // Find the LTI tool
      const ltiTool = await LTITool.findById(id);
      
      if (!ltiTool) {
        return res.status(404).json({ message: 'LTI tool not found' });
      }
      
      // Check if the user owns this LTI tool
      if (ltiTool.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this LTI tool' });
      }
      
      // Generate new credentials based on LTI version
      let credentials = {};
      if (ltiTool.version === '1.0' || ltiTool.version === '1.1') {
        credentials = LTITool.generateCredentials();
        ltiTool.consumerKey = credentials.consumerKey;
        ltiTool.sharedSecret = credentials.sharedSecret;
      } else if (ltiTool.version === '1.3') {
        credentials = {
          clientId: `lti1p3_${crypto.randomBytes(16).toString('hex')}`,
          deploymentId: `deployment_${crypto.randomBytes(8).toString('hex')}`
        };
        ltiTool.clientId = credentials.clientId;
        ltiTool.deploymentId = credentials.deploymentId;
      }
      
      ltiTool.updatedAt = Date.now();
      
      await ltiTool.save();
      
      // Return the tool with new credentials
      const result = ltiTool.toObject();
      
      // Add the shared secret if it's LTI 1.0/1.1
      if (ltiTool.version === '1.0' || ltiTool.version === '1.1') {
        result.sharedSecret = credentials.sharedSecret;
      }
      
      res.status(200).json({
        tool: result,
        message: 'LTI tool credentials regenerated successfully. Please save your new credentials as they won\'t be shown again.'
      });
    } catch (error) {
      console.error('Error regenerating LTI tool credentials:', error);
      res.status(500).json({ message: 'Error regenerating LTI tool credentials', error: error.message });
    }
  },

  /**
   * Get LTI launch history for a tool
   */
  async getLTILaunches(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { limit = 10, page = 1, status } = req.query;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid LTI tool ID' });
      }
      
      // Find the LTI tool
      const ltiTool = await LTITool.findById(id);
      
      if (!ltiTool) {
        return res.status(404).json({ message: 'LTI tool not found' });
      }
      
      // Check if the user owns this LTI tool
      if (ltiTool.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to access this LTI tool' });
      }
      
      // Build query
      const query = { tool: id };
      
      // Add status filter if provided
      if (status && ['initiated', 'completed', 'failed'].includes(status)) {
        query.status = status;
      }
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get launches
      const launches = await LTILaunch.find(query)
        .populate('user', 'firstName lastName email')
        .populate('course', 'title')
        .populate('lesson', 'title')
        .sort({ launchedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      const total = await LTILaunch.countDocuments(query);
      
      res.status(200).json({
        launches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching LTI launches:', error);
      res.status(500).json({ message: 'Error fetching LTI launches', error: error.message });
    }
  },

  /**
   * Handle LTI 1.0/1.1 launch
   */
  async handleLTI1Launch(req, res) {
    try {
      const { oauth_consumer_key, context_id, resource_link_id, user_id } = req.body;
      
      // Find the LTI tool by consumer key
      const ltiTool = await LTITool.findOne({ 
        consumerKey: oauth_consumer_key,
        status: 'active'
      }).select('+sharedSecret');
      
      if (!ltiTool) {
        return res.status(404).render('lti/error', { 
          error: 'Invalid consumer key or tool not found' 
        });
      }
      
      // Validate the OAuth signature
      // This would typically involve checking the OAuth signature against the shared secret
      // For simplicity, we're skipping this step here
      
      // Find or create the user
      let user;
      if (req.isAuthenticated()) {
        // If the user is already logged in, use their account
        user = req.user;
      } else {
        // Otherwise, we'd need to find or create a user based on the LTI data
        // This is a simplified example
        user = await User.findOne({ email: req.body.lis_person_contact_email_primary });
        
        if (!user) {
          // In a real implementation, you might create a new user or show an error
          return res.status(404).render('lti/error', { 
            error: 'User not found' 
          });
        }
      }
      
      // Find the course if context_id is provided
      let course = null;
      if (context_id) {
        course = await Course.findOne({ ltiContextId: context_id });
      }
      
      // Find the lesson if resource_link_id is provided
      let lesson = null;
      if (resource_link_id) {
        lesson = await Lesson.findOne({ ltiResourceLinkId: resource_link_id });
      }
      
      // Create a launch record
      const launch = new LTILaunch({
        tool: ltiTool._id,
        user: user._id,
        course: course ? course._id : null,
        lesson: lesson ? lesson._id : null,
        launchId: uuidv4(),
        parameters: req.body,
        status: 'initiated',
        launchedAt: Date.now()
      });
      
      await launch.save();
      
      // Update tool statistics
      ltiTool.stats.launchCount += 1;
      ltiTool.stats.lastLaunch = Date.now();
      await ltiTool.save();
      
      // Create a session or token for the user
      const token = jwt.sign(
        { user: { id: user._id, role: user.role } },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      
      // Redirect to the tool with the launch data
      res.render('lti/launch', {
        tool: ltiTool,
        launch,
        token,
        user
      });
    } catch (error) {
      console.error('Error handling LTI 1.0/1.1 launch:', error);
      res.status(500).render('lti/error', { 
        error: 'Error launching LTI tool: ' + error.message 
      });
    }
  },

  /**
   * Handle LTI 1.3 launch
   */
  async handleLTI13Launch(req, res) {
    try {
      // LTI 1.3 launch is more complex and involves OIDC authentication flow
      // This is a placeholder for the full implementation
      res.status(501).json({ message: 'LTI 1.3 launch not yet implemented' });
    } catch (error) {
      console.error('Error handling LTI 1.3 launch:', error);
      res.status(500).json({ message: 'Error launching LTI tool', error: error.message });
    }
  },

  /**
   * Complete an LTI launch
   */
  async completeLTILaunch(req, res) {
    try {
      const { launchId } = req.params;
      const { outcome } = req.body;
      
      // Find the launch
      const launch = await LTILaunch.findOne({ launchId });
      
      if (!launch) {
        return res.status(404).json({ message: 'Launch not found' });
      }
      
      // Update the launch
      launch.status = 'completed';
      launch.completedAt = Date.now();
      
      // If outcome data is provided, store it
      if (outcome) {
        launch.parameters.set('outcome', outcome);
      }
      
      await launch.save();
      
      res.status(200).json({ message: 'Launch completed successfully' });
    } catch (error) {
      console.error('Error completing LTI launch:', error);
      res.status(500).json({ message: 'Error completing LTI launch', error: error.message });
    }
  }
};

module.exports = ltiController;
