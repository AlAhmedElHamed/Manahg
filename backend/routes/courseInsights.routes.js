const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const courseInsightsController = require('../controllers/courseInsights.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can access course insights
const authorizedRolesOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin', 'instructor']);

/**
 * @route   GET /api/course-insights/:courseId
 * @desc    Get comprehensive course insights
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/:courseId', authorizedRolesOnly, courseInsightsController.getCourseInsights);

/**
 * @route   GET /api/course-insights/:courseId/engagement
 * @desc    Get course engagement metrics
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/:courseId/engagement', authorizedRolesOnly, courseInsightsController.getCourseEngagement);

/**
 * @route   GET /api/course-insights/:courseId/completion
 * @desc    Get course completion analytics
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/:courseId/completion', authorizedRolesOnly, courseInsightsController.getCourseCompletion);

/**
 * @route   GET /api/course-insights/comparison
 * @desc    Get course performance comparison
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/comparison', authorizedRolesOnly, courseInsightsController.getCourseComparison);

module.exports = router;
