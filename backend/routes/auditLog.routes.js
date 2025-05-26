const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLog.controller');
const { authenticateJWT, isAdmin } = require('../middleware/auth.middleware');

// All audit log routes require authentication and admin privileges
router.use(authenticateJWT);
router.use(isAdmin);

// Get all audit logs with pagination and filtering
router.get('/', auditLogController.getAllLogs);

// Get audit logs for a specific user
router.get('/user/:userId', auditLogController.getUserLogs);

// Get audit log statistics
router.get('/stats', auditLogController.getLogStats);

// Export audit logs as CSV
router.get('/export', auditLogController.exportLogs);

module.exports = router;
