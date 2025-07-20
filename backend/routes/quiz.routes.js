const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quiz.controller');
const quizAttemptController = require('../controllers/quizAttempt.controller');
const certificateController = require('../controllers/certificate.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const rateLimit = require('express-rate-limit');

/**
 * @route   GET /api/quizzes
 * @desc    Get quizzes overview
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Quizzes API',
    endpoints: [
      '/quizzes/:quizId',
      '/courses/:courseId/quizzes',
      '/quizzes/:quizId/attempts',
      '/quizzes/:quizId/questions'
    ],
    quizzesEnabled: true,
    version: '1.0.0'
  });
});

// Rate limiting for quiz operations
const quizRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many quiz requests, please try again later'
  }
});

const createQuizRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit quiz creation
  message: {
    success: false,
    message: 'Too many quiz creation attempts, please try again later'
  }
});

// Validation middleware for Phase 2 APIs
const validateQuizCreation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('courseId')
    .isMongoId()
    .withMessage('Valid course ID is required'),
  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Instructions must not exceed 2000 characters'),
  body('timeLimit')
    .optional()
    .isInt({ min: 1, max: 480 })
    .withMessage('Time limit must be between 1 and 480 minutes'),
  body('maxAttempts')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Max attempts must be between 1 and 10'),
  body('passingScore')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Passing score must be between 0 and 100')
];

const validateQuestionCreation = [
  body('question')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Question must be between 10 and 1000 characters'),
  body('type')
    .isIn(['multiple_choice', 'true_false', 'short_answer', 'essay', 'fill_blank'])
    .withMessage('Invalid question type'),
  body('correctAnswers')
    .isArray({ min: 1 })
    .withMessage('At least one correct answer is required'),
  body('points')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Points must be between 1 and 10')
];

const validateQuizId = [
  param('quizId')
    .isMongoId()
    .withMessage('Valid quiz ID is required')
];

const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

// Phase 2: Enhanced Quiz Management Routes (Instructor/Admin)

/**
 * @route GET /api/instructor/quizzes
 * @desc Get all quizzes for instructor with pagination and filtering
 * @access Private (Instructor/Admin)
 */
router.get(
  '/instructor/quizzes',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validatePagination,
  quizController.getQuizzes
);

/**
 * @route GET /api/instructor/quizzes/:quizId
 * @desc Get quiz by ID with detailed statistics
 * @access Private (Instructor/Admin)
 */
router.get(
  '/instructor/quizzes/:quizId',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validateQuizId,
  quizController.getQuizById
);

/**
 * @route POST /api/instructor/quizzes
 * @desc Create a new quiz with enhanced settings
 * @access Private (Instructor/Admin)
 */
router.post(
  '/instructor/quizzes',
  auth,
  authorize(['instructor', 'admin']),
  createQuizRateLimit,
  validateQuizCreation,
  quizController.createQuiz
);

/**
 * @route PUT /api/instructor/quizzes/:quizId
 * @desc Update a quiz with validation
 * @access Private (Instructor/Admin)
 */
router.put(
  '/instructor/quizzes/:quizId',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validateQuizId,
  quizController.updateQuiz
);

/**
 * @route DELETE /api/instructor/quizzes/:quizId
 * @desc Delete a quiz
 * @access Private (Instructor/Admin)
 */
router.delete(
  '/instructor/quizzes/:quizId',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validateQuizId,
  quizController.deleteQuiz
);

/**
 * @route POST /api/instructor/quizzes/:quizId/publish
 * @desc Publish a quiz
 * @access Private (Instructor/Admin)
 */
router.post(
  '/instructor/quizzes/:quizId/publish',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validateQuizId,
  quizController.publishQuiz
);

/**
 * @route GET /api/instructor/quizzes/:quizId/attempts
 * @desc Get quiz attempts for grading
 * @access Private (Instructor/Admin)
 */
router.get(
  '/instructor/quizzes/:quizId/attempts',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validateQuizId,
  validatePagination,
  quizController.getQuizAttempts
);

/**
 * @route GET /api/instructor/quizzes/question-bank
 * @desc Get question bank with filtering
 * @access Private (Instructor/Admin)
 */
router.get(
  '/instructor/quizzes/question-bank',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validatePagination,
  quizController.getQuestionBank
);

/**
 * @route POST /api/instructor/quizzes/:quizId/questions
 * @desc Add question to quiz
 * @access Private (Instructor/Admin)
 */
router.post(
  '/instructor/quizzes/:quizId/questions',
  auth,
  authorize(['instructor', 'admin']),
  quizRateLimit,
  validateQuizId,
  validateQuestionCreation,
  quizController.addQuestion
);

// Legacy Quiz management routes (maintaining backward compatibility)
const authenticate = auth; // Alias for backward compatibility

// Quiz management routes
router.post('/courses/:courseId/quizzes', authenticate, quizController.createQuiz);
router.get('/courses/:courseId/quizzes', authenticate, quizController.getCourseQuizzes);
router.get('/courses/:courseId/modules/:moduleId/quizzes', authenticate, quizController.getModuleQuizzes);
router.get('/courses/:courseId/modules/:moduleId/lessons/:lessonId/quizzes', authenticate, quizController.getLessonQuizzes);
router.get('/quizzes/:quizId', authenticate, quizController.getQuiz);
router.put('/quizzes/:quizId', authenticate, quizController.updateQuiz);
router.delete('/quizzes/:quizId', authenticate, quizController.deleteQuiz);

// Quiz question management routes
router.post('/quizzes/:quizId/questions', authenticate, quizController.addQuestion);
router.put('/quizzes/:quizId/questions/:questionId', authenticate, quizController.updateQuestion);
router.delete('/quizzes/:quizId/questions/:questionId', authenticate, quizController.deleteQuestion);

// Quiz status management
router.put('/quizzes/:quizId/status', authenticate, quizController.updateQuizStatus);

// Certificate settings
router.put('/quizzes/:quizId/certificate', authenticate, quizController.updateCertificateSettings);

// Quiz attempt routes
router.post('/quizzes/:quizId/attempts', authenticate, quizAttemptController.startQuizAttempt);
router.post('/attempts/:attemptId/questions/:questionId/answers', authenticate, quizAttemptController.submitAnswer);
router.post('/attempts/:attemptId/complete', authenticate, quizAttemptController.completeQuizAttempt);
router.get('/quizzes/:quizId/attempts', authenticate, quizAttemptController.getUserQuizAttempts);
router.get('/attempts/:attemptId', authenticate, quizAttemptController.getQuizAttempt);

// Quiz grading routes (instructor only)
router.put('/attempts/:attemptId/questions/:questionId/grade', authenticate, quizAttemptController.gradeQuestion);
router.get('/quizzes/:quizId/all-attempts', authenticate, quizAttemptController.getAllQuizAttempts);
router.get('/quizzes/:quizId/analytics', authenticate, quizAttemptController.getQuizAnalytics);

// Certificate routes
router.post('/attempts/:attemptId/generate-certificate', authenticate, certificateController.generateCertificate);
router.get('/certificates/:certificateId', authenticate, certificateController.getCertificate);
router.get('/user/certificates', authenticate, certificateController.getUserCertificates);
router.get('/courses/:courseId/certificates', authenticate, certificateController.getCourseCertificates);
router.get('/certificates/:certificateId/verify', certificateController.verifyCertificate);
router.put('/certificates/:certificateId/revoke', authenticate, certificateController.revokeCertificate);
router.get('/certificates/:certificateId/download', authenticate, certificateController.downloadCertificate);

module.exports = router;

