const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const studentFeaturesController = require('../controllers/studentFeatures.controller');
const authMiddleware = require('../middleware/auth.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');
const auditMiddleware = require('../middleware/audit.middleware');

// Apply authentication to all routes
router.use(authMiddleware.authenticate);
router.use(authMiddleware.requireRole(['student']));

// Apply audit logging
router.use(auditMiddleware.logRequest);

// ==================== ACHIEVEMENTS ROUTES ====================

/**
 * @route GET /api/student/dashboard/achievements
 * @desc Get student achievements
 * @access Private (Student)
 */
router.get('/dashboard/achievements',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests for achievements, please try again later.'
  }),
  [
    query('category').optional().isIn(['learning', 'social', 'achievement', 'milestone']).withMessage('Invalid category'),
    query('status').optional().isIn(['all', 'earned', 'available', 'in_progress']).withMessage('Invalid status'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ],
  studentFeaturesController.getAchievements
);

// ==================== BOOKMARKS ROUTES ====================

/**
 * @route GET /api/student/courses/bookmarks
 * @desc Get course bookmarks
 * @access Private (Student)
 */
router.get('/courses/bookmarks',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests for bookmarks, please try again later.'
  }),
  [
    query('type').optional().isIn(['all', 'course', 'lesson', 'quiz']).withMessage('Invalid bookmark type'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ],
  studentFeaturesController.getBookmarks
);

/**
 * @route POST /api/student/courses/bookmarks
 * @desc Add a bookmark
 * @access Private (Student)
 */
router.post('/courses/bookmarks',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many bookmark requests, please try again later.'
  }),
  [
    body('type').isIn(['course', 'lesson', 'quiz']).withMessage('Type must be course, lesson, or quiz'),
    body('itemId').isMongoId().withMessage('Invalid item ID'),
    body('title').isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
    body('description').optional().isLength({ max: 500 }).withMessage('Description must not exceed 500 characters')
  ],
  studentFeaturesController.addBookmark
);

/**
 * @route DELETE /api/student/courses/bookmarks/:bookmarkId
 * @desc Remove a bookmark
 * @access Private (Student)
 */
router.delete('/courses/bookmarks/:bookmarkId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many bookmark deletion requests, please try again later.'
  }),
  [
    param('bookmarkId').isMongoId().withMessage('Invalid bookmark ID')
  ],
  studentFeaturesController.removeBookmark
);

// ==================== NOTES ROUTES ====================

/**
 * @route GET /api/student/courses/notes
 * @desc Get student notes
 * @access Private (Student)
 */
router.get('/courses/notes',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests for notes, please try again later.'
  }),
  [
    query('courseId').optional().isMongoId().withMessage('Invalid course ID'),
    query('lessonId').optional().isMongoId().withMessage('Invalid lesson ID'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ],
  studentFeaturesController.getNotes
);

/**
 * @route POST /api/student/courses/notes
 * @desc Create a new note
 * @access Private (Student)
 */
router.post('/courses/notes',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: 'Too many note creation requests, please try again later.'
  }),
  [
    body('courseId').isMongoId().withMessage('Invalid course ID'),
    body('lessonId').optional().isMongoId().withMessage('Invalid lesson ID'),
    body('title').isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
    body('content').isLength({ min: 1, max: 10000 }).withMessage('Content must be between 1 and 10000 characters'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('tags.*').optional().isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters'),
    body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean')
  ],
  studentFeaturesController.createNote
);

/**
 * @route PUT /api/student/courses/notes/:noteId
 * @desc Update a note
 * @access Private (Student)
 */
router.put('/courses/notes/:noteId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many note update requests, please try again later.'
  }),
  [
    param('noteId').isMongoId().withMessage('Invalid note ID'),
    body('title').optional().isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
    body('content').optional().isLength({ min: 1, max: 10000 }).withMessage('Content must be between 1 and 10000 characters'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('tags.*').optional().isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters'),
    body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean')
  ],
  studentFeaturesController.updateNote
);

/**
 * @route DELETE /api/student/courses/notes/:noteId
 * @desc Delete a note
 * @access Private (Student)
 */
router.delete('/courses/notes/:noteId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many note deletion requests, please try again later.'
  }),
  [
    param('noteId').isMongoId().withMessage('Invalid note ID')
  ],
  studentFeaturesController.deleteNote
);

// ==================== OFFLINE CONTENT ROUTES ====================

/**
 * @route GET /api/student/courses/offline-content
 * @desc Get offline content
 * @access Private (Student)
 */
router.get('/courses/offline-content',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests for offline content, please try again later.'
  }),
  [
    query('courseId').optional().isMongoId().withMessage('Invalid course ID'),
    query('status').optional().isIn(['all', 'downloaded', 'downloading', 'pending', 'failed']).withMessage('Invalid status'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ],
  studentFeaturesController.getOfflineContent
);

/**
 * @route POST /api/student/courses/offline-content/download
 * @desc Download content for offline access
 * @access Private (Student)
 */
router.post('/courses/offline-content/download',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many download requests, please try again later.'
  }),
  [
    body('courseId').isMongoId().withMessage('Invalid course ID'),
    body('lessonIds').isArray({ min: 1 }).withMessage('Lesson IDs must be a non-empty array'),
    body('lessonIds.*').isMongoId().withMessage('Each lesson ID must be valid'),
    body('quality').optional().isIn(['low', 'medium', 'high']).withMessage('Quality must be low, medium, or high')
  ],
  studentFeaturesController.downloadOfflineContent
);

module.exports = router;