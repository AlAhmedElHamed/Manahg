const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const instructorStudentManagementController = require('../controllers/instructorStudentManagement.controller');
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

const messagingRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit messaging requests
  message: 'Too many messaging requests, please try again later'
});

const groupManagementRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit group management requests
  message: 'Too many group management requests, please try again later'
});

// Validation middleware
const validateEngagementQuery = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('timeframe')
    .optional()
    .isIn(['7d', '30d', '90d', '1y'])
    .withMessage('Timeframe must be one of: 7d, 30d, 90d, 1y'),
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sortBy')
    .optional()
    .isIn(['engagementScore', 'lastActivity', 'completionRate', 'name'])
    .withMessage('Sort by must be one of: engagementScore, lastActivity, completionRate, name'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('engagementLevel')
    .optional()
    .isIn(['all', 'high', 'medium', 'low', 'at_risk'])
    .withMessage('Engagement level must be one of: all, high, medium, low, at_risk')
];

const validateMessageToStudents = [
  body('recipients')
    .isArray({ min: 1 })
    .withMessage('Recipients must be a non-empty array')
    .custom((recipients) => {
      return recipients.every(id => typeof id === 'string' && id.length === 24);
    })
    .withMessage('All recipient IDs must be valid MongoDB ObjectIds'),
  body('subject')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Message must be between 1 and 5000 characters'),
  body('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, normal, high, urgent'),
  body('scheduleFor')
    .optional()
    .isISO8601()
    .withMessage('Schedule for must be a valid ISO 8601 date'),
  body('attachments')
    .optional()
    .isArray()
    .withMessage('Attachments must be an array')
];

const validateCommunicationHistoryQuery = [
  query('studentId')
    .optional()
    .isMongoId()
    .withMessage('Student ID must be a valid MongoDB ObjectId'),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('messageType')
    .optional()
    .isIn(['all', 'feedback', 'announcement', 'reminder', 'personal'])
    .withMessage('Message type must be one of: all, feedback, announcement, reminder, personal'),
  query('dateFrom')
    .optional()
    .isISO8601()
    .withMessage('Date from must be a valid ISO 8601 date'),
  query('dateTo')
    .optional()
    .isISO8601()
    .withMessage('Date to must be a valid ISO 8601 date')
];

const validateCreateStudentGroup = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Group name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('courseId')
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  body('members')
    .optional()
    .isArray()
    .withMessage('Members must be an array')
    .custom((members) => {
      return members.every(id => typeof id === 'string' && id.length === 24);
    })
    .withMessage('All member IDs must be valid MongoDB ObjectIds'),
  body('groupType')
    .optional()
    .isIn(['study', 'project', 'discussion', 'peer_review'])
    .withMessage('Group type must be one of: study, project, discussion, peer_review'),
  body('maxMembers')
    .optional()
    .isInt({ min: 2, max: 50 })
    .withMessage('Max members must be between 2 and 50'),
  body('isPrivate')
    .optional()
    .isBoolean()
    .withMessage('Is private must be a boolean'),
  body('autoAssign')
    .optional()
    .isBoolean()
    .withMessage('Auto assign must be a boolean')
];

const validateStudentGroupsQuery = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('groupType')
    .optional()
    .isIn(['all', 'study', 'project', 'discussion', 'peer_review'])
    .withMessage('Group type must be one of: all, study, project, discussion, peer_review'),
  query('status')
    .optional()
    .isIn(['all', 'active', 'inactive', 'archived'])
    .withMessage('Status must be one of: all, active, inactive, archived'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must not exceed 100 characters')
];

