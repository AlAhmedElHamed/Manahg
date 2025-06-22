const express = require('express');
const router = express.Router();
const studentCalendarController = require('../controllers/studentCalendar.controller');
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
  max: 20, // limit each IP to 20 create requests per hour
  message: 'Too many creation requests, please try again later.'
});

const updateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 update requests per 15 minutes
  message: 'Too many update requests, please try again later.'
});

// Apply authentication and role middleware to all routes
router.use(auth);
router.use(roleAuth(['student']));
router.use(auditLog);

// ==================== CALENDAR EVENTS ROUTES ====================

/**
 * @route   GET /api/student/calendar/events
 * @desc    Get calendar events for student
 * @access  Private (Student)
 */
router.get('/events',
  generalLimit,
  [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    query('type')
      .optional()
      .isIn(['all', 'course', 'assignment', 'quiz', 'office-hours', 'study-session', 'study-group'])
      .withMessage('Type must be one of: all, course, assignment, quiz, office-hours, study-session, study-group'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('view')
      .optional()
      .isIn(['month', 'week', 'day'])
      .withMessage('View must be one of: month, week, day')
  ],
  studentCalendarController.getCalendarEvents
);

/**
 * @route   GET /api/student/calendar/deadlines
 * @desc    Get upcoming assignment and quiz deadlines
 * @access  Private (Student)
 */
router.get('/deadlines',
  generalLimit,
  [
    query('days')
      .optional()
      .isInt({ min: 1, max: 365 })
      .withMessage('Days must be between 1 and 365'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('type')
      .optional()
      .isIn(['all', 'assignment', 'quiz'])
      .withMessage('Type must be one of: all, assignment, quiz')
  ],
  studentCalendarController.getUpcomingDeadlines
);

/**
 * @route   GET /api/student/calendar/study-schedule
 * @desc    Get personalized study schedule recommendations
 * @access  Private (Student)
 */
router.get('/study-schedule',
  generalLimit,
  [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    query('includeRecommendations')
      .optional()
      .isBoolean()
      .withMessage('Include recommendations must be a boolean')
  ],
  studentCalendarController.getStudySchedule
);

// ==================== STUDY SESSIONS ROUTES ====================

/**
 * @route   POST /api/student/calendar/study-sessions
 * @desc    Create a personal study session
 * @access  Private (Student)
 */
router.post('/study-sessions',
  createLimit,
  [
    body('title')
      .notEmpty()
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters')
      .trim(),
    body('description')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Description must not exceed 1000 characters')
      .trim(),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('startDate')
      .notEmpty()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    body('endDate')
      .notEmpty()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    body('location')
      .optional()
      .isLength({ max: 200 })
      .withMessage('Location must not exceed 200 characters')
      .trim(),
    body('type')
      .optional()
      .isIn(['personal', 'group', 'review', 'exam-prep'])
      .withMessage('Type must be one of: personal, group, review, exam-prep'),
    body('goals')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Goals must be an array with maximum 10 items'),
    body('goals.*')
      .optional()
      .isLength({ min: 1, max: 200 })
      .withMessage('Each goal must be between 1 and 200 characters'),
    body('resources')
      .optional()
      .isArray({ max: 20 })
      .withMessage('Resources must be an array with maximum 20 items'),
    body('resources.*')
      .optional()
      .isLength({ min: 1, max: 500 })
      .withMessage('Each resource must be between 1 and 500 characters'),
    body('reminders')
      .optional()
      .isArray({ max: 5 })
      .withMessage('Reminders must be an array with maximum 5 items'),
    body('reminders.*')
      .optional()
      .isInt({ min: 5, max: 10080 })
      .withMessage('Each reminder must be between 5 and 10080 minutes')
  ],
  studentCalendarController.createStudySession
);

/**
 * @route   PUT /api/student/calendar/study-sessions/:sessionId
 * @desc    Update a study session
 * @access  Private (Student)
 */
router.put('/study-sessions/:sessionId',
  updateLimit,
  [
    param('sessionId')
      .isMongoId()
      .withMessage('Session ID must be a valid MongoDB ObjectId'),
    body('title')
      .optional()
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters')
      .trim(),
    body('description')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Description must not exceed 1000 characters')
      .trim(),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    body('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    body('location')
      .optional()
      .isLength({ max: 200 })
      .withMessage('Location must not exceed 200 characters')
      .trim(),
    body('type')
      .optional()
      .isIn(['personal', 'group', 'review', 'exam-prep'])
      .withMessage('Type must be one of: personal, group, review, exam-prep'),
    body('status')
      .optional()
      .isIn(['scheduled', 'in-progress', 'completed', 'cancelled'])
      .withMessage('Status must be one of: scheduled, in-progress, completed, cancelled'),
    body('goals')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Goals must be an array with maximum 10 items'),
    body('goals.*')
      .optional()
      .isLength({ min: 1, max: 200 })
      .withMessage('Each goal must be between 1 and 200 characters'),
    body('resources')
      .optional()
      .isArray({ max: 20 })
      .withMessage('Resources must be an array with maximum 20 items'),
    body('resources.*')
      .optional()
      .isLength({ min: 1, max: 500 })
      .withMessage('Each resource must be between 1 and 500 characters'),
    body('reminders')
      .optional()
      .isArray({ max: 5 })
      .withMessage('Reminders must be an array with maximum 5 items'),
    body('reminders.*')
      .optional()
      .isInt({ min: 5, max: 10080 })
      .withMessage('Each reminder must be between 5 and 10080 minutes')
  ],
  studentCalendarController.updateStudySession
);

/**
 * @route   DELETE /api/student/calendar/study-sessions/:sessionId
 * @desc    Delete a study session
 * @access  Private (Student)
 */
router.delete('/study-sessions/:sessionId',
  generalLimit,
  [
    param('sessionId')
      .isMongoId()
      .withMessage('Session ID must be a valid MongoDB ObjectId')
  ],
  studentCalendarController.deleteStudySession
);

// ==================== VALIDATION MIDDLEWARE ====================

// Custom validation for date ranges
router.use((req, res, next) => {
  if (req.query.startDate && req.query.endDate) {
    const startDate = new Date(req.query.startDate);
    const endDate = new Date(req.query.endDate);
    
    if (startDate >= endDate) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }
    
    // Limit date range to 1 year
    const oneYear = 365 * 24 * 60 * 60 * 1000;
    if (endDate - startDate > oneYear) {
      return res.status(400).json({
        success: false,
        message: 'Date range cannot exceed 1 year'
      });
    }
  }
  
  if (req.body.startDate && req.body.endDate) {
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(req.body.endDate);
    
    if (startDate >= endDate) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }
    
    // Limit session duration to 12 hours
    const maxDuration = 12 * 60 * 60 * 1000;
    if (endDate - startDate > maxDuration) {
      return res.status(400).json({
        success: false,
        message: 'Study session duration cannot exceed 12 hours'
      });
    }
  }
  
  next();
});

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
  console.error('Student Calendar Routes Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error in student calendar routes',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;