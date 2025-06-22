const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const studentMentorshipController = require('../controllers/studentMentorship.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');
const auditMiddleware = require('../middleware/audit.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');

// Apply authentication and student role requirement to all routes
router.use(authMiddleware);
router.use(roleMiddleware(['student']));
router.use(auditMiddleware);

/**
 * @route GET /api/student/community/mentorship
 * @desc Get available mentors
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
    query('expertise')
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage('Expertise must be between 2 and 50 characters'),
    query('availability')
      .optional()
      .isIn(['morning', 'afternoon', 'evening', 'weekend', 'flexible'])
      .withMessage('Invalid availability option'),
    query('rating')
      .optional()
      .isFloat({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5')
  ],
  (req, res, next) => {
    try {
      studentMentorshipController.getAvailableMentors(req, res);
    } catch (error) {
      console.error('Route error in getAvailableMentors:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route POST /api/student/community/mentorship/:mentorId/request
 * @desc Request mentorship from a mentor
 * @access Private (Student)
 */
router.post('/:mentorId/request',
  rateLimitMiddleware({ windowMs: 60 * 60 * 1000, max: 10 }), // 10 requests per hour
  [
    param('mentorId')
      .isMongoId()
      .withMessage('Mentor ID must be a valid MongoDB ObjectId'),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('message')
      .isLength({ min: 10, max: 1000 })
      .withMessage('Message must be between 10 and 1000 characters')
      .trim()
      .escape(),
    body('goals')
      .isArray({ min: 1, max: 5 })
      .withMessage('Goals must be an array with 1-5 items')
      .custom((goals) => {
        if (!goals.every(goal => typeof goal === 'string' && goal.length >= 5 && goal.length <= 100)) {
          throw new Error('Each goal must be a string between 5 and 100 characters');
        }
        return true;
      }),
    body('preferredSchedule')
      .isArray({ min: 1, max: 7 })
      .withMessage('Preferred schedule must be an array with 1-7 items')
      .custom((schedule) => {
        const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        if (!schedule.every(day => validDays.includes(day.toLowerCase()))) {
          throw new Error('Invalid day in preferred schedule');
        }
        return true;
      }),
    body('sessionType')
      .optional()
      .isIn(['one-time', 'recurring', 'project-based'])
      .withMessage('Invalid session type'),
    body('duration')
      .optional()
      .isInt({ min: 30, max: 180 })
      .withMessage('Duration must be between 30 and 180 minutes')
  ],
  (req, res, next) => {
    try {
      studentMentorshipController.requestMentorship(req, res);
    } catch (error) {
      console.error('Route error in requestMentorship:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/student/community/mentorship/my-sessions
 * @desc Get student's mentorship sessions
 * @access Private (Student)
 */
router.get('/my-sessions',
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
      .isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'])
      .withMessage('Invalid status'),
    query('type')
      .optional()
      .isIn(['one-time', 'recurring', 'project-based'])
      .withMessage('Invalid session type')
  ],
  (req, res, next) => {
    try {
      studentMentorshipController.getMySessions(req, res);
    } catch (error) {
      console.error('Route error in getMySessions:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route DELETE /api/student/community/mentorship/requests/:requestId
 * @desc Cancel a mentorship request
 * @access Private (Student)
 */
router.delete('/requests/:requestId',
  rateLimitMiddleware({ windowMs: 60 * 60 * 1000, max: 20 }), // 20 requests per hour
  [
    param('requestId')
      .isMongoId()
      .withMessage('Request ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    try {
      studentMentorshipController.cancelMentorshipRequest(req, res);
    } catch (error) {
      console.error('Route error in cancelMentorshipRequest:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route POST /api/student/community/mentorship/sessions/:sessionId/review
 * @desc Rate and review a completed mentorship session
 * @access Private (Student)
 */
router.post('/sessions/:sessionId/review',
  rateLimitMiddleware({ windowMs: 60 * 60 * 1000, max: 30 }), // 30 requests per hour
  [
    param('sessionId')
      .isMongoId()
      .withMessage('Session ID must be a valid MongoDB ObjectId'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('review')
      .isLength({ min: 10, max: 1000 })
      .withMessage('Review must be between 10 and 1000 characters')
      .trim()
      .escape(),
    body('tags')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Tags must be an array with maximum 10 items')
      .custom((tags) => {
        if (tags && !tags.every(tag => typeof tag === 'string' && tag.length >= 2 && tag.length <= 30)) {
          throw new Error('Each tag must be a string between 2 and 30 characters');
        }
        return true;
      })
  ],
  (req, res, next) => {
    try {
      studentMentorshipController.reviewMentorshipSession(req, res);
    } catch (error) {
      console.error('Route error in reviewMentorshipSession:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/student/community/mentorship/progress
 * @desc Get mentorship program statistics and progress
 * @access Private (Student)
 */
router.get('/progress',
  rateLimitMiddleware({ windowMs: 15 * 60 * 1000, max: 50 }), // 50 requests per 15 minutes
  (req, res, next) => {
    try {
      studentMentorshipController.getMentorshipProgress(req, res);
    } catch (error) {
      console.error('Route error in getMentorshipProgress:', error);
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
  console.error('Mentorship routes error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

module.exports = router;