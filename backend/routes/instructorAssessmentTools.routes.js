const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const instructorAssessmentToolsController = require('../controllers/instructorAssessmentTools.controller');
const auth = require('../middleware/auth.middleware');
const roleCheck = require('../middleware/role-check');
const rateLimit = require('../middleware/rateLimit');
const auditLog = require('../middleware/logging');

// Rate limiting configurations
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const plagiarismLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 plagiarism requests per windowMs
  message: 'Too many plagiarism detection requests, please try again later.'
});

const gradingLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 grading requests per windowMs
  message: 'Too many auto-grading requests, please try again later.'
});

// Apply middleware to all routes
router.use(auth);
router.use(roleCheck(['instructor']));
router.use(generalLimit);
router.use(auditLog);

// Plagiarism Detection Routes

/**
 * @route GET /api/instructor/assignments/plagiarism
 * @desc Get plagiarism detection tools and reports
 * @access Private (Instructor)
 */
router.get('/plagiarism',
  plagiarismLimit,
  [
    query('assignmentId')
      .optional()
      .isMongoId()
      .withMessage('Assignment ID must be a valid MongoDB ObjectId'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('severity')
      .optional()
      .isIn(['low', 'medium', 'high', 'critical'])
      .withMessage('Severity must be one of: low, medium, high, critical'),
    query('status')
      .optional()
      .isIn(['pending', 'flagged', 'reviewed', 'cleared'])
      .withMessage('Status must be one of: pending, flagged, reviewed, cleared')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorAssessmentToolsController.getPlagiarismTools
);

/**
 * @route POST /api/instructor/assignments/plagiarism/:assignmentId/detect
 * @desc Run plagiarism detection on assignment submissions
 * @access Private (Instructor)
 */
router.post('/plagiarism/:assignmentId/detect',
  plagiarismLimit,
  [
    param('assignmentId')
      .isMongoId()
      .withMessage('Assignment ID must be a valid MongoDB ObjectId'),
    body('submissionIds')
      .optional()
      .isArray()
      .withMessage('Submission IDs must be an array'),
    body('submissionIds.*')
      .optional()
      .isMongoId()
      .withMessage('Each submission ID must be a valid MongoDB ObjectId'),
    body('detectionType')
      .isIn(['web', 'database', 'student_papers', 'comprehensive'])
      .withMessage('Detection type must be one of: web, database, student_papers, comprehensive'),
    body('settings')
      .optional()
      .isObject()
      .withMessage('Settings must be an object'),
    body('settings.threshold')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Threshold must be a number between 0 and 100'),
    body('settings.excludeQuotes')
      .optional()
      .isBoolean()
      .withMessage('Exclude quotes must be a boolean'),
    body('settings.excludeBibliography')
      .optional()
      .isBoolean()
      .withMessage('Exclude bibliography must be a boolean'),
    body('settings.excludeSmallMatches')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Exclude small matches must be an integer between 1 and 50')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorAssessmentToolsController.runPlagiarismDetection
);

// Auto-Grading System Routes

/**
 * @route GET /api/instructor/quizzes/auto-grading
 * @desc Get auto-grading system tools and settings
 * @access Private (Instructor)
 */
router.get('/auto-grading',
  gradingLimit,
  [
    query('quizId')
      .optional()
      .isMongoId()
      .withMessage('Quiz ID must be a valid MongoDB ObjectId'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('includeAnalytics')
      .optional()
      .isBoolean()
      .withMessage('Include analytics must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorAssessmentToolsController.getAutoGradingTools
);

/**
 * @route PUT /api/instructor/quizzes/auto-grading/:quizId/configure
 * @desc Configure auto-grading settings for a quiz
 * @access Private (Instructor)
 */
router.put('/auto-grading/:quizId/configure',
  gradingLimit,
  [
    param('quizId')
      .isMongoId()
      .withMessage('Quiz ID must be a valid MongoDB ObjectId'),
    body('autoGradingSettings')
      .isObject()
      .withMessage('Auto-grading settings must be an object'),
    body('autoGradingSettings.enabled')
      .isBoolean()
      .withMessage('Enabled must be a boolean value'),
    body('autoGradingSettings.immediateResults')
      .optional()
      .isBoolean()
      .withMessage('Immediate results must be a boolean value'),
    body('autoGradingSettings.partialCredit')
      .optional()
      .isBoolean()
      .withMessage('Partial credit must be a boolean value'),
    body('autoGradingSettings.negativeMarking')
      .optional()
      .isBoolean()
      .withMessage('Negative marking must be a boolean value'),
    body('autoGradingSettings.roundingRule')
      .optional()
      .isIn(['none', 'nearest_integer', 'nearest_half', 'round_up', 'round_down'])
      .withMessage('Rounding rule must be one of: none, nearest_integer, nearest_half, round_up, round_down'),
    body('autoGradingSettings.aiGrading')
      .optional()
      .isObject()
      .withMessage('AI grading settings must be an object'),
    body('autoGradingSettings.aiGrading.enabled')
      .optional()
      .isBoolean()
      .withMessage('AI grading enabled must be a boolean value'),
    body('autoGradingSettings.aiGrading.model')
      .optional()
      .isIn(['gpt-3.5', 'gpt-4', 'bert', 'custom'])
      .withMessage('AI model must be one of: gpt-3.5, gpt-4, bert, custom'),
    body('autoGradingSettings.aiGrading.confidence')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('AI confidence threshold must be between 0 and 100'),
    body('autoGradingSettings.questionTypes')
      .optional()
      .isObject()
      .withMessage('Question types settings must be an object'),
    body('autoGradingSettings.feedback')
      .optional()
      .isObject()
      .withMessage('Feedback settings must be an object'),
    body('autoGradingSettings.feedback.automatic')
      .optional()
      .isBoolean()
      .withMessage('Automatic feedback must be a boolean value'),
    body('autoGradingSettings.feedback.detailed')
      .optional()
      .isBoolean()
      .withMessage('Detailed feedback must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorAssessmentToolsController.configureAutoGrading
);

/**
 * @route POST /api/instructor/quizzes/auto-grading/:quizId/run
 * @desc Run auto-grading on quiz attempts
 * @access Private (Instructor)
 */
router.post('/auto-grading/:quizId/run',
  gradingLimit,
  [
    param('quizId')
      .isMongoId()
      .withMessage('Quiz ID must be a valid MongoDB ObjectId'),
    body('attemptIds')
      .optional()
      .isArray()
      .withMessage('Attempt IDs must be an array'),
    body('attemptIds.*')
      .optional()
      .isMongoId()
      .withMessage('Each attempt ID must be a valid MongoDB ObjectId'),
    body('gradingMode')
      .isIn(['standard', 'strict', 'lenient', 'ai_assisted'])
      .withMessage('Grading mode must be one of: standard, strict, lenient, ai_assisted'),
    body('overrideExisting')
      .optional()
      .isBoolean()
      .withMessage('Override existing must be a boolean value'),
    body('notifyStudents')
      .optional()
      .isBoolean()
      .withMessage('Notify students must be a boolean value'),
    body('publishResults')
      .optional()
      .isBoolean()
      .withMessage('Publish results must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorAssessmentToolsController.runAutoGrading
);

// Additional utility routes for assessment tools

/**
 * @route GET /api/instructor/assignments/plagiarism/reports/:reportId
 * @desc Get detailed plagiarism report
 * @access Private (Instructor)
 */
router.get('/plagiarism/reports/:reportId',
  plagiarismLimit,
  [
    param('reportId')
      .isMongoId()
      .withMessage('Report ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for detailed plagiarism report
      res.status(200).json({
        success: true,
        message: 'Detailed plagiarism report endpoint - to be implemented',
        data: {
          reportId: req.params.reportId,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve plagiarism report'
      });
    }
  }
);

/**
 * @route PUT /api/instructor/assignments/plagiarism/reports/:reportId/review
 * @desc Review and update plagiarism report status
 * @access Private (Instructor)
 */
router.put('/plagiarism/reports/:reportId/review',
  plagiarismLimit,
  [
    param('reportId')
      .isMongoId()
      .withMessage('Report ID must be a valid MongoDB ObjectId'),
    body('status')
      .isIn(['cleared', 'confirmed', 'needs_investigation'])
      .withMessage('Status must be one of: cleared, confirmed, needs_investigation'),
    body('notes')
      .optional()
      .isString()
      .isLength({ min: 10, max: 1000 })
      .withMessage('Notes must be between 10 and 1000 characters'),
    body('action')
      .optional()
      .isIn(['none', 'warning', 'resubmit', 'zero_grade', 'academic_misconduct'])
      .withMessage('Action must be one of: none, warning, resubmit, zero_grade, academic_misconduct')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for plagiarism report review
      res.status(200).json({
        success: true,
        message: 'Plagiarism report review endpoint - to be implemented',
        data: {
          reportId: req.params.reportId,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to review plagiarism report'
      });
    }
  }
);

/**
 * @route GET /api/instructor/quizzes/auto-grading/:quizId/results
 * @desc Get auto-grading results for a quiz
 * @access Private (Instructor)
 */
router.get('/auto-grading/:quizId/results',
  gradingLimit,
  [
    param('quizId')
      .isMongoId()
      .withMessage('Quiz ID must be a valid MongoDB ObjectId'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('status')
      .optional()
      .isIn(['graded', 'needs_review', 'manual_override'])
      .withMessage('Status must be one of: graded, needs_review, manual_override')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  async (req, res) => {
    try {
      // Placeholder for auto-grading results
      res.status(200).json({
        success: true,
        message: 'Auto-grading results endpoint - to be implemented',
        data: {
          quizId: req.params.quizId,
          status: 'pending_implementation'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve auto-grading results'
      });
    }
  }
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Instructor Assessment Tools Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in assessment tools routes',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;