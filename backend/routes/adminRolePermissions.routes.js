const express = require('express');
const router = express.Router();
const adminRolePermissionsController = require('../controllers/adminRolePermissions.controller');
const { authenticateToken, requireRole } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const { body, param, query } = require('express-validator');

// Apply authentication and admin role requirement to all routes
router.use(authenticateToken);
router.use(requireRole(['admin', 'super_admin']));

/**
 * @route GET /api/admin/roles/permissions
 * @desc Get detailed permission management
 * @access Admin
 */
router.get('/permissions',
  [
    query('roleId').optional().isMongoId().withMessage('Invalid role ID'),
    query('userId').optional().isMongoId().withMessage('Invalid user ID'),
    query('includeInherited').optional().isBoolean().withMessage('includeInherited must be boolean')
  ],
  validateRequest,
  adminRolePermissionsController.getDetailedPermissions
);

/**
 * @route PUT /api/admin/roles/:roleId/permissions
 * @desc Update role permissions
 * @access Admin
 */
router.put('/:roleId/permissions',
  [
    param('roleId').isMongoId().withMessage('Invalid role ID'),
    body('permissionIds')
      .isArray({ min: 0 })
      .withMessage('Permission IDs must be an array'),
    body('permissionIds.*')
      .isMongoId()
      .withMessage('Each permission ID must be valid'),
    body('action')
      .optional()
      .isIn(['replace', 'add', 'remove'])
      .withMessage('Action must be replace, add, or remove')
  ],
  validateRequest,
  adminRolePermissionsController.updateRolePermissions
);

/**
 * @route PUT /api/admin/users/:userId/permissions
 * @desc Update user permissions
 * @access Admin
 */
router.put('/users/:userId/permissions',
  [
    param('userId').isMongoId().withMessage('Invalid user ID'),
    body('permissionIds')
      .isArray({ min: 0 })
      .withMessage('Permission IDs must be an array'),
    body('permissionIds.*')
      .isMongoId()
      .withMessage('Each permission ID must be valid'),
    body('action')
      .optional()
      .isIn(['replace', 'add', 'remove'])
      .withMessage('Action must be replace, add, or remove')
  ],
  validateRequest,
  adminRolePermissionsController.updateUserPermissions
);

/**
 * @route GET /api/admin/roles/:roleId/inheritance
 * @desc Get permission inheritance tree
 * @access Admin
 */
router.get('/:roleId/inheritance',
  [
    param('roleId').isMongoId().withMessage('Invalid role ID')
  ],
  validateRequest,
  adminRolePermissionsController.getPermissionInheritance
);

/**
 * @route POST /api/admin/permissions
 * @desc Create new permission
 * @access Admin
 */
router.post('/permissions',
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Permission name must be 2-100 characters'),
    body('description')
      .trim()
      .isLength({ min: 5, max: 500 })
      .withMessage('Description must be 5-500 characters'),
    body('category')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Category must be 2-50 characters'),
    body('resource')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Resource must be 2-50 characters'),
    body('action')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Action must be 2-50 characters'),
    body('conditions')
      .optional()
      .isObject()
      .withMessage('Conditions must be an object')
  ],
  validateRequest,
  adminRolePermissionsController.createPermission
);

/**
 * @route POST /api/admin/permissions/bulk
 * @desc Bulk permission operations
 * @access Admin
 */
router.post('/permissions/bulk',
  [
    body('action')
      .isIn(['assign_to_roles', 'assign_to_users', 'delete_permissions'])
      .withMessage('Invalid bulk action'),
    body('permissionIds')
      .isArray({ min: 1 })
      .withMessage('Permission IDs must be a non-empty array'),
    body('permissionIds.*')
      .isMongoId()
      .withMessage('Each permission ID must be valid'),
    body('targetRoleIds')
      .optional()
      .isArray()
      .withMessage('Target role IDs must be an array'),
    body('targetRoleIds.*')
      .optional()
      .isMongoId()
      .withMessage('Each target role ID must be valid'),
    body('targetUserIds')
      .optional()
      .isArray()
      .withMessage('Target user IDs must be an array'),
    body('targetUserIds.*')
      .optional()
      .isMongoId()
      .withMessage('Each target user ID must be valid')
  ],
  validateRequest,
  adminRolePermissionsController.bulkPermissionOperations
);

module.exports = router;