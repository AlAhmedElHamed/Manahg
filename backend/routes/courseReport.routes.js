const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const courseReportController = require('../controllers/courseReport.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware for role-based access control
const adminAndSchoolAdmin = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin']);
const instructorAccess = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin', 'instructor']);

/**
 * @route   GET /api/course-reports
 * @desc    Get all course reports with filtering and pagination
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/', instructorAccess, courseReportController.getCourseReports);

/**
 * @route   GET /api/course-reports/:id
 * @desc    Get a specific course report by ID
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/:id', instructorAccess, courseReportController.getCourseReportById);

/**
 * @route   POST /api/course-reports
 * @desc    Create a new course report
 * @access  Private (Admin, SchoolAdmin)
 */
router.post('/',
  adminAndSchoolAdmin,
  [
    check('courseId').notEmpty().withMessage('Course ID is required'),
    check('reportType').isIn(['performance', 'engagement', 'completion', 'revenue', 'comprehensive'])
      .withMessage('Valid report type is required'),
    check('period').isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'])
      .withMessage('Valid period is required'),
    check('dateRange.startDate').isISO8601().withMessage('Valid start date is required'),
    check('dateRange.endDate').isISO8601().withMessage('Valid end date is required')
  ],
  courseReportController.createCourseReport
);

/**
 * @route   PUT /api/course-reports/:id
 * @desc    Update an existing course report
 * @access  Private (Admin, SchoolAdmin)
 */
router.put('/:id',
  adminAndSchoolAdmin,
  [
    check('reportType').optional().isIn(['performance', 'engagement', 'completion', 'revenue', 'comprehensive'])
      .withMessage('Valid report type is required'),
    check('period').optional().isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'])
      .withMessage('Valid period is required'),
    check('dateRange.startDate').optional().isISO8601().withMessage('Valid start date is required'),
    check('dateRange.endDate').optional().isISO8601().withMessage('Valid end date is required')
  ],
  courseReportController.updateCourseReport
);

/**
 * @route   DELETE /api/course-reports/:id
 * @desc    Delete a course report
 * @access  Private (Admin, SchoolAdmin)
 */
router.delete('/:id', adminAndSchoolAdmin, courseReportController.deleteCourseReport);

/**
 * @route   POST /api/course-reports/generate
 * @desc    Generate a course report automatically based on course data
 * @access  Private (Admin, SchoolAdmin)
 */
router.post('/generate',
  adminAndSchoolAdmin,
  [
    check('courseId').notEmpty().withMessage('Course ID is required'),
    check('reportType').isIn(['performance', 'engagement', 'completion', 'revenue', 'comprehensive'])
      .withMessage('Valid report type is required'),
    check('period').isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'])
      .withMessage('Valid period is required'),
    check('startDate').isISO8601().withMessage('Valid start date is required'),
    check('endDate').isISO8601().withMessage('Valid end date is required')
  ],
  courseReportController.generateCourseReport
);

/**
 * @route   GET /api/course-reports/summary/:courseId
 * @desc    Get course report summary statistics
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/summary/:courseId', instructorAccess, courseReportController.getCourseReportSummary);

module.exports = router;
