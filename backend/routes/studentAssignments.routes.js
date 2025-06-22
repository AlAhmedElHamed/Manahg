const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { body, param, query } = require('express-validator');
const studentAssignmentsController = require('../controllers/studentAssignments.controller');
const authMiddleware = require('../middleware/auth.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');
const auditMiddleware = require('../middleware/audit.middleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/assignments/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Allow common file types for assignments
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
    'application/zip',
    'application/x-zip-compressed',
    'image/jpeg',
    'image/png',
    'image/gif',
    'video/mp4',
    'video/avi',
    'video/quicktime'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Please upload supported file formats.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
    files: 10 // Maximum 10 files per submission
  }
});

// Apply authentication to all routes
router.use(authMiddleware.authenticate);
router.use(authMiddleware.requireRole(['student']));

// Apply audit logging
router.use(auditMiddleware.logRequest);

// ==================== ASSIGNMENT ROUTES ====================

/**
 * @route GET /api/student/assignments
 * @desc Get student assignments with filtering
 * @access Private (Student)
 */
router.get('/',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests for assignments, please try again later.'
  }),
  [
    query('courseId').optional().isMongoId().withMessage('Invalid course ID'),
    query('status').optional().isIn(['all', 'pending', 'submitted', 'graded', 'overdue']).withMessage('Invalid status'),
    query('dueDate').optional().isISO8601().withMessage('Invalid due date format'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('sortBy').optional().isIn(['dueDate', 'title', 'createdAt', 'submittedAt']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  studentAssignmentsController.getAssignments
);

/**
 * @route GET /api/student/assignments/:assignmentId
 * @desc Get assignment details
 * @access Private (Student)
 */
router.get('/:assignmentId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: 'Too many requests for assignment details, please try again later.'
  }),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  studentAssignmentsController.getAssignmentDetails
);

/**
 * @route POST /api/student/assignments/:assignmentId/submit
 * @desc Submit assignment with files and text
 * @access Private (Student)
 */
router.post('/:assignmentId/submit',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20, // Lower limit for submissions
    message: 'Too many submission attempts, please try again later.'
  }),
  upload.array('files', 10), // Allow up to 10 files
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID'),
    body('textSubmission').optional().isLength({ min: 1, max: 50000 }).withMessage('Text submission must be between 1 and 50000 characters'),
    body('notes').optional().isLength({ max: 2000 }).withMessage('Notes must not exceed 2000 characters')
  ],
  studentAssignmentsController.submitAssignment
);

/**
 * @route GET /api/student/assignments/:assignmentId/submission
 * @desc Get student's submission for an assignment
 * @access Private (Student)
 */
router.get('/:assignmentId/submission',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests for submission details, please try again later.'
  }),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  studentAssignmentsController.getSubmission
);

/**
 * @route PUT /api/student/assignments/:assignmentId/submission
 * @desc Update assignment submission (if allowed)
 * @access Private (Student)
 */
router.put('/:assignmentId/submission',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10, // Very limited for resubmissions
    message: 'Too many resubmission attempts, please try again later.'
  }),
  upload.array('files', 10),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID'),
    body('textSubmission').optional().isLength({ min: 1, max: 50000 }).withMessage('Text submission must be between 1 and 50000 characters'),
    body('notes').optional().isLength({ max: 2000 }).withMessage('Notes must not exceed 2000 characters')
  ],
  studentAssignmentsController.updateSubmission
);

/**
 * @route GET /api/student/assignments/submissions/:submissionId/files/:fileId
 * @desc Download a specific file from submission
 * @access Private (Student)
 */
router.get('/submissions/:submissionId/files/:fileId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many file download requests, please try again later.'
  }),
  [
    param('submissionId').isMongoId().withMessage('Invalid submission ID'),
    param('fileId').isMongoId().withMessage('Invalid file ID')
  ],
  studentAssignmentsController.downloadSubmissionFile
);

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 50MB per file.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 10 files per submission.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field.'
      });
    }
  }
  
  if (error.message === 'Invalid file type. Please upload supported file formats.') {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
});

module.exports = router;