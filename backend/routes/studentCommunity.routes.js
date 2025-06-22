const express = require('express');
const router = express.Router();
const studentCommunityController = require('../controllers/studentCommunity.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const auditLog = require('../middleware/auditLog');
const rateLimit = require('express-rate-limit');

// Rate limiting configurations
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const createLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 create requests per hour
  message: 'Too many creation requests, please try again later.'
});

const joinLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 join requests per 15 minutes
  message: 'Too many join requests, please try again later.'
});

const postLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 post requests per 15 minutes
  message: 'Too many post requests, please try again later.'
});

// Apply authentication and role middleware to all routes
router.use(auth);
router.use(roleAuth(['student']));
router.use(auditLog);

// ==================== STUDY GROUPS ROUTES ====================

/**
 * @route   GET /api/student/community/study-groups
 * @desc    Get available study groups for student
 * @access  Private (Student)
 */
router.get('/study-groups', 
  generalLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('status')
      .optional()
      .isIn(['all', 'joined', 'available', 'created'])
      .withMessage('Status must be one of: all, joined, available, created'),
    query('privacy')
      .optional()
      .isIn(['all', 'public', 'course', 'private'])
      .withMessage('Privacy must be one of: all, public, course, private'),
    query('search')
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage('Search query must be between 1 and 100 characters'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('sortBy')
      .optional()
      .isIn(['createdAt', 'name', 'memberCount', 'lastActivity'])
      .withMessage('Sort by must be one of: createdAt, name, memberCount, lastActivity'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be asc or desc')
  ],
  studentCommunityController.getStudyGroups
);

/**
 * @route   POST /api/student/community/study-groups
 * @desc    Create a new study group
 * @access  Private (Student)
 */
router.post('/study-groups',
  createLimit,
  [
    body('name')
      .notEmpty()
      .isLength({ min: 3, max: 100 })
      .withMessage('Study group name must be between 3 and 100 characters')
      .trim(),
    body('description')
      .notEmpty()
      .isLength({ min: 10, max: 500 })
      .withMessage('Description must be between 10 and 500 characters')
      .trim(),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('privacy')
      .optional()
      .isIn(['public', 'course', 'private'])
      .withMessage('Privacy must be one of: public, course, private'),
    body('maxMembers')
      .optional()
      .isInt({ min: 2, max: 100 })
      .withMessage('Max members must be between 2 and 100'),
    body('tags')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Tags must be an array with maximum 10 items'),
    body('tags.*')
      .optional()
      .isLength({ min: 1, max: 30 })
      .withMessage('Each tag must be between 1 and 30 characters'),
    body('rules')
      .optional()
      .isArray({ max: 20 })
      .withMessage('Rules must be an array with maximum 20 items'),
    body('rules.*')
      .optional()
      .isLength({ min: 5, max: 200 })
      .withMessage('Each rule must be between 5 and 200 characters')
  ],
  studentCommunityController.createStudyGroup
);

/**
 * @route   POST /api/student/community/study-groups/:groupId/join
 * @desc    Join a study group
 * @access  Private (Student)
 */
router.post('/study-groups/:groupId/join',
  joinLimit,
  [
    param('groupId')
      .isMongoId()
      .withMessage('Group ID must be a valid MongoDB ObjectId'),
    body('joinCode')
      .optional()
      .isLength({ min: 6, max: 10 })
      .withMessage('Join code must be between 6 and 10 characters')
      .trim()
  ],
  studentCommunityController.joinStudyGroup
);

/**
 * @route   POST /api/student/community/study-groups/:groupId/leave
 * @desc    Leave a study group
 * @access  Private (Student)
 */
router.post('/study-groups/:groupId/leave',
  generalLimit,
  [
    param('groupId')
      .isMongoId()
      .withMessage('Group ID must be a valid MongoDB ObjectId')
  ],
  studentCommunityController.leaveStudyGroup
);

// ==================== STUDY GROUP DISCUSSIONS ROUTES ====================

/**
 * @route   GET /api/student/community/study-groups/:groupId/discussions
 * @desc    Get discussions for a study group
 * @access  Private (Student)
 */
router.get('/study-groups/:groupId/discussions',
  generalLimit,
  [
    param('groupId')
      .isMongoId()
      .withMessage('Group ID must be a valid MongoDB ObjectId'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('sortBy')
      .optional()
      .isIn(['createdAt', 'updatedAt', 'likes', 'replies'])
      .withMessage('Sort by must be one of: createdAt, updatedAt, likes, replies'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be asc or desc')
  ],
  studentCommunityController.getGroupDiscussions
);

/**
 * @route   POST /api/student/community/study-groups/:groupId/discussions
 * @desc    Create a new discussion post in study group
 * @access  Private (Student)
 */
router.post('/study-groups/:groupId/discussions',
  postLimit,
  [
    param('groupId')
      .isMongoId()
      .withMessage('Group ID must be a valid MongoDB ObjectId'),
    body('title')
      .notEmpty()
      .isLength({ min: 5, max: 200 })
      .withMessage('Title must be between 5 and 200 characters')
      .trim(),
    body('content')
      .notEmpty()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Content must be between 10 and 5000 characters')
      .trim(),
    body('type')
      .optional()
      .isIn(['discussion', 'question', 'announcement', 'resource'])
      .withMessage('Type must be one of: discussion, question, announcement, resource'),
    body('tags')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Tags must be an array with maximum 10 items'),
    body('tags.*')
      .optional()
      .isLength({ min: 1, max: 30 })
      .withMessage('Each tag must be between 1 and 30 characters')
  ],
  studentCommunityController.createDiscussionPost
);

// ==================== PEER CONNECTIONS ROUTES ====================

/**
 * @route   GET /api/student/community/study-partners
 * @desc    Find potential study partners
 * @access  Private (Student)
 */
router.get('/study-partners',
  generalLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('skills')
      .optional()
      .isString()
      .isLength({ min: 1, max: 200 })
      .withMessage('Skills must be a string between 1 and 200 characters'),
    query('interests')
      .optional()
      .isString()
      .isLength({ min: 1, max: 200 })
      .withMessage('Interests must be a string between 1 and 200 characters'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50')
  ],
  studentCommunityController.getStudyPartners
);

// ==================== ERROR HANDLING ====================

// Handle validation errors
router.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  next(error);
});

// Handle other errors
router.use((error, req, res, next) => {
  console.error('Student Community Routes Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error in student community routes',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;