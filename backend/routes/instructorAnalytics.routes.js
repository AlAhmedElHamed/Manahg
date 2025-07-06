const express = require('express');
const { body, query, param } = require('express-validator');
const router = express.Router();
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

/**
 * @route GET /api/instructor/analytics/dashboard/:instructorId
 * @desc Get instructor dashboard analytics
 * @access Private (Instructor only)
 */
router.get('/dashboard/:instructorId',
  analyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  [param('instructorId').isMongoId().withMessage('Invalid instructor ID')],
  auditLog('VIEW_INSTRUCTOR_DASHBOARD_ANALYTICS'),
  (req, res) => {
    // Verify that the instructor is accessing their own data
    if (req.params.instructorId !== req.user.id && !req.user.roles.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to instructor analytics'
      });
    }
    
    // Return comprehensive dashboard analytics data
    res.json({
      teachingStats: {
        totalCourses: 8,
        activeStudents: 234,
        completionRate: 68
      },
      engagementStats: {
        averageTimeSpent: 45, // minutes per session
        completionRate: 68,
        participationRate: 72
      },
      performanceStats: {
        averageRating: 4.5,
        totalReviews: 156
      },
      revenueStats: {
        totalRevenue: 22850,
        monthlyRevenue: 4200,
        growthRate: 12.5
      },
      chartData: {
        revenue: [
          { month: 'Jan', amount: 2400 },
          { month: 'Feb', amount: 2800 },
          { month: 'Mar', amount: 3200 },
          { month: 'Apr', amount: 3600 },
          { month: 'May', amount: 4200 },
          { month: 'Jun', amount: 4650 }
        ],
        enrollments: [
          { month: 'Jan', count: 24 },
          { month: 'Feb', count: 32 },
          { month: 'Mar', count: 45 },
          { month: 'Apr', count: 52 },
          { month: 'May', count: 68 },
          { month: 'Jun', count: 73 }
        ]
      }
    });
  }
);

/**
 * @route GET /api/instructor/analytics/assessments/:instructorId
 * @desc Get assessment analytics for instructor
 * @access Private (Instructor only)
 */
router.get('/assessments/:instructorId',
  analyticsRateLimit,
  auth,
  roleCheck(['instructor']),
  [param('instructorId').isMongoId().withMessage('Invalid instructor ID')],
  auditLog('VIEW_ASSESSMENT_ANALYTICS'),
  (req, res) => {
    // Verify that the instructor is accessing their own data
    if (req.params.instructorId !== req.user.id && !req.user.roles.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to assessment analytics'
      });
    }
    
    // Return assessment analytics data
    res.json({
      summary: {
        totalAssessments: 24,
        averageScore: 78.5,
        completionRate: 82,
        averageAttempts: 1.4
      },
      questionPerformance: [
        { questionType: 'multiple-choice', averageScore: 85.2, count: 145 },
        { questionType: 'true-false', averageScore: 92.1, count: 78 },
        { questionType: 'essay', averageScore: 76.8, count: 42 },
        { questionType: 'matching', averageScore: 72.5, count: 36 },
        { questionType: 'fill-blank', averageScore: 68.9, count: 54 }
      ],
      difficultyDistribution: [
        { difficulty: 'easy', percentage: 32 },
        { difficulty: 'medium', percentage: 45 },
        { difficulty: 'hard', percentage: 23 }
      ],
      timeDistribution: [
        { timeRange: '0-5 min', percentage: 15 },
        { timeRange: '5-10 min', percentage: 35 },
        { timeRange: '10-15 min', percentage: 28 },
        { timeRange: '15-20 min', percentage: 14 },
        { timeRange: '20+ min', percentage: 8 }
      ],
      recentAssessments: [
        {
          id: 'assessment1',
          title: 'JavaScript Fundamentals Quiz',
          courseTitle: 'JavaScript Mastery',
          averageScore: 82.5,
          completionRate: 88,
          submissionCount: 45
        },
        {
          id: 'assessment2',
          title: 'React Components Assessment',
          courseTitle: 'React Fundamentals',
          averageScore: 76.2,
          completionRate: 75,
          submissionCount: 32
        },
        {
          id: 'assessment3',
          title: 'Final Project Evaluation',
          courseTitle: 'Web Development Bootcamp',
          averageScore: 85.7,
          completionRate: 95,
          submissionCount: 28
        }
      ]
    });
  }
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