const express = require('express');
const router = express.Router();
const assignmentSubmissionManagementController = require('../controllers/assignmentSubmissionManagement.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const { authorize, authorizeRole } = require('../middleware/authorize');
const rateLimit = require('express-rate-limit');

// Rate limiting
const submissionRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many submission requests, please try again later'
  }
});

const gradingRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit grading requests
  message: {
    success: false,
    message: 'Too many grading requests, please try again later'
  }
});

const bulkGradingRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit bulk grading to 10 per hour
  message: {
    success: false,
    message: 'Bulk grading rate limit exceeded, please try again later'
  }
});

const exportRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit exports to 20 per hour
  message: {
    success: false,
    message: 'Export rate limit exceeded, please try again later'
  }
});

// Validation schemas
const gradingValidation = [
  body('grade')
    .isFloat({ min: 0 })
    .withMessage('Grade must be a non-negative number'),
  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Feedback must not exceed 2000 characters'),
  body('rubricScores')
    .optional()
    .isObject()
    .withMessage('Rubric scores must be an object'),
  body('isComplete')
    .optional()
    .isBoolean()
    .withMessage('isComplete must be a boolean'),
  body('privateNotes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Private notes must not exceed 1000 characters')
];

const bulkGradingValidation = [
  body('submissions')
    .isArray({ min: 1, max: 50 })
    .withMessage('Submissions must be an array with 1-50 items'),
  body('submissions.*.submissionId')
    .isMongoId()
    .withMessage('Each submission must have a valid submission ID'),
  body('submissions.*.grade')
    .isFloat({ min: 0 })
    .withMessage('Each grade must be a non-negative number'),
  body('submissions.*.feedback')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Each feedback must not exceed 2000 characters'),
  body('submissions.*.rubricScores')
    .optional()
    .isObject()
    .withMessage('Each rubric scores must be an object')
];

const assignmentIdValidation = [
  param('assignmentId')
    .isMongoId()
    .withMessage('Valid assignment ID is required')
];

const submissionIdValidation = [
  param('submissionId')
    .isMongoId()
    .withMessage('Valid submission ID is required')
];

const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['submitted', 'late', 'resubmitted'])
    .withMessage('Status must be submitted, late, or resubmitted'),
  query('gradeStatus')
    .optional()
    .isIn(['pending', 'in_progress', 'graded'])
    .withMessage('Grade status must be pending, in_progress, or graded'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search term must not exceed 200 characters'),
  query('sortBy')
    .optional()
    .isIn(['submittedAt', 'gradedAt', 'grade', 'student.name'])
    .withMessage('Sort by must be a valid field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('format')
    .optional()
    .isIn(['csv', 'json'])
    .withMessage('Export format must be csv or json')
];

// Routes

/**
 * @route GET /api/instructor/assignments/:assignmentId/submissions
 * @desc Get all submissions for an assignment
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:assignmentId/submissions',
  submissionRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  queryValidation,
  assignmentSubmissionManagementController.getSubmissions
);

/**
 * @route GET /api/instructor/assignments/:assignmentId/submissions/:submissionId
 * @desc Get submission by ID
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:assignmentId/submissions/:submissionId',
  submissionRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  submissionIdValidation,
  assignmentSubmissionManagementController.getSubmissionById
);

/**
 * @route POST /api/instructor/assignments/:assignmentId/submissions/:submissionId/grade
 * @desc Grade a submission
 * @access Private (Instructor/Admin)
 */
router.post(
  '/:assignmentId/submissions/:submissionId/grade',
  gradingRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  submissionIdValidation,
  gradingValidation,
  assignmentSubmissionManagementController.gradeSubmission
);

/**
 * @route POST /api/instructor/assignments/:assignmentId/submissions/bulk-grade
 * @desc Bulk grade submissions
 * @access Private (Instructor/Admin)
 */
router.post(
  '/:assignmentId/submissions/bulk-grade',
  bulkGradingRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  bulkGradingValidation,
  assignmentSubmissionManagementController.bulkGradeSubmissions
);

/**
 * @route GET /api/instructor/assignments/:assignmentId/submissions/:submissionId/download
 * @desc Download submission files
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:assignmentId/submissions/:submissionId/download',
  submissionRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  submissionIdValidation,
  assignmentSubmissionManagementController.downloadSubmissionFiles
);

/**
 * @route GET /api/instructor/assignments/:assignmentId/submissions/export
 * @desc Export grades for assignment
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:assignmentId/submissions/export',
  exportRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  query('format')
    .optional()
    .isIn(['csv', 'json'])
    .withMessage('Export format must be csv or json'),
  assignmentSubmissionManagementController.exportGrades
);

/**
 * @route GET /api/instructor/assignments/:assignmentId/analytics
 * @desc Get grading analytics for assignment
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:assignmentId/analytics',
  submissionRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  assignmentIdValidation,
  assignmentSubmissionManagementController.getGradingAnalytics
);

module.exports = router;