const express = require('express');
const router = express.Router();
const studentDashboardController = require('../controllers/studentDashboard.controller');
const authenticate = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize');
const { caching } = require('../middleware');

/**
 * Student Dashboard Routes
 * Implements Phase 1 Critical Dashboard APIs for Students
 */

/**
 * @route   GET /api/student/dashboard/overview
 * @desc    Get personalized student dashboard overview
 * @access  Private (Student)
 * @cache   10 minutes
 */
router.get('/overview',
  authenticate,
  authorize(['student', 'instructor', 'admin']), // Students and above can access
  caching.cacheApiResponse(600, 'student-dashboard-overview'), // 10 minutes cache
  studentDashboardController.getDashboardOverview
);

/**
 * @route   GET /api/student/dashboard/recommendations
 * @desc    Get personalized course and content recommendations
 * @access  Private (Student)
 * @cache   30 minutes
 */
router.get('/recommendations',
  authenticate,
  authorize(['student', 'instructor', 'admin']),
  caching.cacheApiResponse(1800, 'student-recommendations'), // 30 minutes cache
  studentDashboardController.getPersonalizedRecommendations
);

/**
 * @route   GET /api/student/courses/continue-learning
 * @desc    Get courses and lessons to continue learning
 * @access  Private (Student)
 * @cache   5 minutes
 */
router.get('/continue-learning',
  authenticate,
  authorize(['student', 'instructor', 'admin']),
  caching.cacheApiResponse(300, 'student-continue-learning'), // 5 minutes cache
  studentDashboardController.getContinueLearning
);

module.exports = router;