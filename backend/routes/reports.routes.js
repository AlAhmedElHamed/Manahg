const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/reports
 * @desc    Get reports overview
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Reports API',
    endpoints: [
      '/reports/course',
      '/reports/student',
      '/reports/custom',
      '/reports/analytics',
      '/reports/revenue',
      '/reports/engagement'
    ],
    reportsEnabled: true,
    version: '1.0.0'
  });
});

/**
 * @route   GET /api/reports/course
 * @desc    Redirect to course reports
 * @access  Public
 */
router.get('/course', (req, res) => {
  res.redirect('/api/course-reports');
});

/**
 * @route   GET /api/reports/student
 * @desc    Redirect to student reports
 * @access  Public
 */
router.get('/student', (req, res) => {
  res.redirect('/api/student-reports');
});

/**
 * @route   GET /api/reports/custom
 * @desc    Redirect to custom reports
 * @access  Public
 */
router.get('/custom', (req, res) => {
  res.redirect('/api/custom-reports');
});

module.exports = router;
