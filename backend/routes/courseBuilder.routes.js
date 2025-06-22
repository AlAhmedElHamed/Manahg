const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const courseBuilderController = require('../controllers/courseBuilder.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize');
const { cacheMiddleware } = require('../middleware/caching');
const rateLimit = require('../middleware/rateLimit');

// Rate limiting for course builder operations
const courseBuilderRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many course builder requests, please try again later'
});

// Validation middleware
const validateCourseId = [
  param('courseId')
    .isMongoId()
    .withMessage('Invalid course ID format')
];

const validateModuleId = [
  param('moduleId')
    .isMongoId()
    .withMessage('Invalid module ID format')
];

const validateCourseCreation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Course title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('category')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters'),
  body('level')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Level must be beginner, intermediate, or advanced'),
  body('language')
    .optional()
    .isLength({ min: 2, max: 10 })
    .withMessage('Language code must be between 2 and 10 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('settings')
    .optional()
    .isObject()
    .withMessage('Settings must be an object')
];

const validateCourseUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Course title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters'),
  body('level')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Level must be beginner, intermediate, or advanced'),
  body('language')
    .optional()
    .isLength({ min: 2, max: 10 })
    .withMessage('Language code must be between 2 and 10 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('settings')
    .optional()
    .isObject()
    .withMessage('Settings must be an object')
];

const validateModuleCreation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Module title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Module description cannot exceed 1000 characters'),
  body('position')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Position must be a positive integer')
];

const validateModuleUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Module title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Module description cannot exceed 1000 characters'),
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished must be a boolean')
];

const validateModuleReorder = [
  body('moduleOrder')
    .isArray({ min: 1 })
    .withMessage('Module order must be a non-empty array'),
  body('moduleOrder.*')
    .isMongoId()
    .withMessage('Each module ID must be a valid MongoDB ObjectId')
];

const validateCourseDuplication = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Course title must be between 3 and 200 characters')
];

// Course Builder Routes

/**
 * @route GET /api/instructor/courses/builder/:courseId
 * @desc Get course builder data for editing
 * @access Private (Instructor, Admin)
 */
router.get(
  '/:courseId',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  cacheMiddleware(300), // 5 minutes cache
  courseBuilderController.getCourseBuilder
);

/**
 * @route POST /api/instructor/courses/builder
 * @desc Create a new course in builder mode
 * @access Private (Instructor, Admin)
 */
router.post(
  '/',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseCreation,
  courseBuilderController.createCourse
);

/**
 * @route PUT /api/instructor/courses/builder/:courseId
 * @desc Update course basic information
 * @access Private (Instructor, Admin)
 */
router.put(
  '/:courseId',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  validateCourseUpdate,
  courseBuilderController.updateCourse
);

/**
 * @route POST /api/instructor/courses/builder/:courseId/modules
 * @desc Add a new module to the course
 * @access Private (Instructor, Admin)
 */
router.post(
  '/:courseId/modules',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  validateModuleCreation,
  courseBuilderController.addModule
);

/**
 * @route PUT /api/instructor/courses/builder/:courseId/modules/:moduleId
 * @desc Update a module
 * @access Private (Instructor, Admin)
 */
router.put(
  '/:courseId/modules/:moduleId',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  validateModuleId,
  validateModuleUpdate,
  courseBuilderController.updateModule
);

/**
 * @route DELETE /api/instructor/courses/builder/:courseId/modules/:moduleId
 * @desc Delete a module
 * @access Private (Instructor, Admin)
 */
router.delete(
  '/:courseId/modules/:moduleId',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  validateModuleId,
  courseBuilderController.deleteModule
);

/**
 * @route PUT /api/instructor/courses/builder/:courseId/modules/reorder
 * @desc Reorder modules in a course
 * @access Private (Instructor, Admin)
 */
router.put(
  '/:courseId/modules/reorder',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  validateModuleReorder,
  courseBuilderController.reorderModules
);

/**
 * @route POST /api/instructor/courses/builder/:courseId/duplicate
 * @desc Duplicate a course
 * @access Private (Instructor, Admin)
 */
router.post(
  '/:courseId/duplicate',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  validateCourseDuplication,
  courseBuilderController.duplicateCourse
);

/**
 * @route GET /api/instructor/courses/builder/:courseId/preview
 * @desc Get course preview data
 * @access Private (Instructor, Admin)
 */
router.get(
  '/:courseId/preview',
  courseBuilderRateLimit,
  authenticate,
  authorize(['instructor', 'admin']),
  validateCourseId,
  cacheMiddleware(180), // 3 minutes cache
  courseBuilderController.getCoursePreview
);

module.exports = router;