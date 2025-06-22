const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const instructorAnalyticsController = require('../controllers/instructorAnalytics.controller');
const auth = require('../middleware/auth.middleware');
const roleCheck = require('../middleware/role-check');
const rateLimit = require('../middleware/rateLimit');
const auditLog = require('../middleware/logging');

// Rate limiting configurations
const analyticsRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many analytics requests, please try again later'
});

const intensiveAnalyticsRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs for intensive operations
  message: 'Too many intensive analytics requests, please try again later'
});

// Validation middleware
const validateAnalyticsQuery = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('timeframe')
    .optional()
    .isIn(['7d', '30d', '90d', '1y'])
    .withMessage('Timeframe must be one of: 7d, 30d, 90d, 1y'),
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const validateStudentInsightsQuery = [
  ...validateAnalyticsQuery,
  query('sortBy')
    .optional()
    .isIn(['engagement', 'progress', 'lastActivity', 'grade', 'name'])
    .withMessage('Sort by must be one of: engagement, progress, lastActivity, grade, name'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('studentStatus')
    .optional()
    .isIn(['all', 'active', 'inactive', 'completed', 'at_risk'])
    .withMessage('Student status must be one of: all, active, inactive, completed, at_risk')
];

const validatePerformanceMetricsQuery = [
  ...validateAnalyticsQuery,
  query('metricType')
    .optional()
    .isIn(['all', 'teaching', 'engagement', 'financial', 'content'])
    .withMessage('Metric type must be one of: all, teaching, engagement, financial, content'),
  query('compareWith')
    .optional()
    .isIn(['previous_period', 'none'])
    .withMessage('Compare with must be previous_period or none')
];

const validateProgressAnalyticsQuery = [
  ...validateAnalyticsQuery,
  query('progressType')
    .optional()
    .isIn(['all', 'completion', 'engagement', 'performance'])
    .withMessage('Progress type must be one of: all, completion, engagement, performance'),
  query('groupBy')
    .optional()
    .isIn(['course', 'module', 'student', 'time'])
    .withMessage('Group by must be one of: course, module, student, time'),
  query('includeDetails')
    .optional()
    .isBoolean()
    .withMessage('Include details must be a boolean')
];

const validateEngagementAnalyticsQuery = [
  ...validateAnalyticsQuery,
  query('engagementType')
    .optional()
    .isIn(['all', 'sessions', 'content', 'interactions', 'social'])
    .withMessage('Engagement type must be one of: all, sessions, content, interactions, social'),
  query('granularity')
    .optional()
    .isIn(['hourly', 'daily', 'weekly', 'monthly'])
    .withMessage('Granularity must be one of: hourly, daily, weekly, monthly')
];

const validateRevenueAnalyticsQuery = [
  ...validateAnalyticsQuery,
  query('currency')
    .optional()
    .isLength({ min: 3, max: 3 })
    .isAlpha()
    .withMessage('Currency must be a 3-letter currency code'),
  query('granularity')
    .optional()
    .isIn(['daily', 'weekly', 'monthly', 'quarterly'])
    .withMessage('Granularity must be one of: daily, weekly, monthly, quarterly'),
  query('includeProjections')
    .optional()
    .isBoolean()
    .withMessage('Include projections must be a boolean')
];

/**
 * @route GET /api/instructor/analytics/student-insights
 * @desc Get student insights for instructor
 * @access Private (Instructor only)
 */
router.get('/student-insights',
  analyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  validateStudentInsightsQuery,
  auditLog('VIEW_STUDENT_INSIGHTS'),
  instructorAnalyticsController.getStudentInsights
);

/**
 * @route GET /api/instructor/analytics/performance-metrics
 * @desc Get performance metrics for instructor
 * @access Private (Instructor only)
 */
router.get('/performance-metrics',
  analyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  validatePerformanceMetricsQuery,
  auditLog('VIEW_PERFORMANCE_METRICS'),
  instructorAnalyticsController.getPerformanceMetrics
);

/**
 * @route GET /api/instructor/analytics/student-progress
 * @desc Get student progress analytics
 * @access Private (Instructor only)
 */
router.get('/student-progress',
  intensiveAnalyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  validateProgressAnalyticsQuery,
  auditLog('VIEW_STUDENT_PROGRESS_ANALYTICS'),
  instructorAnalyticsController.getStudentProgressAnalytics
);

/**
 * @route GET /api/instructor/analytics/engagement
 * @desc Get engagement analytics
 * @access Private (Instructor only)
 */
router.get('/engagement',
  intensiveAnalyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  validateEngagementAnalyticsQuery,
  auditLog('VIEW_ENGAGEMENT_ANALYTICS'),
  instructorAnalyticsController.getEngagementAnalytics
);

/**
 * @route GET /api/instructor/analytics/revenue
 * @desc Get revenue analytics
 * @access Private (Instructor only)
 */
router.get('/revenue',
  intensiveAnalyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  validateRevenueAnalyticsQuery,
  auditLog('VIEW_REVENUE_ANALYTICS'),
  instructorAnalyticsController.getRevenueAnalytics
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Instructor Analytics Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in instructor analytics',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;