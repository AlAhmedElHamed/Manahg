const express = require('express');
const router = express.Router();
const instructorDashboardController = require('../controllers/instructorDashboard.controller');
const authenticate = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize');
const { caching } = require('../middleware');

/**
 * Instructor Dashboard Routes
 * Implements Phase 1 Critical Dashboard APIs for Instructors
 */

/**
 * @route   GET /api/instructor/dashboard/teaching-overview
 * @desc    Get comprehensive teaching metrics and student insights
 * @access  Private (Instructor)
 * @cache   15 minutes
 */
router.get('/teaching-overview',
  authenticate,
  authorize(['instructor', 'admin']),
  caching.cacheApiResponse(900, 'instructor-teaching-overview'), // 15 minutes cache
  instructorDashboardController.getTeachingOverview
);

/**
 * @route   GET /api/instructor/analytics/course-performance
 * @desc    Get detailed course performance analytics
 * @access  Private (Instructor)
 * @cache   10 minutes
 */
router.get('/course-performance',
  authenticate,
  authorize(['instructor', 'admin']),
  caching.cacheApiResponse(600, 'instructor-course-performance'), // 10 minutes cache
  instructorDashboardController.getCoursePerformanceAnalytics
);

/**
 * @route   GET /api/instructor/students
 * @desc    Get students enrolled in instructor's courses
 * @access  Private (Instructor)
 * @cache   5 minutes
 */
router.get('/students',
  authenticate,
  authorize(['instructor', 'admin']),
  caching.cacheApiResponse(300, 'instructor-students'), // 5 minutes cache
  instructorDashboardController.getStudentManagement
);

module.exports = router;