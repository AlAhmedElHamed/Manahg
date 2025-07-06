const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const studentEngagementController = require('../controllers/studentEngagement.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can access student engagement data
const authorizedRolesOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin', 'instructor']);
const allRolesIncludingStudents = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin', 'instructor', 'student']);

/**
 * @route   GET /api/student-engagement
 * @desc    Get student engagements with filtering and pagination
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/', authorizedRolesOnly, studentEngagementController.getStudentEngagements);

/**
 * @route   GET /api/student-engagement/:id
 * @desc    Get student engagement by ID
 * @access  Private (Admin, SchoolAdmin, Instructor, Student - with restrictions)
 */
router.get('/:id', allRolesIncludingStudents, studentEngagementController.getStudentEngagementById);

/**
 * @route   GET /api/student-engagement/summary
 * @desc    Get student engagement summary
 * @access  Private (Admin, SchoolAdmin, Instructor, Student - with restrictions)
 */
router.get('/summary', allRolesIncludingStudents, studentEngagementController.getStudentEngagementSummary);

/**
 * @route   GET /api/student-engagement/course/overview
 * @desc    Get course engagement overview
 * @access  Private (Admin, SchoolAdmin, Instructor)
 */
router.get('/course/overview', authorizedRolesOnly, studentEngagementController.getCourseEngagementOverview);

/**
 * @route   POST /api/student-engagement/track
 * @desc    Track student engagement
 * @access  Private (Admin, SchoolAdmin)
 */
router.post('/track', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin']),
  [
    check('schoolId').notEmpty().withMessage('School ID is required'),
    check('studentId').notEmpty().withMessage('Student ID is required'),
    check('courseId').notEmpty().withMessage('Course ID is required'),
    check('metrics').notEmpty().withMessage('Engagement metrics are required')
  ],
  studentEngagementController.trackStudentEngagement
);

/**
 * @route   GET /api/student-engagement/report
 * @desc    Generate student engagement report
 * @access  Private (Admin, SchoolAdmin, Instructor, Student - with restrictions)
 */
router.get('/report', allRolesIncludingStudents, studentEngagementController.generateEngagementReport);

/**
 * @route   DELETE /api/student-engagement/:id
 * @desc    Delete student engagement record
 * @access  Private (Admin, SchoolAdmin)
 */
router.delete('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin']),
  studentEngagementController.deleteStudentEngagement
);

module.exports = router;
