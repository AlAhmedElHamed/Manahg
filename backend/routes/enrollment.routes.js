/**
 * Enrollment Routes
 * Handles routes for student enrollments
 */

const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollment.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { checkPermission } = require('../middleware/permissions');

// Enroll a student in a course
router.post(
  '/courses/:courseId/enroll',
  authenticate,
  checkPermission(['manage:courses', 'manage:school:students']),
  enrollmentController.enrollStudent
);

// Unenroll a student from a course
router.delete(
  '/courses/:courseId/enroll/:studentId',
  authenticate,
  checkPermission(['manage:courses', 'manage:school:students']),
  enrollmentController.unenrollStudent
);

// Mark a course as completed for a student
router.put(
  '/courses/:courseId/complete/:studentId',
  authenticate,
  checkPermission(['manage:courses', 'manage:school:students']),
  enrollmentController.markCourseCompleted
);

// Bulk enroll students in a course
router.post(
  '/courses/:courseId/bulk-enroll',
  authenticate,
  checkPermission(['manage:courses', 'manage:school:students']),
  enrollmentController.bulkEnrollStudents
);

// Update student progress in a course
router.put(
  '/courses/:courseId/progress/:studentId',
  authenticate,
  checkPermission(['manage:courses', 'manage:school:students']),
  enrollmentController.updateStudentProgress
);

// Update student grade for an assessment
router.put(
  '/courses/:courseId/assessment/:assessmentId/grade/:studentId',
  authenticate,
  checkPermission(['manage:courses', 'manage:school:students']),
  enrollmentController.updateStudentGrade
);

module.exports = router;

