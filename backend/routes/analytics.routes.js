const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   POST /api/analytics/track
 * @desc    Track an analytics event
 * @access  Public
 */
router.post('/track', analyticsController.trackEvent);

/**
 * @route   GET /api/analytics/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private
 */
router.get('/dashboard/stats', authenticate, analyticsController.getDashboardStats);

/**
 * @route   GET /api/analytics/sales
 * @desc    Get sales analytics
 * @access  Private
 */
router.get('/sales', authenticate, analyticsController.getSalesAnalytics);

/**
 * @route   GET /api/analytics/engagement
 * @desc    Get student engagement metrics
 * @access  Private
 */
router.get('/engagement', authenticate, analyticsController.getEngagementAnalytics);

/**
 * @route   GET /api/analytics/funnel
 * @desc    Get funnel conversion analytics
 * @access  Private
 */
router.get('/funnel', authenticate, analyticsController.getFunnelAnalytics);

/**
 * @route   GET /api/analytics/courses/performance
 * @desc    Get course performance analytics
 * @access  Private
 */
router.get('/courses/performance', authenticate, analyticsController.getCoursePerformance);

/**
 * @route   POST /api/analytics/reports/custom
 * @desc    Generate a custom report
 * @access  Private
 */
router.post('/reports/custom', authenticate, analyticsController.generateCustomReport);

/**
 * @route   POST /api/analytics/data/export
 * @desc    Export analytics data
 * @access  Private
 */
router.post('/data/export', authenticate, analyticsController.exportData);

/**
 * @route   POST /api/analytics/reports/save
 * @desc    Save a custom report
 * @access  Private
 */
router.post('/reports/save', authenticate, analyticsController.saveCustomReport);

/**
 * @route   GET /api/analytics/reports
 * @desc    Get saved custom reports
 * @access  Private
 */
router.get('/reports', authenticate, analyticsController.getCustomReports);

module.exports = router;
