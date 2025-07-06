const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const helpDocumentController = require('../controllers/helpDocument.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can manage help documents
const adminOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin']);
const allRoles = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin', 'instructor', 'student']);

/**
 * @route   GET /api/help
 * @desc    Get all help documents with filtering, pagination and search
 * @access  Private (All roles)
 */
router.get('/', allRoles, helpDocumentController.getHelpDocuments);

/**
 * @route   GET /api/help/categories
 * @desc    Get help categories
 * @access  Private (All roles)
 */
router.get('/categories', allRoles, helpDocumentController.getHelpCategories);

/**
 * @route   GET /api/help/search
 * @desc    Search help documents
 * @access  Private (All roles)
 */
router.get('/search', allRoles, helpDocumentController.searchHelpDocuments);

/**
 * @route   GET /api/help/featured
 * @desc    Get featured help documents
 * @access  Private (All roles)
 */
router.get('/featured', allRoles, helpDocumentController.getFeaturedDocuments);

/**
 * @route   GET /api/help/popular
 * @desc    Get popular help documents
 * @access  Private (All roles)
 */
router.get('/popular', allRoles, helpDocumentController.getPopularDocuments);

/**
 * @route   GET /api/help/:idOrSlug
 * @desc    Get help document by ID or slug
 * @access  Private (All roles)
 */
router.get('/:idOrSlug', allRoles, helpDocumentController.getHelpDocument);

/**
 * @route   POST /api/help
 * @desc    Create help document
 * @access  Private (Admin only)
 */
router.post('/', 
  adminOnly,
  [
    check('title').notEmpty().withMessage('Title is required'),
    check('content').notEmpty().withMessage('Content is required'),
    check('category').notEmpty().withMessage('Category is required')
      .isIn([
        'getting_started', 
        'account_management', 
        'course_creation', 
        'student_management', 
        'billing_and_payments', 
        'analytics_and_reporting', 
        'technical_support', 
        'platform_features', 
        'integrations', 
        'troubleshooting',
        'faq'
      ]).withMessage('Invalid category'),
    check('visibility').optional().isIn(['public', 'admin_only', 'school_admin_only', 'instructor_only'])
      .withMessage('Invalid visibility option'),
    check('status').optional().isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status option')
  ],
  helpDocumentController.createHelpDocument
);

/**
 * @route   PUT /api/help/:id
 * @desc    Update help document
 * @access  Private (Admin only)
 */
router.put('/:id', 
  adminOnly,
  [
    check('title').optional().notEmpty().withMessage('Title cannot be empty'),
    check('category').optional().isIn([
      'getting_started', 
      'account_management', 
      'course_creation', 
      'student_management', 
      'billing_and_payments', 
      'analytics_and_reporting', 
      'technical_support', 
      'platform_features', 
      'integrations', 
      'troubleshooting',
      'faq'
    ]).withMessage('Invalid category'),
    check('visibility').optional().isIn(['public', 'admin_only', 'school_admin_only', 'instructor_only'])
      .withMessage('Invalid visibility option'),
    check('status').optional().isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status option')
  ],
  helpDocumentController.updateHelpDocument
);

/**
 * @route   DELETE /api/help/:id
 * @desc    Delete help document
 * @access  Private (Admin only)
 */
router.delete('/:id', adminOnly, helpDocumentController.deleteHelpDocument);

/**
 * @route   POST /api/help/:id/helpful
 * @desc    Mark document as helpful
 * @access  Private (All roles)
 */
router.post('/:id/helpful', allRoles, helpDocumentController.markDocumentHelpful);

/**
 * @route   POST /api/help/:id/not-helpful
 * @desc    Mark document as not helpful
 * @access  Private (All roles)
 */
router.post('/:id/not-helpful', allRoles, helpDocumentController.markDocumentNotHelpful);

module.exports = router;
