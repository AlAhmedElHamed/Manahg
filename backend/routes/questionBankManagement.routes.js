const express = require('express');
const router = express.Router();
const questionBankManagementController = require('../controllers/questionBankManagement.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');

// Rate limiting
const questionBankRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: {
    success: false,
    message: 'Too many question bank requests, please try again later'
  }
});

const bulkImportRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // limit bulk imports to 5 per hour
  message: {
    success: false,
    message: 'Bulk import rate limit exceeded, please try again later'
  }
});

// Multer configuration for question media
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/questions/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 3 // Maximum 3 files per question
  },
  fileFilter: function (req, file, cb) {
    // Allow images, audio, and video files
    const allowedTypes = /jpeg|jpg|png|gif|mp3|mp4|wav|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, audio, video, and PDF files are allowed.'));
    }
  }
});

// Validation schemas
const questionBankValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Name must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('courseId')
    .isMongoId()
    .withMessage('Valid course ID is required'),
  body('category')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Category must be between 1 and 100 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('settings')
    .optional()
    .isObject()
    .withMessage('Settings must be an object'),
  body('settings.allowRandomOrder')
    .optional()
    .isBoolean()
    .withMessage('allowRandomOrder must be a boolean'),
  body('settings.showCorrectAnswers')
    .optional()
    .isBoolean()
    .withMessage('showCorrectAnswers must be a boolean'),
  body('settings.timeLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('timeLimit must be a positive integer')
];

const questionValidation = [
  body('type')
    .isIn(['multiple-choice', 'true-false', 'short-answer', 'essay', 'fill-in-the-blank', 'matching'])
    .withMessage('Question type must be valid'),
  body('question')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Question must be between 1 and 2000 characters'),
  body('options')
    .optional()
    .isArray()
    .withMessage('Options must be an array'),
  body('options.*.text')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Each option text must be between 1 and 500 characters'),
  body('options.*.isCorrect')
    .optional()
    .isBoolean()
    .withMessage('Option isCorrect must be a boolean'),
  body('correctAnswer')
    .exists()
    .withMessage('Correct answer is required'),
  body('explanation')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Explanation must not exceed 1000 characters'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard'),
  body('points')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Points must be between 1 and 100'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('timeLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Time limit must be a positive integer'),
  body('hints')
    .optional()
    .isArray()
    .withMessage('Hints must be an array'),
  body('hints.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Each hint must be between 1 and 500 characters')
];

const bulkImportValidation = [
  body('questions')
    .isArray({ min: 1, max: 100 })
    .withMessage('Questions must be an array with 1-100 items'),
  body('questions.*.type')
    .isIn(['multiple-choice', 'true-false', 'short-answer', 'essay', 'fill-in-the-blank', 'matching'])
    .withMessage('Each question type must be valid'),
  body('questions.*.question')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Each question must be between 1 and 2000 characters'),
  body('questions.*.difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Each question difficulty must be easy, medium, or hard'),
  body('questions.*.points')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Each question points must be between 1 and 100')
];

const bankIdValidation = [
  param('bankId')
    .isMongoId()
    .withMessage('Valid question bank ID is required')
];

const questionIdValidation = [
  param('questionId')
    .isMongoId()
    .withMessage('Valid question ID is required')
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
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be valid'),
  query('category')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Category must be between 1 and 100 characters'),
  query('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard'),
  query('type')
    .optional()
    .isIn(['multiple-choice', 'true-false', 'short-answer', 'essay', 'fill-in-the-blank', 'matching'])
    .withMessage('Type must be a valid question type'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search term must not exceed 200 characters'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'name', 'difficulty', 'points', 'type'])
    .withMessage('Sort by must be a valid field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('tags')
    .optional()
    .custom((value) => {
      if (typeof value === 'string') return true;
      if (Array.isArray(value)) return true;
      throw new Error('Tags must be a string or array');
    })
];

// Routes

/**
 * @route GET /api/instructor/question-bank
 * @desc Get all question banks for instructor
 * @access Private (Instructor/Admin)
 */
router.get(
  '/',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  queryValidation,
  questionBankManagementController.getQuestionBanks
);

/**
 * @route GET /api/instructor/question-bank/:bankId
 * @desc Get question bank by ID
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:bankId',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bankIdValidation,
  questionBankManagementController.getQuestionBankById
);

/**
 * @route POST /api/instructor/question-bank
 * @desc Create a new question bank
 * @access Private (Instructor/Admin)
 */
router.post(
  '/',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  questionBankValidation,
  questionBankManagementController.createQuestionBank
);

/**
 * @route PUT /api/instructor/question-bank/:bankId
 * @desc Update a question bank
 * @access Private (Instructor/Admin)
 */
router.put(
  '/:bankId',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bankIdValidation,
  questionBankValidation,
  questionBankManagementController.updateQuestionBank
);

/**
 * @route DELETE /api/instructor/question-bank/:bankId
 * @desc Delete a question bank
 * @access Private (Instructor/Admin)
 */
router.delete(
  '/:bankId',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bankIdValidation,
  questionBankManagementController.deleteQuestionBank
);

/**
 * @route GET /api/instructor/question-bank/:bankId/questions
 * @desc Get questions in a question bank
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:bankId/questions',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bankIdValidation,
  queryValidation,
  questionBankManagementController.getQuestions
);

/**
 * @route POST /api/instructor/question-bank/:bankId/questions
 * @desc Create a new question in a question bank
 * @access Private (Instructor/Admin)
 */
router.post(
  '/:bankId/questions',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  upload.array('media', 3),
  bankIdValidation,
  questionValidation,
  questionBankManagementController.createQuestion
);

/**
 * @route PUT /api/instructor/question-bank/:bankId/questions/:questionId
 * @desc Update a question
 * @access Private (Instructor/Admin)
 */
router.put(
  '/:bankId/questions/:questionId',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  upload.array('media', 3),
  bankIdValidation,
  questionIdValidation,
  questionValidation,
  questionBankManagementController.updateQuestion
);

/**
 * @route DELETE /api/instructor/question-bank/:bankId/questions/:questionId
 * @desc Delete a question
 * @access Private (Instructor/Admin)
 */
router.delete(
  '/:bankId/questions/:questionId',
  questionBankRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bankIdValidation,
  questionIdValidation,
  questionBankManagementController.deleteQuestion
);

/**
 * @route POST /api/instructor/question-bank/:bankId/questions/bulk-import
 * @desc Bulk import questions
 * @access Private (Instructor/Admin)
 */
router.post(
  '/:bankId/questions/bulk-import',
  bulkImportRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bankIdValidation,
  bulkImportValidation,
  questionBankManagementController.bulkImportQuestions
);

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB per file.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 3 files allowed per question.'
      });
    }
  }
  
  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
});

module.exports = router;