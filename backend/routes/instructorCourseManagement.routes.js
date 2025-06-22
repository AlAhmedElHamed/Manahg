const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const instructorCourseManagementController = require('../controllers/instructorCourseManagement.controller');
const auth = require('../middleware/auth.middleware');
const roleCheck = require('../middleware/role-check');
const rateLimit = require('../middleware/rateLimit');
const auditLog = require('../middleware/logging');

// Rate limiting configurations
const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later'
});

const courseCreationRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit course creation requests
  message: 'Too many course creation requests, please try again later'
});

const contentManagementRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // higher limit for content management
  message: 'Too many content management requests, please try again later'
});

// Validation middleware
const validateCourseCreationToolsQuery = [
  query('category')
    .optional()
    .isIn(['programming', 'design', 'business', 'language', 'marketing', 'photography'])
    .withMessage('Category must be one of: programming, design, business, language, marketing, photography'),
  query('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be one of: beginner, intermediate, advanced'),
  query('includeTemplates')
    .optional()
    .isBoolean()
    .withMessage('Include templates must be a boolean')
];

const validateCreateCourse = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 50, max: 2000 })
    .withMessage('Description must be between 50 and 2000 characters'),
  body('category')
    .isIn(['programming', 'design', 'business', 'language', 'marketing', 'photography'])
    .withMessage('Category must be one of: programming, design, business, language, marketing, photography'),
  body('subcategory')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Subcategory must be between 1 and 100 characters'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be one of: beginner, intermediate, advanced'),
  body('price')
    .optional()
    .isFloat({ min: 0, max: 10000 })
    .withMessage('Price must be between 0 and 10000'),
  body('currency')
    .optional()
    .isIn(['USD', 'EUR', 'GBP', 'CAD', 'AUD'])
    .withMessage('Currency must be one of: USD, EUR, GBP, CAD, AUD'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Tags must be an array with maximum 10 items')
    .custom((tags) => {
      return tags.every(tag => typeof tag === 'string' && tag.length <= 50);
    })
    .withMessage('Each tag must be a string with maximum 50 characters'),
  body('learningObjectives')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Learning objectives must be an array with maximum 20 items')
    .custom((objectives) => {
      return objectives.every(obj => typeof obj === 'string' && obj.length <= 200);
    })
    .withMessage('Each learning objective must be a string with maximum 200 characters'),
  body('prerequisites')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Prerequisites must be an array with maximum 10 items')
    .custom((prereqs) => {
      return prereqs.every(prereq => typeof prereq === 'string' && prereq.length <= 200);
    })
    .withMessage('Each prerequisite must be a string with maximum 200 characters'),
  body('targetAudience')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Target audience must not exceed 500 characters'),
  body('estimatedDuration')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Estimated duration must be between 1 and 1000 hours'),
  body('language')
    .optional()
    .isIn(['en', 'es', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko'])
    .withMessage('Language must be a valid language code'),
  body('thumbnail')
    .optional()
    .isURL()
    .withMessage('Thumbnail must be a valid URL'),
  body('previewVideo')
    .optional()
    .isURL()
    .withMessage('Preview video must be a valid URL'),
  body('isDraft')
    .optional()
    .isBoolean()
    .withMessage('Is draft must be a boolean')
];

const validateCourseId = [
  param('courseId')
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId')
];

const validateContentManagementQuery = [
  query('includeAnalytics')
    .optional()
    .isBoolean()
    .withMessage('Include analytics must be a boolean'),
  query('contentType')
    .optional()
    .isIn(['all', 'lesson', 'assignment', 'quiz', 'resource'])
    .withMessage('Content type must be one of: all, lesson, assignment, quiz, resource')
];

const validateUpdateCourseContent = [
  body('action')
    .isIn(['create', 'update', 'delete', 'reorder', 'duplicate', 'publish', 'unpublish'])
    .withMessage('Action must be one of: create, update, delete, reorder, duplicate, publish, unpublish'),
  body('contentType')
    .optional()
    .isIn(['lesson', 'assignment', 'quiz', 'resource'])
    .withMessage('Content type must be one of: lesson, assignment, quiz, resource'),
  body('contentId')
    .optional()
    .isMongoId()
    .withMessage('Content ID must be a valid MongoDB ObjectId'),
  body('data')
    .optional()
    .isObject()
    .withMessage('Data must be an object'),
  body('bulkActions')
    .optional()
    .isArray({ max: 50 })
    .withMessage('Bulk actions must be an array with maximum 50 items')
    .custom((actions) => {
      return actions.every(action => 
        action.type && 
        action.contentType && 
        action.contentId &&
        typeof action.type === 'string' &&
        typeof action.contentType === 'string'
      );
    })
    .withMessage('Each bulk action must have type, contentType, and contentId')
];

const validateCourseAnalyticsQuery = [
  query('timeframe')
    .optional()
    .isIn(['7d', '30d', '90d', '1y'])
    .withMessage('Timeframe must be one of: 7d, 30d, 90d, 1y'),
  query('metricType')
    .optional()
    .isIn(['overview', 'enrollment', 'engagement', 'performance', 'revenue', 'content'])
    .withMessage('Metric type must be one of: overview, enrollment, engagement, performance, revenue, content'),
  query('includeComparisons')
    .optional()
    .isBoolean()
    .withMessage('Include comparisons must be a boolean')
];

/**
 * @route GET /api/instructor/courses/creation-tools
 * @desc Get course creation tools and templates
 * @access Private (Instructor only)
 */
router.get('/creation-tools',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCourseCreationToolsQuery,
  auditLog('VIEW_COURSE_CREATION_TOOLS'),
  instructorCourseManagementController.getCourseCreationTools
);

/**
 * @route POST /api/instructor/courses
 * @desc Create new course
 * @access Private (Instructor only)
 */
router.post('/',
  courseCreationRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCreateCourse,
  auditLog('CREATE_COURSE'),
  instructorCourseManagementController.createCourse
);

/**
 * @route GET /api/instructor/courses/:courseId/content
 * @desc Get content management tools for a course
 * @access Private (Instructor only)
 */
router.get('/:courseId/content',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCourseId,
  validateContentManagementQuery,
  auditLog('VIEW_COURSE_CONTENT_MANAGEMENT'),
  instructorCourseManagementController.getContentManagement
);

/**
 * @route PUT /api/instructor/courses/:courseId/content
 * @desc Update course content
 * @access Private (Instructor only)
 */
router.put('/:courseId/content',
  contentManagementRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCourseId,
  validateUpdateCourseContent,
  auditLog('UPDATE_COURSE_CONTENT'),
  instructorCourseManagementController.updateCourseContent
);

/**
 * @route GET /api/instructor/courses/:courseId/analytics
 * @desc Get course analytics
 * @access Private (Instructor only)
 */
router.get('/:courseId/analytics',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCourseId,
  validateCourseAnalyticsQuery,
  auditLog('VIEW_COURSE_ANALYTICS'),
  instructorCourseManagementController.getCourseAnalytics
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Instructor Course Management Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in instructor course management',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;