const express = require('express');
const router = express.Router();
const roleController = require('../controllers/role.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/roles
 * @desc    Get all roles
 * @access  Private
 */
router.get('/', authenticate, roleController.getRoles);

/**
 * @route   GET /api/roles/:id
 * @desc    Get a role by ID
 * @access  Private
 */
router.get('/:id', authenticate, roleController.getRole);

/**
 * @route   POST /api/roles
 * @desc    Create a new role
 * @access  Private
 */
router.post('/', authenticate, authorize(PERMISSIONS.MANAGE_ROLES), roleController.createRole);

/**
 * @route   PUT /api/roles/:id
 * @desc    Update a role
 * @access  Private
 */
router.put('/:id', authenticate, authorize(PERMISSIONS.MANAGE_ROLES), roleController.updateRole);

/**
 * @route   DELETE /api/roles/:id
 * @desc    Delete a role
 * @access  Private
 */
router.delete('/:id', authenticate, authorize(PERMISSIONS.MANAGE_ROLES), roleController.deleteRole);

module.exports = router;

