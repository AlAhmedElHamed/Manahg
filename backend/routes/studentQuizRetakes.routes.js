const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const studentQuizRetakesController = require('../controllers/studentQuizRetakes.controller');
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

const requestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 retake requests per hour
  message: 'Too many retake requests, please try again later.'
});

// Input validation schemas
const retakeRequestValidation = [
  body('reason')
    .optional()
    .isLength({ min: 10, max: 500 })
    .withMessage('Reason must be between 10 and 500 characters if provided')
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
    .isIn(['available', 'waiting_period', 'max_attempts_reached', 'passed', 'not_eligible'])
    .withMessage('Status must be one of: available, waiting_period, max_attempts_reached, passed, not_eligible')
];

const mongoIdValidation = [
  param('quizId')
    .isMongoId()
    .withMessage('Invalid quiz ID format')
];

const courseIdValidation = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Invalid course ID format')
];

const quizIdQueryValidation = [
  query('quizId')
    .optional()
    .isMongoId()
    .withMessage('Invalid quiz ID format')
];

/**
 * @route GET /api/student/quizzes/retakes
 * @desc Get available quiz retakes for a student
 * @access Private (Student)
 */
router.get(
  '/',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_available_retakes'),
  [
    ...paginationValidation,
    ...statusValidation,
    ...courseIdValidation
  ],
  studentQuizRetakesController.getAvailableRetakes
);

/**
 * @route POST /api/student/quizzes/retakes/:quizId/request
 * @desc Request a quiz retake
 * @access Private (Student)
 */
router.post(
  '/:quizId/request',
  requestLimiter,
  auth,
  checkRole(['student']),
  auditLog('request_quiz_retake'),
  [
    ...mongoIdValidation,
    ...retakeRequestValidation
  ],
  studentQuizRetakesController.requestRetake
);

/**
 * @route GET /api/student/quizzes/retakes/history
 * @desc Get retake history for a student
 * @access Private (Student)
 */
router.get(
  '/history',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_retake_history'),
  [
    ...paginationValidation,
    ...courseIdValidation,
    ...quizIdQueryValidation
  ],
  studentQuizRetakesController.getRetakeHistory
);

/**
 * @route GET /api/student/quizzes/retakes/:quizId/status
 * @desc Get retake status for a specific quiz
 * @access Private (Student)
 */
router.get(
  '/:quizId/status',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_retake_status'),
  mongoIdValidation,
  studentQuizRetakesController.getRetakeStatus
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
  console.error('Quiz Retakes Routes Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error in quiz retakes system'
  });
});

module.exports = router;