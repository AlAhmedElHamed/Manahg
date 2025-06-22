const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const studentOfficeHoursController = require('../controllers/studentOfficeHours.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');
const auditMiddleware = require('../middleware/audit.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');

// Apply authentication and student role requirement to all routes
router.use(authMiddleware);
router.use(roleMiddleware(['student']));
router.use(auditMiddleware);

/**
 * @route GET /api/student/support/office-hours
 * @desc Get available office hours
 * @access Private (Student)
 */
router.get('/',
  rateLimitMiddleware({ windowMs: 15 * 60 * 1000, max: 100 }), // 100 requests per 15 minutes
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('instructorId')
      .optional()
      .isMongoId()
      .withMessage('Instructor ID must be a valid MongoDB ObjectId'),
    query('date')
      .optional()
      .isISO8601()
      .withMessage('Date must be in ISO 8601 format (YYYY-MM-DD)'),
    query('timeSlot')
      .optional()
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s?(AM|PM)$/i)
      .withMessage('Time slot must be in format HH:MM AM/PM')
  ],
  (req, res, next) => {
    try {
      studentOfficeHoursController.getAvailableOfficeHours(req, res);
    } catch (error) {
      console.error('Route error in getAvailableOfficeHours:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route POST /api/student/support/office-hours/:slotId/book
 * @desc Book an office hours slot
 * @access Private (Student)
 */
router.post('/:slotId/book',
  rateLimitMiddleware({ windowMs: 60 * 60 * 1000, max: 20 }), // 20 requests per hour
  [
    param('slotId')
      .isMongoId()
      .withMessage('Slot ID must be a valid MongoDB ObjectId'),
    body('topic')
      .isLength({ min: 5, max: 100 })
      .withMessage('Topic must be between 5 and 100 characters')
      .trim()
      .escape(),
    body('description')
      .isLength({ min: 10, max: 500 })
      .withMessage('Description must be between 10 and 500 characters')
      .trim()
      .escape(),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Priority must be one of: low, medium, high, urgent'),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('preparationNotes')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Preparation notes must not exceed 1000 characters')
      .trim()
      .escape()
  ],
  (req, res, next) => {
    try {
      studentOfficeHoursController.bookOfficeHours(req, res);
    } catch (error) {
      console.error('Route error in bookOfficeHours:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/student/support/office-hours/my-bookings
 * @desc Get student's office hours bookings
 * @access Private (Student)
 */
router.get('/my-bookings',
  rateLimitMiddleware({ windowMs: 15 * 60 * 1000, max: 100 }), // 100 requests per 15 minutes
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('status')
      .optional()
      .isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'])
      .withMessage('Invalid status'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('upcoming')
      .optional()
      .isBoolean()
      .withMessage('Upcoming must be a boolean value')
  ],
  (req, res, next) => {
    try {
      studentOfficeHoursController.getMyBookings(req, res);
    } catch (error) {
      console.error('Route error in getMyBookings:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route DELETE /api/student/support/office-hours/bookings/:bookingId
 * @desc Cancel an office hours booking
 * @access Private (Student)
 */
router.delete('/bookings/:bookingId',
  rateLimitMiddleware({ windowMs: 60 * 60 * 1000, max: 30 }), // 30 requests per hour
  [
    param('bookingId')
      .isMongoId()
      .withMessage('Booking ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    try {
      studentOfficeHoursController.cancelBooking(req, res);
    } catch (error) {
      console.error('Route error in cancelBooking:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route PUT /api/student/support/office-hours/bookings/:bookingId/reschedule
 * @desc Reschedule an office hours booking
 * @access Private (Student)
 */
router.put('/bookings/:bookingId/reschedule',
  rateLimitMiddleware({ windowMs: 60 * 60 * 1000, max: 15 }), // 15 requests per hour
  [
    param('bookingId')
      .isMongoId()
      .withMessage('Booking ID must be a valid MongoDB ObjectId'),
    body('newSlotId')
      .isMongoId()
      .withMessage('New slot ID must be a valid MongoDB ObjectId'),
    body('reason')
      .optional()
      .isLength({ min: 5, max: 200 })
      .withMessage('Reason must be between 5 and 200 characters')
      .trim()
      .escape()
  ],
  (req, res, next) => {
    try {
      studentOfficeHoursController.rescheduleBooking(req, res);
    } catch (error) {
      console.error('Route error in rescheduleBooking:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/student/support/office-hours/analytics
 * @desc Get office hours booking history and analytics
 * @access Private (Student)
 */
router.get('/analytics',
  rateLimitMiddleware({ windowMs: 15 * 60 * 1000, max: 50 }), // 50 requests per 15 minutes
  [
    query('timeframe')
      .optional()
      .isIn(['1month', '3months', '6months', '1year', 'all'])
      .withMessage('Timeframe must be one of: 1month, 3months, 6months, 1year, all')
  ],
  (req, res, next) => {
    try {
      studentOfficeHoursController.getOfficeHoursAnalytics(req, res);
    } catch (error) {
      console.error('Route error in getOfficeHoursAnalytics:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

// Error handling middleware for JSON parsing errors
router.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  next(error);
});

// General error handling middleware
router.use((error, req, res, next) => {
  console.error('Office hours routes error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

module.exports = router;