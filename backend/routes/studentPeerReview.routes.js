const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const studentPeerReviewController = require('../controllers/studentPeerReview.controller');
const auth = require('../middleware/auth.middleware');
const { checkRole } = require('../middleware/role-check');
const auditLog = require('../middleware/logging');
const rateLimit = require('../middleware/rateLimit');

// Rate limiting configurations
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit each IP to 20 submissions per hour
  message: 'Too many peer review submissions, please try again later.'
});

const updateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 updates per 15 minutes
  message: 'Too many update requests, please try again later.'
});

// Input validation schemas
const submitPeerReviewValidation = [
  body('overallScore')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Overall score must be between 0 and 100'),
  body('criteriaScores')
    .optional()
    .isObject()
    .withMessage('Criteria scores must be an object'),
  body('feedback')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Feedback must be between 10 and 2000 characters'),
  body('strengths')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Strengths must not exceed 1000 characters'),
  body('improvements')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Improvements must not exceed 1000 characters'),
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean')
];

const updateDraftValidation = [
  body('overallScore')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Overall score must be between 0 and 100'),
  body('criteriaScores')
    .optional()
    .isObject()
    .withMessage('Criteria scores must be an object'),
  body('feedback')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Feedback must not exceed 2000 characters'),
  body('strengths')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Strengths must not exceed 1000 characters'),
  body('improvements')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Improvements must not exceed 1000 characters')
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const statusValidation = [
  query('status')
    .optional()
    .isIn(['assigned', 'draft', 'completed', 'overdue'])
    .withMessage('Status must be one of: assigned, draft, completed, overdue')
];

const mongoIdValidation = [
  param('reviewId')
    .isMongoId()
    .withMessage('Invalid review ID format')
];

const courseIdValidation = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Invalid course ID format')
];

const assignmentIdValidation = [
  query('assignmentId')
    .optional()
    .isMongoId()
    .withMessage('Invalid assignment ID format')
];

/**
 * @route GET /api/student/assignments/peer-review
 * @desc Get peer review assignments for a student
 * @access Private (Student)
 */
router.get(
  '/',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_peer_review_assignments'),
  [
    ...paginationValidation,
    ...statusValidation,
    ...courseIdValidation
  ],
  studentPeerReviewController.getPeerReviewAssignments
);

/**
 * @route POST /api/student/assignments/peer-review/:reviewId/submit
 * @desc Submit a peer review
 * @access Private (Student)
 */
router.post(
  '/:reviewId/submit',
  submitLimiter,
  auth,
  checkRole(['student']),
  auditLog('submit_peer_review'),
  [
    ...mongoIdValidation,
    ...submitPeerReviewValidation
  ],
  studentPeerReviewController.submitPeerReview
);

/**
 * @route GET /api/student/assignments/peer-review/received
 * @desc Get peer reviews received by the student
 * @access Private (Student)
 */
router.get(
  '/received',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_received_peer_reviews'),
  [
    ...paginationValidation,
    ...assignmentIdValidation
  ],
  studentPeerReviewController.getReceivedPeerReviews
);

/**
 * @route GET /api/student/assignments/peer-review/:reviewId
 * @desc Get peer review details
 * @access Private (Student)
 */
router.get(
  '/:reviewId',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_peer_review_details'),
  mongoIdValidation,
  studentPeerReviewController.getPeerReviewDetails
);

/**
 * @route PUT /api/student/assignments/peer-review/:reviewId/draft
 * @desc Update peer review draft
 * @access Private (Student)
 */
router.put(
  '/:reviewId/draft',
  updateLimiter,
  auth,
  checkRole(['student']),
  auditLog('update_peer_review_draft'),
  [
    ...mongoIdValidation,
    ...updateDraftValidation
  ],
  studentPeerReviewController.updatePeerReviewDraft
);

// Error handling middleware for JSON parsing errors
router.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  next(error);
});

// General error handling middleware
router.use((error, req, res, next) => {
  console.error('Peer Review Routes Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error in peer review system'
  });
});

module.exports = router;