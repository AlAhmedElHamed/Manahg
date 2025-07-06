const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const adminAnalyticsController = require('../controllers/adminAnalytics.controller');
const auth = require('../middleware/auth.middleware');
const roleCheck = require('../middleware/role-check');
const rateLimit = require('../middleware/rateLimit');
const auditLog = require('../middleware/logging');

// Rate limiting configurations
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const reportsLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 report requests per windowMs
  message: 'Too many report generation requests, please try again later.'
});

const realTimeLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit each IP to 60 real-time requests per minute
  message: 'Too many real-time analytics requests, please try again later.'
});

// Apply middleware to all routes
router.use(auth);
router.use(roleCheck(['admin', 'super_admin']));
router.use(generalLimit);
router.use(auditLog);

// Custom Reports Routes

/**
 * @route POST /api/admin/analytics/reports/custom
 * @desc Create custom report
 * @access Private (Admin)
 */
router.post('/reports/custom',
  reportsLimit,
  [
    body('name')
      .isString()
      .isLength({ min: 3, max: 100 })
      .withMessage('Report name must be between 3 and 100 characters'),
    body('description')
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage('Description must not exceed 500 characters'),
    body('metrics')
      .isArray({ min: 1 })
      .withMessage('At least one metric is required'),
    body('metrics.*')
      .isIn(['users', 'courses', 'revenue', 'enrollments', 'completion_rate', 'engagement', 'retention'])
      .withMessage('Invalid metric specified'),
    body('filters')
      .optional()
      .isObject()
      .withMessage('Filters must be an object'),
    body('groupBy')
      .optional()
      .isIn(['day', 'week', 'month', 'quarter', 'year'])
      .withMessage('Group by must be one of: day, week, month, quarter, year'),
    body('dateRange')
      .isObject()
      .withMessage('Date range is required'),
    body('dateRange.start')
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    body('dateRange.end')
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    body('format')
      .optional()
      .isIn(['json', 'excel', 'pdf', 'csv'])
      .withMessage('Format must be one of: json, excel, pdf, csv')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.createCustomReport
);

/**
 * @route GET /api/admin/analytics/platform
 * @desc Get platform-wide analytics overview
 * @access Private (Admin)
 */
router.get('/analytics/platform',
  [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getPlatformAnalytics
);

/**
 * @route GET /api/admin/system/performance
 * @desc Get system performance metrics
 * @access Private (Admin)
 */
router.get('/system/performance',
  [
    query('detailed')
      .optional()
      .isBoolean()
      .withMessage('Detailed must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getSystemPerformance
);

/**
 * @route GET /api/admin/analytics/reports/scheduled
 * @desc Get scheduled reports
 * @access Private (Admin)
 */
router.get('/reports/scheduled',
  reportsLimit,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('status')
      .optional()
      .isIn(['all', 'active', 'paused', 'completed', 'failed'])
      .withMessage('Status must be one of: all, active, paused, completed, failed')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getScheduledReports
);

/**
 * @route POST /api/admin/analytics/reports/schedule
 * @desc Schedule a report
 * @access Private (Admin)
 */
router.post('/reports/schedule',
  reportsLimit,
  [
    body('reportConfig')
      .isObject()
      .withMessage('Report configuration is required'),
    body('reportConfig.name')
      .isString()
      .isLength({ min: 3, max: 100 })
      .withMessage('Report name must be between 3 and 100 characters'),
    body('reportConfig.metrics')
      .isArray({ min: 1 })
      .withMessage('At least one metric is required'),
    body('schedule')
      .isObject()
      .withMessage('Schedule configuration is required'),
    body('schedule.frequency')
      .isIn(['daily', 'weekly', 'monthly', 'quarterly'])
      .withMessage('Frequency must be one of: daily, weekly, monthly, quarterly'),
    body('schedule.time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Time must be in HH:MM format'),
    body('schedule.timezone')
      .optional()
      .isString()
      .withMessage('Timezone must be a valid timezone string'),
    body('recipients')
      .isArray({ min: 1 })
      .withMessage('At least one recipient is required'),
    body('recipients.*')
      .isEmail()
      .withMessage('All recipients must be valid email addresses'),
    body('format')
      .optional()
      .isIn(['excel', 'pdf', 'csv'])
      .withMessage('Format must be one of: excel, pdf, csv')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.scheduleReport
);

/**
 * @route GET /api/admin/analytics/reports/export/:reportId
 * @desc Export report
 * @access Private (Admin)
 */
router.get('/reports/export/:reportId',
  reportsLimit,
  [
    param('reportId')
      .isMongoId()
      .withMessage('Report ID must be a valid MongoDB ObjectId'),
    query('format')
      .isIn(['excel', 'pdf', 'csv', 'json'])
      .withMessage('Format must be one of: excel, pdf, csv, json')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.exportReport
);

// Real-time Analytics Routes

/**
 * @route GET /api/admin/analytics/real-time
 * @desc Get real-time analytics data
 * @access Private (Admin)
 */
router.get('/real-time',
  realTimeLimit,
  [
    query('metrics')
      .optional()
      .custom((value) => {
        if (value === 'all') return true;
        if (Array.isArray(value)) {
          const validMetrics = ['active_users', 'enrollments', 'revenue', 'performance', 'errors', 'traffic'];
          return value.every(metric => validMetrics.includes(metric));
        }
        return false;
      })
      .withMessage('Metrics must be "all" or an array of valid metric names'),
    query('refresh')
      .optional()
      .isInt({ min: 5, max: 300 })
      .withMessage('Refresh interval must be between 5 and 300 seconds')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getRealTimeAnalytics
);

/**
 * @route GET /api/admin/analytics/comparative
 * @desc Get comparative analytics between periods
 * @access Private (Admin)
 */
router.get('/comparative',
  [
    query('metric')
      .isIn(['users', 'courses', 'revenue', 'enrollments', 'engagement', 'retention'])
      .withMessage('Metric must be one of: users, courses, revenue, enrollments, engagement, retention'),
    query('period1')
      .matches(/^\d{4}-\d{2}-\d{2},\d{4}-\d{2}-\d{2}$/)
      .withMessage('Period1 must be in format: YYYY-MM-DD,YYYY-MM-DD'),
    query('period2')
      .matches(/^\d{4}-\d{2}-\d{2},\d{4}-\d{2}-\d{2}$/)
      .withMessage('Period2 must be in format: YYYY-MM-DD,YYYY-MM-DD'),
    query('groupBy')
      .optional()
      .isIn(['day', 'week', 'month'])
      .withMessage('Group by must be one of: day, week, month')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getComparativeAnalytics
);

// User Engagement Analytics

/**
 * @route GET /api/admin/analytics/engagement
 * @desc Get user engagement analytics data
 * @access Private (Admin)
 */
router.get('/analytics/engagement',
  [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    query('groupBy')
      .optional()
      .isIn(['day', 'week', 'month'])
      .withMessage('Group by must be one of: day, week, month')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getUserEngagementAnalytics
);

/**
 * @route GET /api/admin/analytics/revenue
 * @desc Get revenue analytics data
 * @access Private (Admin)
 */
router.get('/analytics/revenue',
  [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    query('period')
      .optional()
      .isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly'])
      .withMessage('Period must be one of: daily, weekly, monthly, quarterly, yearly')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminAnalyticsController.getRevenueAnalytics
);

// Advanced Analytics Routes

/**
 * @route GET /api/admin/analytics/user-behavior
 * @desc Get detailed user behavior analytics
 * @access Private (Admin)
 */
router.get('/user-behavior',
  [
    query('startDate')
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    query('segment')
      .optional()
      .isIn(['all', 'new_users', 'returning_users', 'premium_users', 'free_users'])
      .withMessage('Segment must be one of: all, new_users, returning_users, premium_users, free_users'),
    query('includeDetails')
      .optional()
      .isBoolean()
      .withMessage('Include details must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for user behavior analytics
      res.status(200).json({
        success: true,
        message: 'User behavior analytics endpoint - to be implemented',
        data: {
          startDate: req.query.startDate,
          endDate: req.query.endDate,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user behavior analytics'
      });
    }
  }
);

/**
 * @route GET /api/admin/analytics/revenue-insights
 * @desc Get detailed revenue insights and forecasting
 * @access Private (Admin)
 */
router.get('/revenue-insights',
  [
    query('timeframe')
      .isIn(['7d', '30d', '90d', '1y', 'custom'])
      .withMessage('Timeframe must be one of: 7d, 30d, 90d, 1y, custom'),
    query('startDate')
      .if(query('timeframe').equals('custom'))
      .isISO8601()
      .withMessage('Start date is required for custom timeframe'),
    query('endDate')
      .if(query('timeframe').equals('custom'))
      .isISO8601()
      .withMessage('End date is required for custom timeframe'),
    query('currency')
      .optional()
      .isIn(['USD', 'EUR', 'GBP', 'CAD', 'AUD'])
      .withMessage('Currency must be one of: USD, EUR, GBP, CAD, AUD'),
    query('includeForecast')
      .optional()
      .isBoolean()
      .withMessage('Include forecast must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for revenue insights
      res.status(200).json({
        success: true,
        message: 'Revenue insights analytics endpoint - to be implemented',
        data: {
          timeframe: req.query.timeframe,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve revenue insights'
      });
    }
  }
);

/**
 * @route GET /api/admin/analytics/course-performance
 * @desc Get detailed course performance analytics
 * @access Private (Admin)
 */
router.get('/course-performance',
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('category')
      .optional()
      .isString()
      .isLength({ min: 2, max: 50 })
      .withMessage('Category must be between 2 and 50 characters'),
    query('instructor')
      .optional()
      .isMongoId()
      .withMessage('Instructor ID must be a valid MongoDB ObjectId'),
    query('sortBy')
      .optional()
      .isIn(['enrollments', 'revenue', 'completion_rate', 'rating', 'created_date'])
      .withMessage('Sort by must be one of: enrollments, revenue, completion_rate, rating, created_date'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be asc or desc'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for course performance analytics
      res.status(200).json({
        success: true,
        message: 'Course performance analytics endpoint - to be implemented',
        data: {
          filters: {
            courseId: req.query.courseId,
            category: req.query.category,
            instructor: req.query.instructor
          },
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course performance analytics'
      });
    }
  }
);

/**
 * @route GET /api/admin/analytics/system-health
 * @desc Get system health and performance metrics
 * @access Private (Admin)
 */
router.get('/system-health',
  realTimeLimit,
  [
    query('includeDetails')
      .optional()
      .isBoolean()
      .withMessage('Include details must be a boolean value'),
    query('timeRange')
      .optional()
      .isIn(['1h', '6h', '24h', '7d'])
      .withMessage('Time range must be one of: 1h, 6h, 24h, 7d')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for system health metrics
      res.status(200).json({
        success: true,
        message: 'System health analytics endpoint - to be implemented',
        data: {
          timeRange: req.query.timeRange || '24h',
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve system health metrics'
      });
    }
  }
);

// Utility Routes

/**
 * @route DELETE /api/admin/analytics/reports/:reportId
 * @desc Delete a scheduled report
 * @access Private (Admin)
 */
router.delete('/reports/:reportId',
  [
    param('reportId')
      .isMongoId()
      .withMessage('Report ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for report deletion
      res.status(200).json({
        success: true,
        message: 'Report deletion endpoint - to be implemented',
        data: {
          reportId: req.params.reportId,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete report'
      });
    }
  }
);

/**
 * @route PUT /api/admin/analytics/reports/:reportId/pause
 * @desc Pause/resume a scheduled report
 * @access Private (Admin)
 */
router.put('/reports/:reportId/pause',
  [
    param('reportId')
      .isMongoId()
      .withMessage('Report ID must be a valid MongoDB ObjectId'),
    body('paused')
      .isBoolean()
      .withMessage('Paused status must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for report pause/resume
      res.status(200).json({
        success: true,
        message: 'Report pause/resume endpoint - to be implemented',
        data: {
          reportId: req.params.reportId,
          paused: req.body.paused,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update report status'
      });
    }
  }
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Admin Analytics Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in admin analytics routes',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;