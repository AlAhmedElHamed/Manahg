const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const studentReportController = require('../controllers/studentReport.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can access student reports
const authorizedRolesOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin', 'instructor']);

/**
 * @route   GET /api/student-reports
 * @desc    Get all student reports with filtering and pagination
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/', authorizedRolesOnly, studentReportController.getStudentReports);

/**
 * @route   GET /api/student-reports/:id
 * @desc    Get a specific student report by ID
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/:id', authorizedRolesOnly, studentReportController.getStudentReportById);

/**
 * @route   POST /api/student-reports
 * @desc    Generate a new student report
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.post('/', 
  authorizedRolesOnly,
  [
    check('schoolId').notEmpty().withMessage('School ID is required'),
    check('studentId').notEmpty().withMessage('Student ID is required'),
    check('reportType').isIn(['progress', 'performance', 'engagement', 'completion', 'comprehensive']).withMessage('Valid report type is required'),
    check('period').optional().isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom']).withMessage('Valid period is required'),
    check('startDate').optional().isISO8601().withMessage('Valid start date is required'),
    check('endDate').optional().isISO8601().withMessage('Valid end date is required')
  ],
  studentReportController.generateStudentReport
);

/**
 * @route   PUT /api/student-reports/:id
 * @desc    Update a student report
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.put('/:id', 
  authorizedRolesOnly,
  studentReportController.updateStudentReport
);

/**
 * @route   DELETE /api/student-reports/:id
 * @desc    Delete a student report
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.delete('/:id', 
  authorizedRolesOnly,
  studentReportController.deleteStudentReport
);

/**
 * @route   GET /api/student-reports/student/:studentId/performance
 * @desc    Get student performance summary
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/student/:studentId/performance', 
  authorizedRolesOnly,
  studentReportController.getStudentPerformanceSummary
);

module.exports = router;
