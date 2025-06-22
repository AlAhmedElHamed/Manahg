const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcement.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const rateLimit = require('express-rate-limit');

/**
 * Announcement Routes
 * Part of Phase 2: Communication Tools
 * Handles announcement creation, management, and delivery
 */

// Rate limiting for announcement operations
const announcementRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: {
    success: false,
    message: 'Too many announcement requests, please try again later'
  }
});

const createAnnouncementRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit announcement creation
  message: {
    success: false,
    message: 'Too many announcement creation attempts, please try again later'
  }
});

// Validation middleware
const validateAnnouncementCreation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be between 10 and 5000 characters'),
  body('courseId')
    .isMongoId()
    .withMessage('Valid course ID is required'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  body('targetAudience.type')
    .isIn(['all', 'specific_users', 'groups'])
    .withMessage('Invalid target audience type'),
  body('targetAudience.users')
    .optional()
    .isArray()
    .withMessage('Users must be an array'),
  body('targetAudience.users.*')
    .optional()
    .isMongoId()
    .withMessage('Each user ID must be valid'),
  body('scheduledFor')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid ISO 8601 date'),
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid ISO 8601 date'),
  body('allowComments')
    .optional()
    .isBoolean()
    .withMessage('Allow comments must be a boolean'),
  body('requireAcknowledgment')
    .optional()
    .isBoolean()
    .withMessage('Require acknowledgment must be a boolean'),
  body('attachments')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Attachments must be an array with maximum 5 items'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Tags must be an array with maximum 10 items'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters')
];

const validateAnnouncementUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('content')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be between 10 and 5000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  body('targetAudience.type')
    .optional()
    .isIn(['all', 'specific_users', 'groups'])
    .withMessage('Invalid target audience type'),
  body('scheduledFor')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid ISO 8601 date'),
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid ISO 8601 date')
];

const validateAnnouncementId = [
  param('announcementId')
    .isMongoId()
    .withMessage('Valid announcement ID is required')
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

const validateCourseId = [
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Valid course ID is required')
];

// Announcement Management Routes (Instructor/Admin)

/**
 * @route GET /api/instructor/announcements
 * @desc Get all announcements for instructor
 * @access Private (Instructor/Admin)
 */
router.get(
  '/',
  auth,
  authorize(['instructor', 'admin']),
  announcementRateLimit,
  validatePagination,
  validateCourseId,
  announcementController.getAnnouncements
);

/**
 * @route GET /api/instructor/announcements/:announcementId
 * @desc Get announcement by ID
 * @access Private (Instructor/Admin)
 */
router.get(
  '/:announcementId',
  auth,
  authorize(['instructor', 'admin']),
  announcementRateLimit,
  validateAnnouncementId,
  announcementController.getAnnouncementById
);

/**
 * @route POST /api/instructor/announcements
 * @desc Create a new announcement
 * @access Private (Instructor/Admin)
 */
router.post(
  '/',
  auth,
  authorize(['instructor', 'admin']),
  createAnnouncementRateLimit,
  validateAnnouncementCreation,
  announcementController.createAnnouncement
);

/**
 * @route PUT /api/instructor/announcements/:announcementId
 * @desc Update an announcement
 * @access Private (Instructor/Admin)
 */
router.put(
  '/:announcementId',
  auth,
  authorize(['instructor', 'admin']),
  announcementRateLimit,
  validateAnnouncementId,
  validateAnnouncementUpdate,
  announcementController.updateAnnouncement
);

/**
 * @route DELETE /api/instructor/announcements/:announcementId
 * @desc Delete an announcement
 * @access Private (Instructor/Admin)
 */
router.delete(
  '/:announcementId',
  auth,
  authorize(['instructor', 'admin']),
  announcementRateLimit,
  validateAnnouncementId,
  announcementController.deleteAnnouncement
);

/**
 * @route POST /api/instructor/announcements/:announcementId/send
 * @desc Send announcement immediately
 * @access Private (Instructor/Admin)
 */
router.post(
  '/:announcementId/send',
  auth,
  authorize(['instructor', 'admin']),
  announcementRateLimit,
  validateAnnouncementId,
  announcementController.sendAnnouncement
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Announcement routes error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format'
    });
  }
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in announcement operations'
  });
});

module.exports = router;