const express = require('express');
const router = express.Router();
const userManagementController = require('../controllers/userManagement.controller');
const authenticate = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize');
const { caching } = require('../middleware');
const { body, param, query } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation.middleware');

/**
 * User Management Routes
 * Implements Phase 1 Critical User Management APIs
 */

/**
 * @route   GET /api/users
 * @desc    Get all users with filtering, sorting, and pagination
 * @access  Private (Admin, Super Admin)
 * @cache   5 minutes
 */
router.get('/',
  authenticate,
  authorize(['admin', 'super_admin']),
  caching.cacheApiResponse(300, 'users'),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('search').optional().isLength({ max: 100 }).withMessage('Search term too long'),
    query('role').optional().isIn(['student', 'instructor', 'admin', 'super_admin']).withMessage('Invalid role'),
    query('status').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
    query('school').optional().isMongoId().withMessage('Invalid school ID'),
    query('sortBy').optional().isIn(['name', 'email', 'createdAt', 'lastActivity']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Invalid sort order')
  ],
  handleValidationErrors,
  userManagementController.getAllUsers
);

/**
 * @route   GET /api/users/:userId/activity-logs
 * @desc    Get user activity logs
 * @access  Private (Admin, Super Admin)
 */
router.get('/:userId/activity-logs',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    param('userId').isMongoId().withMessage('Invalid user ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('action').optional().isLength({ max: 50 }).withMessage('Action filter too long'),
    query('startDate').optional().isISO8601().withMessage('Invalid start date'),
    query('endDate').optional().isISO8601().withMessage('Invalid end date')
  ],
  handleValidationErrors,
  userManagementController.getUserActivityLogs
);

/**
 * @route   POST /api/users/bulk-actions
 * @desc    Perform bulk actions on users
 * @access  Private (Admin, Super Admin)
 */
router.post('/bulk-actions',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    body('action').isIn(['activate', 'deactivate', 'delete', 'update_role', 'reset_password']).withMessage('Invalid action'),
    body('userIds').isArray({ min: 1 }).withMessage('User IDs must be a non-empty array'),
    body('userIds.*').isMongoId().withMessage('Each user ID must be valid'),
    body('newRole').optional().isIn(['student', 'instructor', 'admin']).withMessage('Invalid role')
  ],
  handleValidationErrors,
  userManagementController.bulkUserActions
);

/**
 * @route   GET /api/users/export
 * @desc    Export user data
 * @access  Private (Admin, Super Admin)
 */
router.get('/export',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    query('format').optional().isIn(['excel', 'csv']).withMessage('Invalid export format'),
    query('role').optional().isIn(['student', 'instructor', 'admin', 'super_admin']).withMessage('Invalid role'),
    query('status').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
    query('fields').optional().isString().withMessage('Fields must be a string')
  ],
  handleValidationErrors,
  userManagementController.exportUsers
);

/**
 * @route   GET /api/users/groups
 * @desc    Get user groups
 * @access  Private (Admin, Super Admin)
 */
router.get('/groups',
  authenticate,
  authorize(['admin', 'super_admin']),
  userManagementController.getUserGroups
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID with detailed information
 * @access  Private (Admin, Super Admin, Self)
 * @cache   10 minutes
 */
router.get('/:id',
  authenticate,
  authorize(['admin', 'super_admin'], { allowSelf: true }),
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    query('includeActivity').optional().isBoolean().withMessage('includeActivity must be boolean')
  ],
  handleValidationErrors,
  caching.cacheApiResponse(600, 'user-details'), // 10 minutes cache
  userManagementController.getUserById
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Admin, Super Admin)
 */
router.post('/',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['student', 'instructor', 'admin', 'affiliate', 'school_admin']).withMessage('Invalid role'),
    body('school').optional().isMongoId().withMessage('Invalid school ID'),
    body('permissions').optional().isArray().withMessage('Permissions must be an array')
  ],
  handleValidationErrors,
  userManagementController.createUser
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Admin, Super Admin, Self for limited fields)
 * @cache   Clear user cache
 */
router.put('/:id',
  authenticate,
  authorize(['admin', 'super_admin'], { allowSelf: true, selfLimitedFields: ['name', 'email', 'profile'] }),
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['student', 'instructor', 'admin', 'affiliate', 'school_admin']).withMessage('Invalid role'),
    body('school').optional().isMongoId().withMessage('Invalid school ID'),
    body('permissions').optional().isArray().withMessage('Permissions must be an array')
  ],
  handleValidationErrors,
  userManagementController.updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user (soft delete by default)
 * @access  Private (Admin, Super Admin)
 */
router.delete('/:id',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    query('permanent').optional().isBoolean().withMessage('permanent must be boolean')
  ],
  handleValidationErrors,
  userManagementController.deleteUser
);

/**
 * @route   POST /api/users/bulk
 * @desc    Bulk user operations
 * @access  Private (Admin, Super Admin)
 */
router.post('/bulk',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    body('operation').isIn(['updateRole', 'updateStatus', 'delete', 'assignSchool']).withMessage('Invalid bulk operation'),
    body('userIds').isArray({ min: 1 }).withMessage('userIds must be a non-empty array'),
    body('userIds.*').isMongoId().withMessage('All user IDs must be valid'),
    body('data').optional().isObject().withMessage('data must be an object')
  ],
  handleValidationErrors,
  userManagementController.bulkUserOperations
);

/**
 * @route   GET /api/users/:id/activity
 * @desc    Get user activity log
 * @access  Private (Admin, Super Admin)
 * @cache   5 minutes
 */
router.get('/:id/activity',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
  ],
  handleValidationErrors,
  caching.cacheApiResponse(300, 'user-activity'), // 5 minutes cache
  async (req, res) => {
    // This would be implemented as a separate method in the controller
    res.json({ success: true, data: { activities: [] } });
  }
);

/**
 * @route   POST /api/users/:id/reset-password
 * @desc    Reset user password (admin action)
 * @access  Private (Admin, Super Admin)
 */
router.post('/:id/reset-password',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('sendEmail').optional().isBoolean().withMessage('sendEmail must be boolean')
  ],
  handleValidationErrors,
  async (req, res) => {
    // This would be implemented as a separate method in the controller
    res.json({ success: true, message: 'Password reset successfully' });
  }
);

/**
 * @route   POST /api/users/:id/impersonate
 * @desc    Impersonate user (super admin only)
 * @access  Private (Super Admin)
 */
router.post('/:id/impersonate',
  authenticate,
  authorize(['super_admin']),
  [
    param('id').isMongoId().withMessage('Invalid user ID')
  ],
  handleValidationErrors,
  async (req, res) => {
    // This would be implemented as a separate method in the controller
    res.json({ success: true, message: 'Impersonation started', token: 'impersonation_token' });
  }
);

/**
 * @route   GET /api/users/export
 * @desc    Export users data
 * @access  Private (Admin, Super Admin)
 */
router.get('/export',
  authenticate,
  authorize(['admin', 'super_admin']),
  [
    query('format').optional().isIn(['csv', 'xlsx', 'json']).withMessage('Invalid export format'),
    query('role').optional().isIn(['student', 'instructor', 'admin', 'affiliate', 'school_admin']).withMessage('Invalid role filter')
  ],
  handleValidationErrors,
  async (req, res) => {
    // This would be implemented as a separate method in the controller
    res.json({ success: true, message: 'Export initiated', downloadUrl: '/downloads/users-export.csv' });
  }
);

module.exports = router;