const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const adminCommunityController = require('../controllers/adminCommunity.controller');
const { authenticateToken, adminOnly } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const rateLimit = require('express-rate-limit');

// Rate limiting for admin community operations
const adminCommunityRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many admin community requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting and authentication to all routes
router.use(adminCommunityRateLimit);
router.use(authenticateToken);
router.use(adminOnly);

/**
 * @route GET /api/admin/community/moderation
 * @desc Get content moderation queue
 * @access Admin
 */
router.get('/moderation',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('contentType').optional().isIn(['discussion', 'forum', 'course', 'comment']).withMessage('Invalid content type'),
    query('status').optional().isIn(['pending', 'approved', 'rejected', 'flagged', 'removed']).withMessage('Invalid moderation status'),
    query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority level'),
    query('reportReason').optional().isIn(['spam', 'inappropriate', 'harassment', 'copyright', 'other']).withMessage('Invalid report reason'),
    query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'reportedAt', 'priority']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminCommunityController.getContentModerationQueue
);

/**
 * @route POST /api/admin/community/moderation/:contentId/moderate
 * @desc Moderate content
 * @access Admin
 */
router.post('/moderation/:contentId/moderate',
  [
    param('contentId').isMongoId().withMessage('Invalid content ID format'),
    body('contentType').isIn(['discussion_post', 'forum_post', 'course', 'comment']).withMessage('Invalid content type'),
    body('action').isIn(['approve', 'reject', 'flag', 'remove', 'warn_user']).withMessage('Invalid moderation action'),
    body('reason').optional().isLength({ min: 1, max: 500 }).withMessage('Reason must be between 1 and 500 characters'),
    body('notes').optional().isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
    body('notifyUser').optional().isBoolean().withMessage('notifyUser must be a boolean')
  ],
  validateRequest,
  adminCommunityController.moderateContent
);

/**
 * @route GET /api/admin/community/reports
 * @desc Get community reports
 * @access Admin
 */
router.get('/reports',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('reportType').optional().isIn(['inappropriate_content', 'spam', 'harassment', 'copyright_violation', 'other']).withMessage('Invalid report type'),
    query('status').optional().isIn(['pending', 'investigating', 'resolved', 'dismissed']).withMessage('Invalid report status'),
    query('severity').optional().isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity level'),
    query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'severity', 'status']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminCommunityController.getCommunityReports
);

/**
 * @route GET /api/admin/community/events
 * @desc Get community events
 * @access Admin
 */
router.get('/events',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('eventType').optional().isIn(['webinar', 'workshop', 'meetup', 'conference', 'course_launch']).withMessage('Invalid event type'),
    query('status').optional().isIn(['scheduled', 'ongoing', 'completed', 'cancelled']).withMessage('Invalid event status'),
    query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO 8601 date'),
    query('sortBy').optional().isIn(['startDate', 'endDate', 'createdAt', 'title', 'attendeeCount']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminCommunityController.getCommunityEvents
);

/**
 * @route POST /api/admin/community/events
 * @desc Create community event
 * @access Admin
 */
router.post('/events',
  [
    body('title').notEmpty().isLength({ min: 1, max: 200 }).withMessage('Event title is required and must be between 1 and 200 characters'),
    body('description').optional().isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters'),
    body('type').isIn(['webinar', 'workshop', 'meetup', 'conference', 'course_launch']).withMessage('Invalid event type'),
    body('startDate').isISO8601().withMessage('Start date must be a valid ISO 8601 date'),
    body('endDate').isISO8601().withMessage('End date must be a valid ISO 8601 date'),
    body('location').optional().isLength({ min: 1, max: 200 }).withMessage('Location must be between 1 and 200 characters'),
    body('maxAttendees').optional().isInt({ min: 1 }).withMessage('Max attendees must be a positive integer'),
    body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean'),
    body('registrationRequired').optional().isBoolean().withMessage('registrationRequired must be a boolean'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('tags.*').optional().isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters'),
    body('settings').optional().isObject().withMessage('Settings must be an object')
  ],
  validateRequest,
  adminCommunityController.createCommunityEvent
);

/**
 * @route GET /api/admin/community/announcements
 * @desc Get community announcements
 * @access Admin
 */
router.get('/announcements',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('type').optional().isIn(['general', 'maintenance', 'feature', 'policy', 'event']).withMessage('Invalid announcement type'),
    query('status').optional().isIn(['draft', 'scheduled', 'published', 'expired']).withMessage('Invalid announcement status'),
    query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority level'),
    query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'publishDate', 'title', 'viewCount']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminCommunityController.getCommunityAnnouncements
);

/**
 * @route POST /api/admin/community/announcements
 * @desc Create community announcement
 * @access Admin
 */
router.post('/announcements',
  [
    body('title').notEmpty().isLength({ min: 1, max: 200 }).withMessage('Announcement title is required and must be between 1 and 200 characters'),
    body('content').notEmpty().isLength({ min: 1, max: 5000 }).withMessage('Content is required and must be between 1 and 5000 characters'),
    body('type').isIn(['general', 'maintenance', 'feature', 'policy', 'event']).withMessage('Invalid announcement type'),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority level'),
    body('targetAudience').optional().isArray().withMessage('Target audience must be an array'),
    body('targetAudience.*').optional().isIn(['all_users', 'students', 'instructors', 'admins', 'premium_users']).withMessage('Invalid target audience'),
    body('publishDate').optional().isISO8601().withMessage('Publish date must be a valid ISO 8601 date'),
    body('expiryDate').optional().isISO8601().withMessage('Expiry date must be a valid ISO 8601 date'),
    body('isSticky').optional().isBoolean().withMessage('isSticky must be a boolean'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('tags.*').optional().isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters'),
    body('settings').optional().isObject().withMessage('Settings must be an object')
  ],
  validateRequest,
  adminCommunityController.createCommunityAnnouncement
);

// Error handling middleware
router.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      message: 'Unauthorized access to admin community resources'
    });
  }
  
  if (error.name === 'ForbiddenError') {
    return res.status(403).json({
      message: 'Insufficient permissions for admin community operations'
    });
  }
  
  console.error('Admin Community Route Error:', error);
  res.status(500).json({
    message: 'Internal server error in admin community operations',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;