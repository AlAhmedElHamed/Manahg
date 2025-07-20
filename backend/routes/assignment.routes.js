const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { rateLimiter } = require('../middleware/rateLimiter.middleware');
const { body, param, query } = require('express-validator');

/**
 * Assignment Management Routes
 * Part of Phase 2: Assessment Systems
 * 
 * All routes require authentication and instructor/admin authorization
 */

/**
 * @route   GET /api/assignments
 * @desc    Get assignments overview
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Assignments API',
    endpoints: [
      '/assignments',
      '/assignments/:assignmentId',
      '/assignments/:assignmentId/submissions',
      '/assignments/submissions/:submissionId/grade'
    ],
    assignmentsEnabled: true,
    version: '1.0.0'
  });
});

// Apply authentication to all routes
router.use(authenticate);

// Apply rate limiting
router.use(rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many assignment requests, please try again later'
}));

/**
 * @route GET /api/instructor/assignments
 * @desc Get all assignments for instructor
 * @access Private (Instructor, Admin)
 */
router.get('/',
  authorize(['instructor', 'admin']),
  [
    query('courseId').optional().isMongoId().withMessage('Invalid course ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
    query('sortBy').optional().isIn(['title', 'createdAt', 'dueDate', 'status']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  assignmentController.getAssignments
);

/**
 * @route GET /api/instructor/assignments/:assignmentId
 * @desc Get assignment by ID
 * @access Private (Instructor, Admin)
 */
router.get('/:assignmentId',
  authorize(['instructor', 'admin']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  assignmentController.getAssignmentById
);

/**
 * @route POST /api/instructor/assignments
 * @desc Create a new assignment
 * @access Private (Instructor, Admin)
 */
router.post('/',
  authorize(['instructor', 'admin']),
  [
    body('title')
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters'),
    body('description')
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),
    body('courseId')
      .isMongoId()
      .withMessage('Invalid course ID'),
    body('instructions')
      .trim()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Instructions must be between 10 and 5000 characters'),
    body('dueDate')
      .isISO8601()
      .withMessage('Invalid due date format')
      .custom((value) => {
        if (new Date(value) <= new Date()) {
          throw new Error('Due date must be in the future');
        }
        return true;
      }),
    body('maxPoints')
      .optional()
      .isInt({ min: 1, max: 1000 })
      .withMessage('Max points must be between 1 and 1000'),
    body('submissionType')
      .optional()
      .isIn(['file', 'text', 'url', 'both'])
      .withMessage('Invalid submission type'),
    body('allowedFileTypes')
      .optional()
      .isArray()
      .withMessage('Allowed file types must be an array'),
    body('maxFileSize')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Max file size must be between 1 and 100 MB'),
    body('rubric')
      .optional()
      .isObject()
      .withMessage('Rubric must be an object'),
    body('settings')
      .optional()
      .isObject()
      .withMessage('Settings must be an object')
  ],
  assignmentController.createAssignment
);

/**
 * @route PUT /api/instructor/assignments/:assignmentId
 * @desc Update an assignment
 * @access Private (Instructor, Admin)
 */
router.put('/:assignmentId',
  authorize(['instructor', 'admin']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),
    body('instructions')
      .optional()
      .trim()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Instructions must be between 10 and 5000 characters'),
    body('dueDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid due date format'),
    body('maxPoints')
      .optional()
      .isInt({ min: 1, max: 1000 })
      .withMessage('Max points must be between 1 and 1000'),
    body('submissionType')
      .optional()
      .isIn(['file', 'text', 'url', 'both'])
      .withMessage('Invalid submission type'),
    body('allowedFileTypes')
      .optional()
      .isArray()
      .withMessage('Allowed file types must be an array'),
    body('maxFileSize')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Max file size must be between 1 and 100 MB'),
    body('rubric')
      .optional()
      .isObject()
      .withMessage('Rubric must be an object'),
    body('settings')
      .optional()
      .isObject()
      .withMessage('Settings must be an object')
  ],
  assignmentController.updateAssignment
);

/**
 * @route DELETE /api/instructor/assignments/:assignmentId
 * @desc Delete an assignment
 * @access Private (Instructor, Admin)
 */
router.delete('/:assignmentId',
  authorize(['instructor', 'admin']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  assignmentController.deleteAssignment
);

/**
 * @route POST /api/instructor/assignments/:assignmentId/publish
 * @desc Publish an assignment
 * @access Private (Instructor, Admin)
 */
router.post('/:assignmentId/publish',
  authorize(['instructor', 'admin']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  assignmentController.publishAssignment
);

/**
 * @route GET /api/instructor/assignments/:assignmentId/submissions
 * @desc Get submissions for an assignment
 * @access Private (Instructor, Admin)
 */
router.get('/:assignmentId/submissions',
  authorize(['instructor', 'admin']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['submitted', 'graded', 'late']).withMessage('Invalid status'),
    query('sortBy').optional().isIn(['submittedAt', 'grade', 'student']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  assignmentController.getSubmissions
);

/**
 * @route PUT /api/instructor/assignments/submissions/:submissionId/grade
 * @desc Grade a submission
 * @access Private (Instructor, Admin)
 */
router.put('/submissions/:submissionId/grade',
  authorize(['instructor', 'admin']),
  [
    param('submissionId').isMongoId().withMessage('Invalid submission ID'),
    body('grade')
      .isFloat({ min: 0 })
      .withMessage('Grade must be a non-negative number'),
    body('feedback')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Feedback must not exceed 2000 characters'),
    body('rubricScores')
      .optional()
      .isObject()
      .withMessage('Rubric scores must be an object')
  ],
  assignmentController.gradeSubmission
);

module.exports = router;