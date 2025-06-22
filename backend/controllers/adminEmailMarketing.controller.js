const { 
  EmailProvider, 
  EmailTemplate, 
  EmailCampaign, 
  EmailSubscriber 
} = require('../models/emailMarketing.model');
const User = require('../models/user.model');
const AuditLog = require('../models/auditLog.model');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');

/**
 * Admin Email Marketing Controller
 * Handles admin-level email marketing operations
 */
class AdminEmailMarketingController {

  /**
   * Get email automation workflows
   * @route GET /api/admin/emails/automation
   */
  async getAutomationWorkflows(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status = '',
        type = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = ''
      } = req.query;

      const query = {};
      if (status) query.status = status;
      if (type) query.type = type;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      const workflows = await EmailCampaign.find({
        ...query,
        isAutomation: true
      })
        .populate('userId', 'firstName lastName email')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .lean();

      const total = await EmailCampaign.countDocuments({
        ...query,
        isAutomation: true
      });

      // Get workflow statistics
      const stats = await EmailCampaign.aggregate([
        { $match: { isAutomation: true } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalSent: { $sum: '$stats.sent' },
            totalOpened: { $sum: '$stats.opened' },
            totalClicked: { $sum: '$stats.clicked' }
          }
        }
      ]);

      logger.info('Admin retrieved automation workflows', {
        adminId: req.user.id,
        count: workflows.length,
        filters: { status, type, search }
      });

      res.status(200).json({
        workflows,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        stats
      });
    } catch (error) {
      logger.error('Error retrieving automation workflows:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve automation workflows',
        error: error.message 
      });
    }
  }

  /**
   * Create email automation workflow
   * @route POST /api/admin/emails/automation
   */
  async createAutomationWorkflow(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        name,
        description,
        trigger,
        conditions,
        actions,
        settings,
        isActive = false
      } = req.body;

      const workflow = new EmailCampaign({
        name,
        description,
        userId: req.user.id,
        isAutomation: true,
        automationConfig: {
          trigger,
          conditions,
          actions,
          settings
        },
        status: isActive ? 'active' : 'draft',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await workflow.save();

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'CREATE_AUTOMATION_WORKFLOW',
        resourceType: 'EmailAutomation',
        resourceId: workflow._id,
        details: {
          workflowName: name,
          trigger: trigger.type,
          isActive
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin created automation workflow', {
        adminId: req.user.id,
        workflowId: workflow._id,
        workflowName: name
      });

      res.status(201).json({
        message: 'Automation workflow created successfully',
        workflow
      });
    } catch (error) {
      logger.error('Error creating automation workflow:', error);
      res.status(500).json({ 
        message: 'Failed to create automation workflow',
        error: error.message 
      });
    }
  }

  /**
   * Get email template library
   * @route GET /api/admin/emails/templates/library
   */
  async getTemplateLibrary(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        category = '',
        type = '',
        isPublic = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = ''
      } = req.query;

      const query = {};
      if (category) query.category = category;
      if (type) query.type = type;
      if (isPublic !== '') query.isPublic = isPublic === 'true';
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const templates = await EmailTemplate.find(query)
        .populate('userId', 'firstName lastName email')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .lean();

      const total = await EmailTemplate.countDocuments(query);

      // Get template statistics
      const stats = await EmailTemplate.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            publicCount: {
              $sum: { $cond: ['$isPublic', 1, 0] }
            },
            privateCount: {
              $sum: { $cond: ['$isPublic', 0, 1] }
            }
          }
        }
      ]);

      // Get usage statistics
      const usageStats = await EmailCampaign.aggregate([
        {
          $group: {
            _id: '$templateId',
            usageCount: { $sum: 1 }
          }
        },
        { $sort: { usageCount: -1 } },
        { $limit: 10 }
      ]);

      logger.info('Admin retrieved template library', {
        adminId: req.user.id,
        count: templates.length,
        filters: { category, type, isPublic, search }
      });

      res.status(200).json({
        templates,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        stats,
        usageStats
      });
    } catch (error) {
      logger.error('Error retrieving template library:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve template library',
        error: error.message 
      });
    }
  }

  /**
   * Manage template library (bulk operations)
   * @route POST /api/admin/emails/templates/library/bulk
   */
  async manageTemplateLibrary(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { action, templateIds, updates } = req.body;

      let result;
      switch (action) {
        case 'publish':
          result = await EmailTemplate.updateMany(
            { _id: { $in: templateIds } },
            { isPublic: true, updatedAt: new Date() }
          );
          break;

        case 'unpublish':
          result = await EmailTemplate.updateMany(
            { _id: { $in: templateIds } },
            { isPublic: false, updatedAt: new Date() }
          );
          break;

        case 'delete':
          // Check if templates are being used
          const templatesInUse = await EmailCampaign.find({
            templateId: { $in: templateIds },
            status: { $in: ['draft', 'scheduled', 'sending'] }
          }).distinct('templateId');

          if (templatesInUse.length > 0) {
            return res.status(400).json({
              message: 'Cannot delete templates that are being used in active campaigns',
              templatesInUse
            });
          }

          result = await EmailTemplate.deleteMany({
            _id: { $in: templateIds }
          });
          break;

        case 'update':
          result = await EmailTemplate.updateMany(
            { _id: { $in: templateIds } },
            { ...updates, updatedAt: new Date() }
          );
          break;

        default:
          return res.status(400).json({ message: 'Invalid action' });
      }

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: `BULK_${action.toUpperCase()}_TEMPLATES`,
        resourceType: 'EmailTemplate',
        details: {
          action,
          templateIds,
          affectedCount: result.modifiedCount || result.deletedCount,
          updates
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin performed bulk template operation', {
        adminId: req.user.id,
        action,
        templateCount: templateIds.length,
        affectedCount: result.modifiedCount || result.deletedCount
      });

      res.status(200).json({
        message: `Successfully ${action}ed ${result.modifiedCount || result.deletedCount} templates`,
        result
      });
    } catch (error) {
      logger.error('Error managing template library:', error);
      res.status(500).json({ 
        message: 'Failed to manage template library',
        error: error.message 
      });
    }
  }

  /**
   * Get subscriber segments
   * @route GET /api/admin/emails/subscribers/segments
   */
  async getSubscriberSegments(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = ''
      } = req.query;

      // Get all subscribers with segmentation data
      const query = {};
      if (status) query.status = status;
      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const subscribers = await EmailSubscriber.find(query)
        .populate('userId', 'firstName lastName email')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .lean();

      const total = await EmailSubscriber.countDocuments(query);

      // Generate segment analytics
      const segmentStats = await EmailSubscriber.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgEngagement: { $avg: '$engagementScore' }
          }
        }
      ]);

      // Tag-based segmentation
      const tagStats = await EmailSubscriber.aggregate([
        { $unwind: '$tags' },
        {
          $group: {
            _id: '$tags',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 20 }
      ]);

      // Geographic segmentation
      const geoStats = await EmailSubscriber.aggregate([
        {
          $group: {
            _id: {
              country: '$location.country',
              city: '$location.city'
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      // Engagement-based segmentation
      const engagementSegments = {
        highEngagement: await EmailSubscriber.countDocuments({ engagementScore: { $gte: 80 } }),
        mediumEngagement: await EmailSubscriber.countDocuments({ 
          engagementScore: { $gte: 40, $lt: 80 } 
        }),
        lowEngagement: await EmailSubscriber.countDocuments({ engagementScore: { $lt: 40 } })
      };

      logger.info('Admin retrieved subscriber segments', {
        adminId: req.user.id,
        subscriberCount: subscribers.length,
        filters: { status, search }
      });

      res.status(200).json({
        subscribers,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        segmentation: {
          byStatus: segmentStats,
          byTags: tagStats,
          byGeography: geoStats,
          byEngagement: engagementSegments
        }
      });
    } catch (error) {
      logger.error('Error retrieving subscriber segments:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve subscriber segments',
        error: error.message 
      });
    }
  }

  /**
   * Create subscriber segment
   * @route POST /api/admin/emails/subscribers/segments
   */
  async createSubscriberSegment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        name,
        description,
        criteria,
        isActive = true
      } = req.body;

      // Apply segmentation criteria to find matching subscribers
      let query = {};
      
      if (criteria.status) {
        query.status = { $in: criteria.status };
      }
      
      if (criteria.tags && criteria.tags.length > 0) {
        query.tags = { $in: criteria.tags };
      }
      
      if (criteria.engagementScore) {
        query.engagementScore = {
          $gte: criteria.engagementScore.min || 0,
          $lte: criteria.engagementScore.max || 100
        };
      }
      
      if (criteria.location) {
        if (criteria.location.country) {
          query['location.country'] = { $in: criteria.location.country };
        }
        if (criteria.location.city) {
          query['location.city'] = { $in: criteria.location.city };
        }
      }
      
      if (criteria.subscriptionDate) {
        query.createdAt = {
          $gte: new Date(criteria.subscriptionDate.from),
          $lte: new Date(criteria.subscriptionDate.to)
        };
      }

      const matchingSubscribers = await EmailSubscriber.find(query).select('_id');
      const subscriberIds = matchingSubscribers.map(sub => sub._id);

      // Create segment record (you might want to create a Segment model)
      const segment = {
        name,
        description,
        criteria,
        subscriberIds,
        subscriberCount: subscriberIds.length,
        isActive,
        createdBy: req.user.id,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'CREATE_SUBSCRIBER_SEGMENT',
        resourceType: 'EmailSegment',
        details: {
          segmentName: name,
          subscriberCount: subscriberIds.length,
          criteria
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin created subscriber segment', {
        adminId: req.user.id,
        segmentName: name,
        subscriberCount: subscriberIds.length
      });

      res.status(201).json({
        message: 'Subscriber segment created successfully',
        segment
      });
    } catch (error) {
      logger.error('Error creating subscriber segment:', error);
      res.status(500).json({ 
        message: 'Failed to create subscriber segment',
        error: error.message 
      });
    }
  }

  /**
   * Get detailed email analytics
   * @route GET /api/admin/emails/analytics/detailed
   */
  async getDetailedEmailAnalytics(req, res) {
    try {
      const {
        startDate,
        endDate,
        campaignId,
        userId,
        groupBy = 'day',
        metrics = 'all'
      } = req.query;

      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);

      const matchStage = {};
      if (Object.keys(dateFilter).length > 0) {
        matchStage.createdAt = dateFilter;
      }
      if (campaignId) matchStage._id = campaignId;
      if (userId) matchStage.userId = userId;

      // Campaign performance analytics
      const campaignAnalytics = await EmailCampaign.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              $dateToString: {
                format: groupBy === 'hour' ? '%Y-%m-%d %H:00:00' :
                        groupBy === 'day' ? '%Y-%m-%d' :
                        groupBy === 'week' ? '%Y-%U' :
                        '%Y-%m',
                date: '$createdAt'
              }
            },
            totalCampaigns: { $sum: 1 },
            totalSent: { $sum: '$stats.sent' },
            totalOpened: { $sum: '$stats.opened' },
            totalClicked: { $sum: '$stats.clicked' },
            totalBounced: { $sum: '$stats.bounced' },
            totalUnsubscribed: { $sum: '$stats.unsubscribed' },
            avgOpenRate: { 
              $avg: { 
                $cond: [
                  { $gt: ['$stats.sent', 0] },
                  { $divide: ['$stats.opened', '$stats.sent'] },
                  0
                ]
              }
            },
            avgClickRate: { 
              $avg: { 
                $cond: [
                  { $gt: ['$stats.sent', 0] },
                  { $divide: ['$stats.clicked', '$stats.sent'] },
                  0
                ]
              }
            }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      // Provider performance comparison
      const providerAnalytics = await EmailCampaign.aggregate([
        { $match: matchStage },
        {
          $lookup: {
            from: 'emailproviders',
            localField: 'providerId',
            foreignField: '_id',
            as: 'provider'
          }
        },
        { $unwind: '$provider' },
        {
          $group: {
            _id: '$provider.providerName',
            campaignCount: { $sum: 1 },
            totalSent: { $sum: '$stats.sent' },
            totalOpened: { $sum: '$stats.opened' },
            totalClicked: { $sum: '$stats.clicked' },
            avgDeliveryRate: {
              $avg: {
                $cond: [
                  { $gt: ['$stats.sent', 0] },
                  { $divide: [{ $subtract: ['$stats.sent', '$stats.bounced'] }, '$stats.sent'] },
                  0
                ]
              }
            }
          }
        }
      ]);

      // Template performance analytics
      const templateAnalytics = await EmailCampaign.aggregate([
        { $match: matchStage },
        {
          $lookup: {
            from: 'emailtemplates',
            localField: 'templateId',
            foreignField: '_id',
            as: 'template'
          }
        },
        { $unwind: '$template' },
        {
          $group: {
            _id: {
              templateId: '$template._id',
              templateName: '$template.name'
            },
            usageCount: { $sum: 1 },
            totalSent: { $sum: '$stats.sent' },
            totalOpened: { $sum: '$stats.opened' },
            totalClicked: { $sum: '$stats.clicked' },
            avgPerformance: {
              $avg: {
                $cond: [
                  { $gt: ['$stats.sent', 0] },
                  { $add: [
                    { $divide: ['$stats.opened', '$stats.sent'] },
                    { $divide: ['$stats.clicked', '$stats.sent'] }
                  ]},
                  0
                ]
              }
            }
          }
        },
        { $sort: { avgPerformance: -1 } },
        { $limit: 10 }
      ]);

      // Subscriber engagement trends
      const subscriberTrends = await EmailSubscriber.aggregate([
        {
          $group: {
            _id: {
              $dateToString: {
                format: groupBy === 'day' ? '%Y-%m-%d' : '%Y-%m',
                date: '$createdAt'
              }
            },
            newSubscribers: { $sum: 1 },
            avgEngagement: { $avg: '$engagementScore' }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      // Overall summary statistics
      const summary = await EmailCampaign.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalCampaigns: { $sum: 1 },
            totalEmailsSent: { $sum: '$stats.sent' },
            totalOpens: { $sum: '$stats.opened' },
            totalClicks: { $sum: '$stats.clicked' },
            totalBounces: { $sum: '$stats.bounced' },
            totalUnsubscribes: { $sum: '$stats.unsubscribed' },
            avgOpenRate: {
              $avg: {
                $cond: [
                  { $gt: ['$stats.sent', 0] },
                  { $divide: ['$stats.opened', '$stats.sent'] },
                  0
                ]
              }
            },
            avgClickRate: {
              $avg: {
                $cond: [
                  { $gt: ['$stats.sent', 0] },
                  { $divide: ['$stats.clicked', '$stats.sent'] },
                  0
                ]
              }
            }
          }
        }
      ]);

      logger.info('Admin retrieved detailed email analytics', {
        adminId: req.user.id,
        dateRange: { startDate, endDate },
        groupBy,
        metrics
      });

      res.status(200).json({
        summary: summary[0] || {},
        campaignAnalytics,
        providerAnalytics,
        templateAnalytics,
        subscriberTrends,
        generatedAt: new Date()
      });
    } catch (error) {
      logger.error('Error retrieving detailed email analytics:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve detailed email analytics',
        error: error.message 
      });
    }
  }

  /**
   * Export email analytics
   * @route POST /api/admin/emails/analytics/export
   */
  async exportEmailAnalytics(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        format = 'csv',
        startDate,
        endDate,
        includeMetrics = ['campaigns', 'subscribers', 'templates']
      } = req.body;

      // Generate export data based on requested metrics
      const exportData = {};

      if (includeMetrics.includes('campaigns')) {
        const dateFilter = {};
        if (startDate) dateFilter.$gte = new Date(startDate);
        if (endDate) dateFilter.$lte = new Date(endDate);

        exportData.campaigns = await EmailCampaign.find(
          Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {}
        )
          .populate('userId', 'firstName lastName email')
          .populate('templateId', 'name')
          .lean();
      }

      if (includeMetrics.includes('subscribers')) {
        exportData.subscribers = await EmailSubscriber.find({})
          .populate('userId', 'firstName lastName email')
          .lean();
      }

      if (includeMetrics.includes('templates')) {
        exportData.templates = await EmailTemplate.find({})
          .populate('userId', 'firstName lastName email')
          .lean();
      }

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'EXPORT_EMAIL_ANALYTICS',
        resourceType: 'EmailAnalytics',
        details: {
          format,
          dateRange: { startDate, endDate },
          includeMetrics,
          recordCount: Object.values(exportData).reduce((sum, data) => sum + data.length, 0)
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin exported email analytics', {
        adminId: req.user.id,
        format,
        includeMetrics,
        recordCount: Object.values(exportData).reduce((sum, data) => sum + data.length, 0)
      });

      res.status(200).json({
        message: 'Email analytics exported successfully',
        exportData,
        format,
        generatedAt: new Date()
      });
    } catch (error) {
      logger.error('Error exporting email analytics:', error);
      res.status(500).json({ 
        message: 'Failed to export email analytics',
        error: error.message 
      });
    }
  }
}

module.exports = new AdminEmailMarketingController();