const validateManageStudentGroup = [
  param('groupId')
    .isMongoId()
    .withMessage('Group ID must be a valid MongoDB ObjectId'),
  body('action')
    .isIn(['add_members', 'remove_members', 'update_settings', 'update_info', 'archive'])
    .withMessage('Action must be one of: add_members, remove_members, update_settings, update_info, archive'),
  body('members')
    .optional()
    .isArray()
    .withMessage('Members must be an array')
    .custom((members) => {
      return members.every(id => typeof id === 'string' && id.length === 24);
    })
    .withMessage('All member IDs must be valid MongoDB ObjectIds'),
  body('settings')
    .optional()
    .isObject()
    .withMessage('Settings must be an object'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters')
];

const validateMentoringQuery = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['all', 'pending', 'active', 'completed', 'cancelled'])
    .withMessage('Status must be one of: all, pending, active, completed, cancelled'),
  query('priority')
    .optional()
    .isIn(['all', 'low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: all, low, medium, high, urgent')
];

const validateCreateMentoringAssignment = [
  body('studentId')
    .isMongoId()
    .withMessage('Student ID must be a valid MongoDB ObjectId'),
  body('courseId')
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  body('mentorId')
    .optional()
    .isMongoId()
    .withMessage('Mentor ID must be a valid MongoDB ObjectId'),
  body('goals')
    .isArray({ min: 1 })
    .withMessage('Goals must be a non-empty array')
    .custom((goals) => {
      return goals.every(goal => typeof goal === 'string' && goal.trim().length > 0);
    })
    .withMessage('All goals must be non-empty strings'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Duration must be between 1 and 365 days'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters')
];

/**
 * @route GET /api/instructor/students/engagement
 * @desc Get student engagement tracking
 * @access Private (Instructor only)
 */
router.get('/engagement',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateEngagementQuery,
  auditLog('VIEW_STUDENT_ENGAGEMENT'),
  instructorStudentManagementController.getStudentEngagement
);

/**
 * @route POST /api/instructor/students/communication/message
 * @desc Send message to students
 * @access Private (Instructor only)
 */
router.post('/communication/message',
  messagingRateLimit,
  auth,
  roleCheck(['instructor']),
  validateMessageToStudents,
  auditLog('SEND_STUDENT_MESSAGE'),
  instructorStudentManagementController.sendMessageToStudents
);

/**
 * @route GET /api/instructor/students/communication/history
 * @desc Get communication history with students
 * @access Private (Instructor only)
 */
router.get('/communication/history',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCommunicationHistoryQuery,
  auditLog('VIEW_COMMUNICATION_HISTORY'),
  instructorStudentManagementController.getCommunicationHistory
);

/**
 * @route POST /api/instructor/students/groups
 * @desc Create student group
 * @access Private (Instructor only)
 */
router.post('/groups',
  groupManagementRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCreateStudentGroup,
  auditLog('CREATE_STUDENT_GROUP'),
  instructorStudentManagementController.createStudentGroup
);

/**
 * @route GET /api/instructor/students/groups
 * @desc Get student groups
 * @access Private (Instructor only)
 */
router.get('/groups',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateStudentGroupsQuery,
  auditLog('VIEW_STUDENT_GROUPS'),
  instructorStudentManagementController.getStudentGroups
);

/**
 * @route PUT /api/instructor/students/groups/:groupId
 * @desc Manage student group
 * @access Private (Instructor only)
 */
router.put('/groups/:groupId',
  groupManagementRateLimit,
  auth,
  roleCheck(['instructor']),
  validateManageStudentGroup,
  auditLog('MANAGE_STUDENT_GROUP'),
  instructorStudentManagementController.manageStudentGroup
);

/**
 * @route GET /api/instructor/students/mentoring
 * @desc Get mentoring tools and assignments
 * @access Private (Instructor only)
 */
router.get('/mentoring',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateMentoringQuery,
  auditLog('VIEW_MENTORING_TOOLS'),
  instructorStudentManagementController.getMentoringTools
);

/**
 * @route POST /api/instructor/students/mentoring/assign
 * @desc Create mentoring assignment
 * @access Private (Instructor only)
 */
router.post('/mentoring/assign',
  messagingRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCreateMentoringAssignment,
  auditLog('CREATE_MENTORING_ASSIGNMENT'),
  instructorStudentManagementController.createMentoringAssignment
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Instructor Student Management Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in instructor student management',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;