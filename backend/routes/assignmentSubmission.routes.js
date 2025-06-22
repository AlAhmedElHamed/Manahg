const express = require('express');
const router = express.Router();
const assignmentSubmissionController = require('../controllers/assignmentSubmission.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { rateLimiter } = require('../middleware/rateLimiter.middleware');
const { body, param, query } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Assignment Submission Routes
 * Part of Phase 2: Assessment Systems
 * 
 * All routes require authentication and student authorization
 */

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../../uploads/assignments');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Get allowed file types from assignment (will be validated in controller)
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/zip',
    'application/x-zip-compressed'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('File type not allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB default limit
    files: 5 // Maximum 5 files per submission
  }
});

// Apply authentication to all routes
router.use(authenticate);

// Apply rate limiting
router.use(rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: 'Too many submission requests, please try again later'
}));

/**
 * @route GET /api/student/assignments
 * @desc Get student's assignments
 * @access Private (Student)
 */
router.get('/',
  authorize(['student']),
  [
    query('courseId').optional().isMongoId().withMessage('Invalid course ID'),
    query('status').optional().isIn(['not_submitted', 'draft', 'submitted', 'graded', 'overdue']).withMessage('Invalid status'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('sortBy').optional().isIn(['dueDate', 'title', 'createdAt']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  assignmentSubmissionController.getStudentAssignments
);

/**
 * @route GET /api/student/assignments/:assignmentId
 * @desc Get assignment details for student
 * @access Private (Student)
 */
router.get('/:assignmentId',
  authorize(['student']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  assignmentSubmissionController.getAssignmentDetails
);

/**
 * @route POST /api/student/assignments/:assignmentId/submit
 * @desc Submit an assignment
 * @access Private (Student)
 */
router.post('/:assignmentId/submit',
  authorize(['student']),
  upload.array('files', 5), // Allow up to 5 files
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID'),
    body('textSubmission')
      .optional()
      .trim()
      .isLength({ max: 10000 })
      .withMessage('Text submission must not exceed 10000 characters'),
    body('urlSubmission')
      .optional()
      .isURL()
      .withMessage('Invalid URL format'),
    body('comments')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comments must not exceed 1000 characters')
  ],
  assignmentSubmissionController.submitAssignment
);

/**
 * @route POST /api/student/assignments/:assignmentId/draft
 * @desc Save assignment as draft
 * @access Private (Student)
 */
router.post('/:assignmentId/draft',
  authorize(['student']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID'),
    body('textSubmission')
      .optional()
      .trim()
      .isLength({ max: 10000 })
      .withMessage('Text submission must not exceed 10000 characters'),
    body('urlSubmission')
      .optional()
      .isURL()
      .withMessage('Invalid URL format'),
    body('comments')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comments must not exceed 1000 characters')
  ],
  assignmentSubmissionController.saveDraft
);

/**
 * @route GET /api/student/assignments/submissions/:submissionId
 * @desc Get submission details
 * @access Private (Student)
 */
router.get('/submissions/:submissionId',
  authorize(['student']),
  [
    param('submissionId').isMongoId().withMessage('Invalid submission ID')
  ],
  assignmentSubmissionController.getSubmissionDetails
);

/**
 * @route GET /api/student/assignments/:assignmentId/history
 * @desc Get submission history for an assignment
 * @access Private (Student)
 */
router.get('/:assignmentId/history',
  authorize(['student']),
  [
    param('assignmentId').isMongoId().withMessage('Invalid assignment ID')
  ],
  assignmentSubmissionController.getSubmissionHistory
);

/**
 * @route GET /api/student/assignments/submissions/:submissionId/files/:fileId
 * @desc Download submission file
 * @access Private (Student)
 */
router.get('/submissions/:submissionId/files/:fileId',
  authorize(['student']),
  [
    param('submissionId').isMongoId().withMessage('Invalid submission ID'),
    param('fileId').isMongoId().withMessage('Invalid file ID')
  ],
  assignmentSubmissionController.downloadSubmissionFile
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
        message: 'Too many files. Maximum 5 files allowed per submission.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field.'
      });
    }
  }
  
  if (error.message === 'File type not allowed') {
    return res.status(400).json({
      success: false,
      message: 'File type not allowed. Please upload PDF, Word documents, images, or ZIP files.'
    });
  }
  
  next(error);
});

module.exports = router;