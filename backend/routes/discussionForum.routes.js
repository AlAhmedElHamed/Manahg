const express = require('express');
const router = express.Router();
const discussionForumController = require('../controllers/discussionForum.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const rateLimit = require('express-rate-limit');
const { body, param, query } = require('express-validator');

/**
 * Discussion Forum Routes
 * Part of Phase 2: Communication Tools - Discussion Forums
 */

// Rate limiting for discussion operations
const discussionRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many discussion requests, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const createDiscussionRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 discussion creations per hour
  message: {
    success: false,
    message: 'Too many discussion creation attempts, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const replyRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 replies per 15 minutes
  message: {
    success: false,
    message: 'Too many reply attempts, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Validation middleware
const validateDiscussionCreation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Discussion title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Discussion content must be between 10 and 5000 characters'),
  body('category')
    .optional()
    .isIn(['general', 'questions', 'announcements', 'assignments', 'technical', 'study-tips', 'resources'])
    .withMessage('Invalid discussion category'),
  body('tags')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Tags must be an array with maximum 5 items'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each tag must be between 1 and 30 characters'),
  body('isQuestion')
    .optional()
    .isBoolean()
    .withMessage('isQuestion must be a boolean'),
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean')
];

const validateDiscussionUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Discussion title must be between 5 and 200 characters'),
  body('content')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Discussion content must be between 10 and 5000 characters'),
  body('category')
    .optional()
    .isIn(['general', 'questions', 'announcements', 'assignments', 'technical', 'study-tips', 'resources'])
    .withMessage('Invalid discussion category'),
  body('tags')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Tags must be an array with maximum 5 items'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each tag must be between 1 and 30 characters'),
  body('status')
    .optional()
    .isIn(['active', 'closed', 'archived'])
    .withMessage('Invalid discussion status')
];

const validateReply = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Reply content must be between 1 and 2000 characters'),
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean')
];

const validateDiscussionId = [
  param('discussionId')
    .isMongoId()
    .withMessage('Valid discussion ID is required')
];

const validateCourseId = [
  param('courseId')
    .isMongoId()
    .withMessage('Valid course ID is required')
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
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'title', 'replyCount', 'likeCount', 'viewCount'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('category')
    .optional()
    .isIn(['general', 'questions', 'announcements', 'assignments', 'technical', 'study-tips', 'resources'])
    .withMessage('Invalid category filter'),
  query('status')
    .optional()
    .isIn(['active', 'closed', 'archived'])
    .withMessage('Invalid status filter'),
  query('pinned')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('Pinned filter must be true or false'),
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
];

// Apply rate limiting to all routes
router.use(discussionRateLimit);

// Apply authentication to all routes
router.use(authenticateToken);

// Course Discussion Routes

/**
 * @route   GET /api/courses/:courseId/discussions
 * @desc    Get all discussions for a course
 * @access  Private (Students, Instructors, Admins)
 */
router.get('/courses/:courseId/discussions',
  validateCourseId,
  validatePagination,
  discussionForumController.getCourseDiscussions
);

/**
 * @route   POST /api/courses/:courseId/discussions
 * @desc    Create a new discussion in a course
 * @access  Private (Students, Instructors, Admins)
 */
router.post('/courses/:courseId/discussions',
  createDiscussionRateLimit,
  validateCourseId,
  validateDiscussionCreation,
  discussionForumController.createDiscussion
);

// Individual Discussion Routes

/**
 * @route   GET /api/discussions/:discussionId
 * @desc    Get discussion by ID with replies
 * @access  Private (Course members)
 */
router.get('/discussions/:discussionId',
  validateDiscussionId,
  validatePagination,
  discussionForumController.getDiscussionById
);

/**
 * @route   PUT /api/discussions/:discussionId
 * @desc    Update discussion
 * @access  Private (Author, Instructors, Admins)
 */
router.put('/discussions/:discussionId',
  validateDiscussionId,
  validateDiscussionUpdate,
  discussionForumController.updateDiscussion
);

/**
 * @route   DELETE /api/discussions/:discussionId
 * @desc    Delete discussion
 * @access  Private (Author, Instructors, Admins)
 */
router.delete('/discussions/:discussionId',
  validateDiscussionId,
  discussionForumController.deleteDiscussion
);

// Discussion Interaction Routes

/**
 * @route   POST /api/discussions/:discussionId/like
 * @desc    Like/Unlike a discussion
 * @access  Private (Course members)
 */
router.post('/discussions/:discussionId/like',
  validateDiscussionId,
  discussionForumController.toggleLike
);

/**
 * @route   POST /api/discussions/:discussionId/pin
 * @desc    Pin/Unpin a discussion
 * @access  Private (Instructors, Admins)
 */
router.post('/discussions/:discussionId/pin',
  validateDiscussionId,
  authorizeRoles(['instructor', 'admin']),
  discussionForumController.togglePin
);

// Reply Routes

/**
 * @route   POST /api/discussions/:discussionId/replies
 * @desc    Add a reply to a discussion
 * @access  Private (Course members)
 */
router.post('/discussions/:discussionId/replies',
  replyRateLimit,
  validateDiscussionId,
  validateReply,
  discussionForumController.addReply
);

// Error handling middleware for validation errors
router.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }))
    });
  }
  next(error);
});

module.exports = router;