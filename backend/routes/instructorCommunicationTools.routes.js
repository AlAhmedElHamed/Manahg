const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const instructorCommunicationToolsController = require('../controllers/instructorCommunicationTools.controller');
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
  max: 30, // limit messaging requests
  message: 'Too many messaging requests, please try again later'
});

const announcementRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit announcement creation
  message: 'Too many announcement requests, please try again later'
});

const feedbackRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit feedback responses
  message: 'Too many feedback requests, please try again later'
});

// Validation middleware
const validateMessagingCenterQuery = [
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('conversationType')
    .optional()
    .isIn(['all', 'student_inquiry', 'assignment_question', 'technical_support', 'general'])
    .withMessage('Conversation type must be one of: all, student_inquiry, assignment_question, technical_support, general'),
  query('status')
    .optional()
    .isIn(['all', 'active', 'resolved', 'pending', 'archived'])
    .withMessage('Status must be one of: all, active, resolved, pending, archived'),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search term must not exceed 200 characters'),
  query('sortBy')
    .optional()
    .isIn(['lastMessage', 'createdAt', 'priority', 'studentName'])
    .withMessage('Sort by must be one of: lastMessage, createdAt, priority, studentName'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

const validateSendMessage = [
  body('recipients')
    .isArray({ min: 1, max: 100 })
    .withMessage('Recipients must be a non-empty array with maximum 100 items')
    .custom((recipients) => {
      return recipients.every(id => typeof id === 'string' && id.length === 24);
    })
    .withMessage('All recipient IDs must be valid MongoDB ObjectIds'),
  body('subject')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Content must be between 1 and 10000 characters'),
  body('messageType')
    .optional()
    .isIn(['personal', 'announcement', 'reminder', 'feedback', 'grade_notification'])
    .withMessage('Message type must be one of: personal, announcement, reminder, feedback, grade_notification'),
  body('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, normal, high, urgent'),
  body('attachments')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Attachments must be an array with maximum 10 items'),
  body('scheduleFor')
    .optional()
    .isISO8601()
    .withMessage('Schedule for must be a valid ISO 8601 date'),
  body('templateId')
    .optional()
    .isMongoId()
    .withMessage('Template ID must be a valid MongoDB ObjectId'),
  body('isPrivate')
    .optional()
    .isBoolean()
    .withMessage('Is private must be a boolean')
];

const validateAnnouncementManagementQuery = [
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('status')
    .optional()
    .isIn(['all', 'draft', 'scheduled', 'published', 'expired', 'archived'])
    .withMessage('Status must be one of: all, draft, scheduled, published, expired, archived'),
  query('priority')
    .optional()
    .isIn(['all', 'low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be one of: all, low, normal, high, urgent'),
  query('dateFrom')
    .optional()
    .isISO8601()
    .withMessage('Date from must be a valid ISO 8601 date'),
  query('dateTo')
    .optional()
    .isISO8601()
    .withMessage('Date to must be a valid ISO 8601 date'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search term must not exceed 200 characters')
];

const validateCreateAnnouncement = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage('Content must be between 10 and 10000 characters'),
  body('courseIds')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Course IDs must be an array with maximum 20 items')
    .custom((courseIds) => {
      return courseIds.every(id => typeof id === 'string' && id.length === 24);
    })
    .withMessage('All course IDs must be valid MongoDB ObjectIds'),
  body('targetAudience')
    .optional()
    .isIn(['all', 'enrolled_students', 'active_students', 'struggling_students', 'top_performers'])
    .withMessage('Target audience must be one of: all, enrolled_students, active_students, struggling_students, top_performers'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, normal, high, urgent'),
  body('scheduleFor')
    .optional()
    .isISO8601()
    .withMessage('Schedule for must be a valid ISO 8601 date'),
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Expires at must be a valid ISO 8601 date'),
  body('attachments')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Attachments must be an array with maximum 10 items'),
  body('notificationSettings')
    .optional()
    .isObject()
    .withMessage('Notification settings must be an object'),
  body('notificationSettings.email')
    .optional()
    .isBoolean()
    .withMessage('Email notification setting must be a boolean'),
  body('notificationSettings.push')
    .optional()
    .isBoolean()
    .withMessage('Push notification setting must be a boolean'),
  body('notificationSettings.inApp')
    .optional()
    .isBoolean()
    .withMessage('In-app notification setting must be a boolean'),
  body('isDraft')
    .optional()
    .isBoolean()
    .withMessage('Is draft must be a boolean')
];

const validateFeedbackManagementQuery = [
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer between 1 and 1000'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be a valid MongoDB ObjectId'),
  query('feedbackType')
    .optional()
    .isIn(['all', 'course_review', 'assignment_feedback', 'technical_issue', 'suggestion', 'complaint'])
    .withMessage('Feedback type must be one of: all, course_review, assignment_feedback, technical_issue, suggestion, complaint'),
  query('status')
    .optional()
    .isIn(['all', 'pending', 'responded', 'resolved', 'escalated'])
    .withMessage('Status must be one of: all, pending, responded, resolved, escalated'),
  query('priority')
    .optional()
    .isIn(['all', 'low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be one of: all, low, normal, high, urgent'),
  query('dateFrom')
    .optional()
    .isISO8601()
    .withMessage('Date from must be a valid ISO 8601 date'),
  query('dateTo')
    .optional()
    .isISO8601()
    .withMessage('Date to must be a valid ISO 8601 date'),
  query('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
];

const validateFeedbackId = [
  param('feedbackId')
    .isMongoId()
    .withMessage('Feedback ID must be a valid MongoDB ObjectId')
];

const validateRespondToFeedback = [
  body('response')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Response must be between 1 and 5000 characters'),
  body('responseType')
    .optional()
    .isIn(['standard', 'detailed', 'follow_up', 'escalation'])
    .withMessage('Response type must be one of: standard, detailed, follow_up, escalation'),
  body('isPrivate')
    .optional()
    .isBoolean()
    .withMessage('Is private must be a boolean'),
  body('followUpActions')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Follow up actions must be an array with maximum 10 items'),
  body('attachments')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Attachments must be an array with maximum 5 items')
];

/**
 * @route GET /api/instructor/communication/messaging
 * @desc Get messaging center with conversations and tools
 * @access Private (Instructor only)
 */
router.get('/messaging',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateMessagingCenterQuery,
  auditLog('VIEW_MESSAGING_CENTER'),
  instructorCommunicationToolsController.getMessagingCenter
);

/**
 * @route POST /api/instructor/communication/messaging/send
 * @desc Send message to students
 * @access Private (Instructor only)
 */
router.post('/messaging/send',
  messagingRateLimit,
  auth,
  roleCheck(['instructor']),
  validateSendMessage,
  auditLog('SEND_MESSAGE'),
  instructorCommunicationToolsController.sendMessage
);

/**
 * @route GET /api/instructor/communication/announcements
 * @desc Get announcement management tools
 * @access Private (Instructor only)
 */
router.get('/announcements',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateAnnouncementManagementQuery,
  auditLog('VIEW_ANNOUNCEMENT_MANAGEMENT'),
  instructorCommunicationToolsController.getAnnouncementManagement
);

/**
 * @route POST /api/instructor/communication/announcements
 * @desc Create announcement
 * @access Private (Instructor only)
 */
router.post('/announcements',
  announcementRateLimit,
  auth,
  roleCheck(['instructor']),
  validateCreateAnnouncement,
  auditLog('CREATE_ANNOUNCEMENT'),
  instructorCommunicationToolsController.createAnnouncement
);

/**
 * @route GET /api/instructor/communication/feedback
 * @desc Get feedback management tools
 * @access Private (Instructor only)
 */
router.get('/feedback',
  generalRateLimit,
  auth,
  roleCheck(['instructor']),
  validateFeedbackManagementQuery,
  auditLog('VIEW_FEEDBACK_MANAGEMENT'),
  instructorCommunicationToolsController.getFeedbackManagement
);

/**
 * @route POST /api/instructor/communication/feedback/:feedbackId/respond
 * @desc Respond to feedback
 * @access Private (Instructor only)
 */
router.post('/feedback/:feedbackId/respond',
  feedbackRateLimit,
  auth,
  roleCheck(['instructor']),
  validateFeedbackId,
  validateRespondToFeedback,
  auditLog('RESPOND_TO_FEEDBACK'),
  instructorCommunicationToolsController.respondToFeedback
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Instructor Communication Tools Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in instructor communication tools',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;