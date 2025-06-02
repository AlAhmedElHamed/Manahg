const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLog.controller');
const authenticate = require('../middleware/auth'); // Use the standard auth middleware
const { authorize } = require('../middleware/authorize'); // Use the standard authorize middleware
const { PERMISSIONS } = require('../models/user.model');

// All audit log routes require authentication and admin privileges
router.use(authenticate);
router.use((req, res, next) => {
  // Check if user is admin
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' });
  }
});

// Get all audit logs with pagination and filtering
router.get('/', auditLogController.getAllLogs);

// Get audit logs for a specific user
router.get('/user/:userId', auditLogController.getUserLogs);

// Get audit log statistics
router.get('/stats', auditLogController.getLogStats);

// Export audit logs as CSV
router.get('/export', auditLogController.exportLogs);

module.exports = router;
