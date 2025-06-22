const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const rateLimit = require('express-rate-limit');
const messagingController = require('../controllers/messaging.controller');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

/**
 * Messaging Routes
 * Handles direct messaging between users within course context
 * Part of Phase 2: Communication Tools - Direct Messaging
 */

// Rate limiting configurations
const generalMessagingLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: {
    success: false,
    message: 'Too many messaging requests, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const sendMessageLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 messages per minute
  message: {
    success: false,
    message: 'Too many messages sent, please slow down'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const conversationLimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // 10 new conversations per 5 minutes
  message: {
    success: false,
    message: 'Too many conversation requests, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const searchLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // 20 searches per minute
  message: {
    success: false,
    message: 'Too many search requests, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Input validation middleware
const validateConversationCreation = [
  body('recipientId')
    .isMongoId()
    .withMessage('Valid recipient ID is required'),
  body('courseId')
    .optional()
    .isMongoId()
    .withMessage('Valid course ID is required'),
  body('initialMessage')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Initial message must be between 1 and 1000 characters')
];

const validateMessageSending = [
  body('content')
    .isString()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message content must be between 1 and 2000 characters'),
  body('messageType')
    .optional()
    .isIn(['text', 'file', 'image'])
    .withMessage('Message type must be text, file, or image')
];

const validateConversationId = [
  param('conversationId')
    .isMongoId()
    .withMessage('Valid conversation ID is required')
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

const validateConversationQuery = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Valid course ID is required'),
  query('unreadOnly')
    .optional()
    .isBoolean()
    .withMessage('unreadOnly must be a boolean'),
  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query must be less than 100 characters')
];

const validateUserSearch = [
  query('query')
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Search query must be between 2 and 100 characters'),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Valid course ID is required'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

// Apply authentication to all routes
router.use(auth);

// Apply general rate limiting
router.use(generalMessagingLimit);

/**
 * @route   GET /api/messages/conversations
 * @desc    Get user's conversations
 * @access  Private
 */
router.get('/conversations',
  validatePagination,
  validateConversationQuery,
  messagingController.getConversations
);

/**
 * @route   POST /api/messages/conversations
 * @desc    Start a new conversation
 * @access  Private
 */
router.post('/conversations',
  conversationLimit,
  validateConversationCreation,
  messagingController.startConversation
);

/**
 * @route   GET /api/messages/conversations/:conversationId
 * @desc    Get conversation by ID with messages
 * @access  Private
 */
router.get('/conversations/:conversationId',
  validateConversationId,
  validatePagination,
  messagingController.getConversationById
);

/**
 * @route   POST /api/messages/conversations/:conversationId/messages
 * @desc    Send a message
 * @access  Private
 */
router.post('/conversations/:conversationId/messages',
  sendMessageLimit,
  validateConversationId,
  validateMessageSending,
  messagingController.sendMessage
);

/**
 * @route   POST /api/messages/conversations/:conversationId/read
 * @desc    Mark messages as read
 * @access  Private
 */
router.post('/conversations/:conversationId/read',
  validateConversationId,
  messagingController.markAsRead
);

/**
 * @route   DELETE /api/messages/conversations/:conversationId
 * @desc    Delete conversation
 * @access  Private
 */
router.delete('/conversations/:conversationId',
  validateConversationId,
  messagingController.deleteConversation
);

/**
 * @route   GET /api/messages/users/search
 * @desc    Search users for messaging
 * @access  Private
 */
router.get('/users/search',
  searchLimit,
  validateUserSearch,
  messagingController.searchUsers
);

module.exports = router;