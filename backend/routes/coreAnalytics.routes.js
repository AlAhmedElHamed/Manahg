const express = require('express');
const router = express.Router();
const coreAnalyticsController = require('../controllers/coreAnalytics.controller');
const authenticate = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize');
const { caching } = require('../middleware');

/**
 * Core Analytics Routes
 * Implements Phase 1 Critical Analytics APIs
 */

/**
 * @route   GET /api/analytics/platform-overview
 * @desc    Get comprehensive platform analytics
 * @access  Private (Admin, Super Admin)
 * @cache   10 minutes
 */
router.get('/platform-overview',
  authenticate,
  authorize(['admin', 'super_admin']),
  caching.cacheApiResponse(600, 'analytics-platform-overview'), // 10 minutes cache
  coreAnalyticsController.getPlatformOverview
);

/**
 * @route   GET /api/analytics/user-engagement
 * @desc    Get user engagement analytics
 * @access  Private (Admin, Super Admin, Instructor)
 * @cache   15 minutes
 */
router.get('/user-engagement',
  authenticate,
  authorize(['admin', 'super_admin', 'instructor']),
  caching.cacheApiResponse(900, 'analytics-user-engagement'), // 15 minutes cache
  coreAnalyticsController.getUserEngagement
);

/**
 * @route   GET /api/analytics/revenue
 * @desc    Get revenue analytics
 * @access  Private (Admin, Super Admin)
 * @cache   5 minutes
 */
router.get('/revenue',
  authenticate,
  authorize(['admin', 'super_admin']),
  caching.cacheApiResponse(300, 'analytics-revenue'), // 5 minutes cache
  coreAnalyticsController.getRevenueAnalytics
);

/**
 * @route   GET /api/analytics/course-performance
 * @desc    Get course performance analytics
 * @access  Private (Admin, Super Admin, Instructor)
 * @cache   10 minutes
 */
router.get('/course-performance',
  authenticate,
  authorize(['admin', 'super_admin', 'instructor']),
  caching.cacheApiResponse(600, 'analytics-course-performance'), // 10 minutes cache
  coreAnalyticsController.getCoursePerformance
);

module.exports = router;