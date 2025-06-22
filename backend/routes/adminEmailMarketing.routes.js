const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const adminEmailMarketingController = require('../controllers/adminEmailMarketing.controller');
const { authenticateToken, adminOnly } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const rateLimit = require('express-rate-limit');

// Rate limiting for admin email marketing operations
const adminEmailMarketingRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many admin email marketing requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting and authentication to all routes
router.use(adminEmailMarketingRateLimit);
router.use(authenticateToken);
router.use(adminOnly);

/**
 * @route GET /api/admin/email-marketing/automation
 * @desc Get automation workflows
 * @access Admin
 */
router.get('/automation',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['active', 'inactive', 'draft', 'paused']).withMessage('Invalid status'),
    query('type').optional().isIn(['welcome', 'drip', 'behavioral', 'abandoned_cart', 're_engagement']).withMessage('Invalid automation type'),
    query('sortBy').optional().isIn(['name', 'createdAt', 'updatedAt', 'triggerCount', 'conversionRate']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminEmailMarketingController.getAutomationWorkflows
);

/**
 * @route POST /api/admin/email-marketing/automation
 * @desc Create automation workflow
 * @access Admin
 */
router.post('/automation',
  [
    body('name').notEmpty().isLength({ min: 1, max: 100 }).withMessage('Workflow name is required and must be between 1 and 100 characters'),
    body('description').optional().isLength({ max: 500 }).withMessage('Description must not exceed 500 characters'),
    body('type').isIn(['welcome', 'drip', 'behavioral', 'abandoned_cart', 're_engagement']).withMessage('Invalid automation type'),
    body('trigger').notEmpty().withMessage('Trigger configuration is required'),
    body('trigger.event').notEmpty().withMessage('Trigger event is required'),
    body('trigger.conditions').optional().isArray().withMessage('Trigger conditions must be an array'),
    body('steps').isArray({ min: 1 }).withMessage('At least one automation step is required'),
    body('steps.*.type').isIn(['email', 'delay', 'condition', 'action']).withMessage('Invalid step type'),
    body('steps.*.delay').optional().isInt({ min: 0 }).withMessage('Delay must be a non-negative integer'),
    body('targetAudience').optional().isArray().withMessage('Target audience must be an array'),
    body('settings').optional().isObject().withMessage('Settings must be an object'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
  ],
  validateRequest,
  adminEmailMarketingController.createAutomationWorkflow
);

/**
 * @route GET /api/admin/email-marketing/templates
 * @desc Get template library
 * @access Admin
 */
router.get('/templates',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('category').optional().isIn(['welcome', 'promotional', 'transactional', 'newsletter', 'course', 'announcement']).withMessage('Invalid category'),
    query('status').optional().isIn(['active', 'inactive', 'draft']).withMessage('Invalid status'),
    query('sortBy').optional().isIn(['name', 'createdAt', 'updatedAt', 'usageCount', 'rating']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminEmailMarketingController.getTemplateLibrary
);

/**
 * @route POST /api/admin/email-marketing/templates/bulk
 * @desc Bulk template operations
 * @access Admin
 */
router.post('/templates/bulk',
  [
    body('action').isIn(['activate', 'deactivate', 'delete', 'duplicate', 'export']).withMessage('Invalid bulk action'),
    body('templateIds').isArray({ min: 1 }).withMessage('At least one template ID is required'),
    body('templateIds.*').isMongoId().withMessage('Invalid template ID format'),
    body('settings').optional().isObject().withMessage('Settings must be an object')
  ],
  validateRequest,
  adminEmailMarketingController.bulkTemplateOperations
);

/**
 * @route GET /api/admin/email-marketing/segments
 * @desc Get subscriber segments
 * @access Admin
 */
router.get('/segments',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('type').optional().isIn(['static', 'dynamic', 'behavioral', 'demographic']).withMessage('Invalid segment type'),
    query('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
    query('sortBy').optional().isIn(['name', 'createdAt', 'updatedAt', 'subscriberCount', 'engagementRate']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminEmailMarketingController.getSubscriberSegments
);

/**
 * @route POST /api/admin/email-marketing/segments
 * @desc Create subscriber segment
 * @access Admin
 */
router.post('/segments',
  [
    body('name').notEmpty().isLength({ min: 1, max: 100 }).withMessage('Segment name is required and must be between 1 and 100 characters'),
    body('description').optional().isLength({ max: 500 }).withMessage('Description must not exceed 500 characters'),
    body('type').isIn(['static', 'dynamic', 'behavioral', 'demographic']).withMessage('Invalid segment type'),
    body('criteria').notEmpty().withMessage('Segment criteria is required'),
    body('criteria.conditions').isArray({ min: 1 }).withMessage('At least one condition is required'),
    body('criteria.operator').optional().isIn(['AND', 'OR']).withMessage('Invalid operator'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
  ],
  validateRequest,
  adminEmailMarketingController.createSubscriberSegment
);

/**
 * @route GET /api/admin/email-marketing/analytics
 * @desc Get email analytics
 * @access Admin
 */
router.get('/analytics',
  [
    query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO 8601 date'),
    query('campaignId').optional().isMongoId().withMessage('Invalid campaign ID format'),
    query('segmentId').optional().isMongoId().withMessage('Invalid segment ID format'),
    query('templateId').optional().isMongoId().withMessage('Invalid template ID format'),
    query('metrics').optional().isArray().withMessage('Metrics must be an array'),
    query('groupBy').optional().isIn(['day', 'week', 'month', 'campaign', 'segment', 'template']).withMessage('Invalid groupBy value')
  ],
  validateRequest,
  adminEmailMarketingController.getEmailAnalytics
);

/**
 * @route POST /api/admin/email-marketing/analytics/export
 * @desc Export email analytics
 * @access Admin
 */
router.post('/analytics/export',
  [
    body('format').isIn(['csv', 'xlsx', 'pdf']).withMessage('Invalid export format'),
    body('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO 8601 date'),
    body('endDate').optional().isISO8601().withMessage('End date must be a valid ISO 8601 date'),
    body('metrics').optional().isArray().withMessage('Metrics must be an array'),
    body('filters').optional().isObject().withMessage('Filters must be an object'),
    body('includeCharts').optional().isBoolean().withMessage('includeCharts must be a boolean')
  ],
  validateRequest,
  adminEmailMarketingController.exportEmailAnalytics
);

// Error handling middleware
router.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      message: 'Unauthorized access to admin email marketing resources'
    });
  }
  
  if (error.name === 'ForbiddenError') {
    return res.status(403).json({
      message: 'Insufficient permissions for admin email marketing operations'
    });
  }
  
  console.error('Admin Email Marketing Route Error:', error);
  res.status(500).json({
    message: 'Internal server error in admin email marketing operations',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;