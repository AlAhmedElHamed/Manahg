const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const contentHeatmapController = require('../controllers/contentHeatmap.controller');
const customReportsController = require('../controllers/customReports.controller');
const predictiveAnalyticsController = require('../controllers/predictiveAnalytics.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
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

/**
 * @route   GET /api/analytics/courses/:courseId/heatmap
 * @desc    Get course content engagement heatmap
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/heatmap', authenticate, contentHeatmapController.getCourseContentHeatmap);

/**
 * @route   GET /api/analytics/courses/:courseId/lessons/:lessonId/engagement
 * @desc    Get detailed lesson engagement analytics
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/lessons/:lessonId/engagement', authenticate, contentHeatmapController.getLessonEngagementDetails);

/**
 * @route   POST /api/analytics/courses/:courseId/reports/custom
 * @desc    Generate a custom analytics report
 * @access  Private (Instructor only)
 */
router.post('/courses/:courseId/reports/custom', authenticate, customReportsController.generateCustomReport);

/**
 * @route   GET /api/analytics/reports/options
 * @desc    Get available report metrics and options
 * @access  Private
 */
router.get('/reports/options', authenticate, customReportsController.getReportOptions);

/**
 * @route   GET /api/analytics/courses/:courseId/learning-patterns
 * @desc    Get learning behavior patterns
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/learning-patterns', authenticate, customReportsController.getLearningPatterns);

/**
 * @route   GET /api/analytics/courses/:courseId/revenue
 * @desc    Get revenue and conversion analytics
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/revenue', authenticate, customReportsController.getRevenueAnalytics);

/**
 * @route   GET /api/analytics/courses/:courseId/dropout-risk
 * @desc    Get dropout risk assessment for a course
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/dropout-risk', authenticate, predictiveAnalyticsController.getCourseDropoutRisk);

/**
 * @route   GET /api/analytics/courses/:courseId/students/:studentId/risk-assessment
 * @desc    Get detailed risk assessment for a specific student
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/students/:studentId/risk-assessment', authenticate, predictiveAnalyticsController.getStudentRiskAssessment);

/**
 * @route   GET /api/analytics/courses/:courseId/completion-prediction
 * @desc    Get course completion predictions
 * @access  Private (Instructor only)
 */
router.get('/courses/:courseId/completion-prediction', authenticate, predictiveAnalyticsController.getCourseCompletionPrediction);

module.exports = router;

