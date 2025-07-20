const express = require('express');
const router = express.Router();
const communicationController = require('../controllers/communication.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');

// Rate limiting
const communicationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many communication requests, please try again later'
  }
});

const bulkMessageRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit bulk messages to 10 per hour
  message: {
    success: false,
    message: 'Bulk message rate limit exceeded, please try again later'
  }
});

// Multer configuration for attachments
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/announcements/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5 // Maximum 5 files
  },
  fileFilter: function (req, file, cb) {
    // Allow common file types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|zip/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, documents, and archives are allowed.'));
    }
  }
});

// Validation schemas
const announcementValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Content must be between 1 and 5000 characters'),
  body('courseId')
    .isMongoId()
    .withMessage('Valid course ID is required'),
  body('targetAudience.type')
    .isIn(['all', 'specific', 'filtered'])
    .withMessage('Target audience type must be all, specific, or filtered'),
  body('targetAudience.users')
    .optional()
    .isArray()
    .withMessage('Target users must be an array'),
  body('targetAudience.users.*')
    .optional()
    .isMongoId()
    .withMessage('Each target user must be a valid user ID'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be low, normal, high, or urgent'),
  body('scheduledFor')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid ISO 8601 date'),
  body('allowComments')
    .optional()
    .isBoolean()
    .withMessage('Allow comments must be a boolean'),
  body('sendEmail')
    .optional()
    .isBoolean()
    .withMessage('Send email must be a boolean'),
  body('sendPush')
    .optional()
    .isBoolean()
    .withMessage('Send push must be a boolean')
];

const bulkMessageValidation = [
  body('subject')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be between 1 and 2000 characters'),
  body('recipients')
    .isArray({ min: 1 })
    .withMessage('Recipients must be a non-empty array'),
  body('recipients.*')
    .isMongoId()
    .withMessage('Each recipient must be a valid user ID'),
  body('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be valid if provided'),
  body('messageType')
    .optional()
    .isIn(['email', 'notification', 'both'])
    .withMessage('Message type must be email, notification, or both'),
  body('scheduledFor')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid ISO 8601 date')
];

const announcementIdValidation = [
  param('announcementId')
    .isMongoId()
    .withMessage('Valid announcement ID is required')
];

const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be valid'),
  query('status')
    .optional()
    .isIn(['draft', 'scheduled', 'sent', 'archived'])
    .withMessage('Status must be draft, scheduled, sent, or archived'),
  query('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be low, normal, high, or urgent'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'title', 'priority', 'scheduledFor'])
    .withMessage('Sort by must be a valid field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

// Routes

/**
 * @route GET /api/instructor/communication/announcements
 * @desc Get all announcements for instructor
 * @access Private (Instructor/Admin)
 */
router.get(
  '/announcements',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  queryValidation,
  communicationController.getAnnouncements
);

/**
 * @route GET /api/instructor/communication/announcements/:announcementId
 * @desc Get announcement by ID
 * @access Private (Instructor/Admin)
 */
router.get(
  '/announcements/:announcementId',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  announcementIdValidation,
  communicationController.getAnnouncementById
);

/**
 * @route POST /api/instructor/communication/announcements
 * @desc Create a new announcement
 * @access Private (Instructor/Admin)
 */
router.post(
  '/announcements',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  upload.array('attachments', 5),
  announcementValidation,
  communicationController.createAnnouncement
);

/**
 * @route PUT /api/instructor/communication/announcements/:announcementId
 * @desc Update an announcement
 * @access Private (Instructor/Admin)
 */
router.put(
  '/announcements/:announcementId',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  upload.array('attachments', 5),
  announcementIdValidation,
  announcementValidation,
  communicationController.updateAnnouncement
);

/**
 * @route DELETE /api/instructor/communication/announcements/:announcementId
 * @desc Delete an announcement
 * @access Private (Instructor/Admin)
 */
router.delete(
  '/announcements/:announcementId',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  announcementIdValidation,
  communicationController.deleteAnnouncement
);

/**
 * @route POST /api/instructor/communication/announcements/:announcementId/send
 * @desc Send announcement immediately
 * @access Private (Instructor/Admin)
 */
router.post(
  '/announcements/:announcementId/send',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  announcementIdValidation,
  communicationController.sendAnnouncement
);

/**
 * @route GET /api/instructor/communication/bulk-messaging
 * @desc Get bulk messaging interface data
 * @access Private (Instructor/Admin)
 */
router.get(
  '/bulk-messaging',
  communicationRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  query('courseId')
    .optional()
    .isMongoId()
    .withMessage('Course ID must be valid'),
  communicationController.getBulkMessaging
);

/**
 * @route POST /api/instructor/communication/bulk-messaging
 * @desc Send bulk message
 * @access Private (Instructor/Admin)
 */
router.post(
  '/bulk-messaging',
  bulkMessageRateLimit,
  auth,
  authorize(['instructor', 'admin']),
  bulkMessageValidation,
  communicationController.sendBulkMessage
);

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB per file.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 5 files allowed.'
      });
    }
  }
  
  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
});

module.exports = router;