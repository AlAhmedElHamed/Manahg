const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const studentCertificatesController = require('../controllers/studentCertificates.controller');
const authMiddleware = require('../middleware/auth.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');
const auditMiddleware = require('../middleware/audit.middleware');

// Apply authentication to most routes (except verification)
const authenticatedRoutes = express.Router();
authenticatedRoutes.use(authMiddleware.authenticate);
authenticatedRoutes.use(authMiddleware.requireRole(['student']));
authenticatedRoutes.use(auditMiddleware.logRequest);

// ==================== AUTHENTICATED CERTIFICATE ROUTES ====================

/**
 * @route GET /api/student/certificates
 * @desc Get student certificates
 * @access Private (Student)
 */
authenticatedRoutes.get('/',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests for certificates, please try again later.'
  }),
  [
    query('type').optional().isIn(['all', 'course', 'quiz', 'achievement']).withMessage('Invalid certificate type'),
    query('status').optional().isIn(['all', 'active', 'expired']).withMessage('Invalid status'),
    query('courseId').optional().isMongoId().withMessage('Invalid course ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('sortBy').optional().isIn(['issueDate', 'title', 'expiryDate']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  studentCertificatesController.getCertificates
);

/**
 * @route GET /api/student/certificates/:certificateId
 * @desc Get certificate details
 * @access Private (Student)
 */
authenticatedRoutes.get('/:certificateId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: 'Too many requests for certificate details, please try again later.'
  }),
  [
    param('certificateId').isMongoId().withMessage('Invalid certificate ID')
  ],
  studentCertificatesController.getCertificateDetails
);

/**
 * @route GET /api/student/certificates/:certificateId/download
 * @desc Download certificate as PDF
 * @access Private (Student)
 */
authenticatedRoutes.get('/:certificateId/download',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50, // Lower limit for downloads
    message: 'Too many download requests, please try again later.'
  }),
  [
    param('certificateId').isMongoId().withMessage('Invalid certificate ID'),
    query('format').optional().isIn(['pdf', 'json', 'png']).withMessage('Invalid format')
  ],
  studentCertificatesController.downloadCertificate
);

/**
 * @route POST /api/student/certificates/:certificateId/share
 * @desc Share certificate on social media or via email
 * @access Private (Student)
 */
authenticatedRoutes.post('/:certificateId/share',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30, // Limited sharing requests
    message: 'Too many share requests, please try again later.'
  }),
  [
    param('certificateId').isMongoId().withMessage('Invalid certificate ID'),
    body('platform').isIn(['linkedin', 'twitter', 'facebook', 'email', 'whatsapp']).withMessage('Invalid platform'),
    body('recipients').optional().isArray().withMessage('Recipients must be an array'),
    body('recipients.*').optional().isEmail().withMessage('Invalid email address'),
    body('message').optional().isLength({ min: 1, max: 500 }).withMessage('Message must be between 1 and 500 characters')
  ],
  studentCertificatesController.shareCertificate
);

/**
 * @route GET /api/student/certificates/achievements/progress
 * @desc Get progress towards earning certificates and achievements
 * @access Private (Student)
 */
authenticatedRoutes.get('/achievements/progress',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests for achievement progress, please try again later.'
  }),
  [
    query('courseId').optional().isMongoId().withMessage('Invalid course ID')
  ],
  studentCertificatesController.getAchievementProgress
);

// ==================== PUBLIC CERTIFICATE ROUTES ====================

/**
 * @route GET /api/student/certificates/verify/:certificateId
 * @desc Verify certificate authenticity (Public route)
 * @access Public
 */
router.get('/verify/:certificateId',
  rateLimitMiddleware.createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200, // Higher limit for public verification
    message: 'Too many verification requests, please try again later.'
  }),
  [
    param('certificateId').isLength({ min: 8, max: 50 }).withMessage('Invalid certificate ID format')
  ],
  studentCertificatesController.verifyCertificate
);

// Mount authenticated routes
router.use('/', authenticatedRoutes);

module.exports = router;