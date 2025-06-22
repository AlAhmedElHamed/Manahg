const express = require('express');
const router = express.Router();
const rubricsController = require('../controllers/rubrics.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { rateLimiter } = require('../middleware/rateLimiter.middleware');
const { body, param, query } = require('express-validator');

/**
 * Rubrics Management Routes
 * Part of Phase 2: Assessment Systems
 * 
 * All routes require authentication and instructor/admin authorization
 */

// Apply authentication to all routes
router.use(authenticate);

// Apply rate limiting
router.use(rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many rubric requests, please try again later'
}));

// Validation middleware
const validateRubricCreation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('criteria')
    .isArray({ min: 1 })
    .withMessage('At least one criterion is required'),
  body('criteria.*.name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Criterion name is required and must not exceed 100 characters'),
  body('criteria.*.description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Criterion description must not exceed 500 characters'),
  body('criteria.*.maxPoints')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Criterion max points must be between 1 and 1000'),
  body('criteria.*.levels')
    .optional()
    .isArray()
    .withMessage('Criterion levels must be an array'),
  body('courseId')
    .optional()
    .isMongoId()
    .withMessage('Invalid course ID'),
  body('isTemplate')
    .optional()
    .isBoolean()
    .withMessage('isTemplate must be a boolean')
];

const validateRubricUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('criteria')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one criterion is required'),
  body('criteria.*.name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Criterion name is required and must not exceed 100 characters'),
  body('criteria.*.maxPoints')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Criterion max points must be between 1 and 1000')
];

const validateRubricId = [
  param('rubricId')
    .isMongoId()
    .withMessage('Valid rubric ID is required')
];

const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must not exceed 100 characters')
];

const validateCourseId = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Invalid course ID')
];

/**
 * @route GET /api/instructor/assignments/rubrics
 * @desc Get all rubrics for instructor
 * @access Private (Instructor, Admin)
 */
router.get('/',
  authorize(['instructor', 'admin']),
  validatePagination,
  validateCourseId,
  rubricsController.getRubrics
);

/**
 * @route GET /api/instructor/assignments/rubrics/templates
 * @desc Get rubric templates
 * @access Private (Instructor, Admin)
 */
router.get('/templates',
  authorize(['instructor', 'admin']),
  validatePagination,
  rubricsController.getRubricTemplates
);

/**
 * @route GET /api/instructor/assignments/rubrics/:rubricId
 * @desc Get rubric by ID
 * @access Private (Instructor, Admin)
 */
router.get('/:rubricId',
  authorize(['instructor', 'admin']),
  validateRubricId,
  rubricsController.getRubricById
);

/**
 * @route POST /api/instructor/assignments/rubrics
 * @desc Create a new rubric
 * @access Private (Instructor, Admin)
 */
router.post('/',
  authorize(['instructor', 'admin']),
  validateRubricCreation,
  rubricsController.createRubric
);

/**
 * @route POST /api/instructor/assignments/rubrics/:rubricId/duplicate
 * @desc Duplicate a rubric
 * @access Private (Instructor, Admin)
 */
router.post('/:rubricId/duplicate',
  authorize(['instructor', 'admin']),
  validateRubricId,
  [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters'),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Invalid course ID')
  ],
  rubricsController.duplicateRubric
);

/**
 * @route PUT /api/instructor/assignments/rubrics/:rubricId
 * @desc Update a rubric
 * @access Private (Instructor, Admin)
 */
router.put('/:rubricId',
  authorize(['instructor', 'admin']),
  validateRubricId,
  validateRubricUpdate,
  rubricsController.updateRubric
);

/**
 * @route DELETE /api/instructor/assignments/rubrics/:rubricId
 * @desc Delete a rubric
 * @access Private (Instructor, Admin)
 */
router.delete('/:rubricId',
  authorize(['instructor', 'admin']),
  validateRubricId,
  rubricsController.deleteRubric
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Rubrics routes error:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in rubrics operations'
  });
});

module.exports = router;