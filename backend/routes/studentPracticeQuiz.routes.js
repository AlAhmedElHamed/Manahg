const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const studentPracticeQuizController = require('../controllers/studentPracticeQuiz.controller');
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

const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit each IP to 20 quiz generations per hour
  message: 'Too many quiz generation requests, please try again later.'
});

const startLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 quiz starts per 15 minutes
  message: 'Too many quiz start requests, please try again later.'
});

// Input validation schemas
const generateQuizValidation = [
  body('courseId')
    .optional()
    .isMongoId()
    .withMessage('Invalid course ID format'),
  body('topics')
    .optional()
    .isArray()
    .withMessage('Topics must be an array'),
  body('topics.*')
    .optional()
    .isString()
    .isLength({ min: 1, max: 100 })
    .withMessage('Each topic must be a string between 1 and 100 characters'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be one of: easy, medium, hard'),
  body('questionCount')
    .optional()
    .isInt({ min: 5, max: 50 })
    .withMessage('Question count must be between 5 and 50'),
  body('timeLimit')
    .optional()
    .isInt({ min: 5, max: 180 })
    .withMessage('Time limit must be between 5 and 180 minutes'),
  body('questionTypes')
    .optional()
    .isArray()
    .withMessage('Question types must be an array'),
  body('questionTypes.*')
    .optional()
    .isIn(['multiple_choice', 'true_false', 'short_answer', 'essay', 'fill_blank'])
    .withMessage('Invalid question type')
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

const courseIdValidation = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Invalid course ID format')
];

const quizIdValidation = [
  param('quizId')
    .isMongoId()
    .withMessage('Invalid quiz ID format')
];

const quizIdQueryValidation = [
  query('quizId')
    .optional()
    .isMongoId()
    .withMessage('Invalid quiz ID format')
];

const difficultyValidation = [
  query('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be one of: easy, medium, hard')
];

const topicValidation = [
  query('topic')
    .optional()
    .isString()
    .isLength({ min: 1, max: 100 })
    .withMessage('Topic must be a string between 1 and 100 characters')
];

const timeframeValidation = [
  query('timeframe')
    .optional()
    .isIn(['7d', '30d', '90d', '1y'])
    .withMessage('Timeframe must be one of: 7d, 30d, 90d, 1y')
];

/**
 * @route GET /api/student/quizzes/practice
 * @desc Get available practice quizzes for a student
 * @access Private (Student)
 */
router.get(
  '/',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_practice_quizzes'),
  [
    ...paginationValidation,
    ...courseIdValidation,
    ...difficultyValidation,
    ...topicValidation
  ],
  studentPracticeQuizController.getAvailablePracticeQuizzes
);

/**
 * @route POST /api/student/quizzes/practice/generate
 * @desc Generate a custom practice quiz
 * @access Private (Student)
 */
router.post(
  '/generate',
  generateLimiter,
  auth,
  checkRole(['student']),
  auditLog('generate_practice_quiz'),
  generateQuizValidation,
  studentPracticeQuizController.generateCustomPracticeQuiz
);

/**
 * @route POST /api/student/quizzes/practice/:quizId/start
 * @desc Start a practice quiz attempt
 * @access Private (Student)
 */
router.post(
  '/:quizId/start',
  startLimiter,
  auth,
  checkRole(['student']),
  auditLog('start_practice_quiz'),
  quizIdValidation,
  studentPracticeQuizController.startPracticeQuiz
);

/**
 * @route GET /api/student/quizzes/practice/analytics
 * @desc Get practice quiz performance analytics
 * @access Private (Student)
 */
router.get(
  '/analytics',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_practice_analytics'),
  [
    ...courseIdValidation,
    ...timeframeValidation
  ],
  studentPracticeQuizController.getPracticeAnalytics
);

/**
 * @route GET /api/student/quizzes/practice/history
 * @desc Get practice quiz history
 * @access Private (Student)
 */
router.get(
  '/history',
  generalLimiter,
  auth,
  checkRole(['student']),
  auditLog('get_practice_history'),
  [
    ...paginationValidation,
    ...courseIdValidation,
    ...quizIdQueryValidation
  ],
  studentPracticeQuizController.getPracticeHistory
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
  console.error('Practice Quiz Routes Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error in practice quiz system'
  });
});

module.exports = router;