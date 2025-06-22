const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const adminCourseManagementController = require('../controllers/adminCourseManagement.controller');
const auth = require('../middleware/auth.middleware');
const roleCheck = require('../middleware/role-check');
const rateLimit = require('../middleware/rateLimit');
const auditLog = require('../middleware/logging');

// Rate limiting configurations
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const approvalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 approval requests per windowMs
  message: 'Too many approval requests, please try again later.'
});

const bulkOperationsLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 bulk operations per windowMs
  message: 'Too many bulk operations, please try again later.'
});

// Apply middleware to all routes
router.use(auth);
router.use(roleCheck(['admin', 'super_admin']));
router.use(generalLimit);
router.use(auditLog);

// Course Approval Queue Routes

/**
 * @route GET /api/admin/courses/approval-queue
 * @desc Get courses pending approval
 * @access Private (Admin)
 */
router.get('/approval-queue',
  approvalLimit,
  [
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
      .isIn(['pending_approval', 'approved', 'rejected', 'request_changes'])
      .withMessage('Status must be one of: pending_approval, approved, rejected, request_changes'),
    query('sortBy')
      .optional()
      .isIn(['submittedAt', 'title', 'instructor', 'category', 'priority'])
      .withMessage('SortBy must be one of: submittedAt, title, instructor, category, priority'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('SortOrder must be asc or desc')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.getCourseApprovalQueue
);

/**
 * @route PUT /api/admin/courses/approval-queue/:courseId/review
 * @desc Review a course (approve, reject, or request changes)
 * @access Private (Admin)
 */
router.put('/approval-queue/:courseId/review',
  approvalLimit,
  [
    param('courseId')
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('action')
      .isIn(['approve', 'reject', 'request_changes'])
      .withMessage('Action must be one of: approve, reject, request_changes'),
    body('feedback')
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage('Feedback must not exceed 1000 characters'),
    body('changes')
      .optional()
      .isArray()
      .withMessage('Changes must be an array'),
    body('changes.*')
      .optional()
      .isString()
      .isLength({ min: 1, max: 200 })
      .withMessage('Each change request must be between 1 and 200 characters')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.reviewCourse
);

// Bulk Operations Routes

/**
 * @route POST /api/admin/courses/bulk-operations
 * @desc Perform bulk operations on courses
 * @access Private (Admin)
 */
router.post('/bulk-operations',
  bulkOperationsLimit,
  [
    body('action')
      .isIn(['approve', 'reject', 'publish', 'unpublish', 'delete', 'archive', 'feature', 'unfeature'])
      .withMessage('Action must be one of: approve, reject, publish, unpublish, delete, archive, feature, unfeature'),
    body('courseIds')
      .isArray({ min: 1, max: 50 })
      .withMessage('CourseIds must be an array with 1-50 items'),
    body('courseIds.*')
      .isMongoId()
      .withMessage('Each course ID must be a valid MongoDB ObjectId'),
    body('data')
      .optional()
      .isObject()
      .withMessage('Data must be an object'),
    body('data.reason')
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage('Reason must not exceed 500 characters'),
    body('data.feedback')
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage('Feedback must not exceed 1000 characters')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.bulkCourseOperations
);

// Category Management Routes

/**
 * @route GET /api/admin/courses/categories/tree
 * @desc Get hierarchical category tree
 * @access Private (Admin)
 */
router.get('/categories/tree',
  [
    query('includeStats')
      .optional()
      .isBoolean()
      .withMessage('IncludeStats must be a boolean')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.getCategoryTree
);

/**
 * @route POST /api/admin/courses/categories
 * @desc Create a new course category
 * @access Private (Admin)
 */
router.post('/categories',
  [
    body('name')
      .isString()
      .isLength({ min: 2, max: 50 })
      .withMessage('Category name must be between 2 and 50 characters'),
    body('description')
      .optional()
      .isString()
      .isLength({ max: 200 })
      .withMessage('Description must not exceed 200 characters'),
    body('parentId')
      .optional()
      .isMongoId()
      .withMessage('Parent ID must be a valid MongoDB ObjectId'),
    body('order')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Order must be a non-negative integer'),
    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('IsActive must be a boolean')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.createCategory
);

/**
 * @route PUT /api/admin/courses/categories/:categoryId
 * @desc Update a course category
 * @access Private (Admin)
 */
router.put('/categories/:categoryId',
  [
    param('categoryId')
      .isMongoId()
      .withMessage('Category ID must be a valid MongoDB ObjectId'),
    body('name')
      .optional()
      .isString()
      .isLength({ min: 2, max: 50 })
      .withMessage('Category name must be between 2 and 50 characters'),
    body('description')
      .optional()
      .isString()
      .isLength({ max: 200 })
      .withMessage('Description must not exceed 200 characters'),
    body('parentId')
      .optional()
      .isMongoId()
      .withMessage('Parent ID must be a valid MongoDB ObjectId'),
    body('order')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Order must be a non-negative integer'),
    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('IsActive must be a boolean')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for update category functionality
      res.status(200).json({
        success: true,
        message: 'Update category endpoint - to be implemented',
        data: {
          categoryId: req.params.categoryId,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update category'
      });
    }
  }
);

/**
 * @route DELETE /api/admin/courses/categories/:categoryId
 * @desc Delete a course category
 * @access Private (Admin)
 */
router.delete('/categories/:categoryId',
  [
    param('categoryId')
      .isMongoId()
      .withMessage('Category ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for delete category functionality
      res.status(200).json({
        success: true,
        message: 'Delete category endpoint - to be implemented',
        data: {
          categoryId: req.params.categoryId,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete category'
      });
    }
  }
);

// Content Moderation Routes

/**
 * @route GET /api/admin/courses/content-moderation
 * @desc Get content moderation queue
 * @access Private (Admin)
 */
router.get('/content-moderation',
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('type')
      .optional()
      .isIn(['all', 'flagged', 'reported', 'auto_detected'])
      .withMessage('Type must be one of: all, flagged, reported, auto_detected'),
    query('severity')
      .optional()
      .isIn(['all', 'low', 'medium', 'high', 'critical'])
      .withMessage('Severity must be one of: all, low, medium, high, critical'),
    query('status')
      .optional()
      .isIn(['pending', 'reviewed', 'resolved'])
      .withMessage('Status must be one of: pending, reviewed, resolved')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.getContentModerationQueue
);

/**
 * @route PUT /api/admin/courses/:courseId/moderate
 * @desc Moderate course content
 * @access Private (Admin)
 */
router.put('/:courseId/moderate',
  [
    param('courseId')
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('action')
      .isIn(['approve', 'flag', 'remove', 'request_edit', 'ban'])
      .withMessage('Action must be one of: approve, flag, remove, request_edit, ban'),
    body('reason')
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage('Reason must not exceed 500 characters'),
    body('severity')
      .optional()
      .isIn(['low', 'medium', 'high', 'critical'])
      .withMessage('Severity must be one of: low, medium, high, critical'),
    body('notes')
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage('Notes must not exceed 1000 characters')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  adminCourseManagementController.moderateCourse
);

// Course Analytics and Reports Routes

/**
 * @route GET /api/admin/courses/analytics
 * @desc Get course analytics and statistics
 * @access Private (Admin)
 */
router.get('/analytics',
  [
    query('timeRange')
      .optional()
      .isIn(['7d', '30d', '90d', '1y', 'all'])
      .withMessage('TimeRange must be one of: 7d, 30d, 90d, 1y, all'),
    query('groupBy')
      .optional()
      .isIn(['day', 'week', 'month'])
      .withMessage('GroupBy must be one of: day, week, month'),
    query('category')
      .optional()
      .isMongoId()
      .withMessage('Category must be a valid MongoDB ObjectId'),
    query('instructor')
      .optional()
      .isMongoId()
      .withMessage('Instructor must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for course analytics
      res.status(200).json({
        success: true,
        message: 'Course analytics endpoint - to be implemented',
        data: {
          analytics: {},
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course analytics'
      });
    }
  }
);

/**
 * @route GET /api/admin/courses/export
 * @desc Export course data
 * @access Private (Admin)
 */
router.get('/export',
  [
    query('format')
      .optional()
      .isIn(['csv', 'excel', 'json'])
      .withMessage('Format must be one of: csv, excel, json'),
    query('status')
      .optional()
      .isIn(['all', 'published', 'draft', 'pending_approval', 'rejected'])
      .withMessage('Status must be one of: all, published, draft, pending_approval, rejected'),
    query('category')
      .optional()
      .isMongoId()
      .withMessage('Category must be a valid MongoDB ObjectId'),
    query('instructor')
      .optional()
      .isMongoId()
      .withMessage('Instructor must be a valid MongoDB ObjectId'),
    query('dateFrom')
      .optional()
      .isISO8601()
      .withMessage('DateFrom must be a valid ISO 8601 date'),
    query('dateTo')
      .optional()
      .isISO8601()
      .withMessage('DateTo must be a valid ISO 8601 date')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for course export functionality
      res.status(200).json({
        success: true,
        message: 'Course export endpoint - to be implemented',
        data: {
          format: req.query.format || 'csv',
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to export course data'
      });
    }
  }
);

// Course Quality Management Routes

/**
 * @route GET /api/admin/courses/quality-metrics
 * @desc Get course quality metrics and scores
 * @access Private (Admin)
 */
router.get('/quality-metrics',
  [
    query('threshold')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Threshold must be between 0 and 100'),
    query('sortBy')
      .optional()
      .isIn(['score', 'enrollments', 'rating', 'completion_rate'])
      .withMessage('SortBy must be one of: score, enrollments, rating, completion_rate'),
    query('category')
      .optional()
      .isMongoId()
      .withMessage('Category must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for quality metrics
      res.status(200).json({
        success: true,
        message: 'Course quality metrics endpoint - to be implemented',
        data: {
          metrics: {},
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve quality metrics'
      });
    }
  }
);

/**
 * @route POST /api/admin/courses/:courseId/quality-review
 * @desc Initiate quality review for a course
 * @access Private (Admin)
 */
router.post('/:courseId/quality-review',
  [
    param('courseId')
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('reviewType')
      .isIn(['manual', 'automated', 'comprehensive'])
      .withMessage('ReviewType must be one of: manual, automated, comprehensive'),
    body('criteria')
      .optional()
      .isArray()
      .withMessage('Criteria must be an array'),
    body('criteria.*')
      .optional()
      .isString()
      .withMessage('Each criterion must be a string'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Priority must be one of: low, medium, high, urgent')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for quality review initiation
      res.status(200).json({
        success: true,
        message: 'Quality review initiation endpoint - to be implemented',
        data: {
          courseId: req.params.courseId,
          reviewType: req.body.reviewType,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to initiate quality review'
      });
    }
  }
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Admin Course Management Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in admin course management routes',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;