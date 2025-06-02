const express = require('express');
const router = express.Router();
const auditController = require('../controllers/audit.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/audit
 * @desc    Get audit logs with filtering
 * @access  Private
 */
router.get('/', authenticate, authorize(PERMISSIONS.VIEW_AUDIT_LOGS), auditController.getAuditLogs);

/**
 * @route   GET /api/audit/:id
 * @desc    Get a single audit log by ID
 * @access  Private
 */
router.get('/:id', authenticate, authorize(PERMISSIONS.VIEW_AUDIT_LOGS), auditController.getAuditLog);

/**
 * @route   GET /api/audit/export
 * @desc    Export audit logs
 * @access  Private
 */
router.get('/export', authenticate, authorize(PERMISSIONS.VIEW_AUDIT_LOGS), auditController.exportAuditLogs);

/**
 * @route   GET /api/audit/stats
 * @desc    Get audit log statistics
 * @access  Private
 */
router.get('/stats', authenticate, authorize(PERMISSIONS.VIEW_AUDIT_LOGS), auditController.getAuditStats);

/**
 * @route   POST /api/audit
 * @desc    Create an audit log entry
 * @access  Private
 */
router.post('/', authenticate, auditController.createAuditLog);

module.exports = router;

