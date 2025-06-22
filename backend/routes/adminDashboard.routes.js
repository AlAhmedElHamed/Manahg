const express = require('express');
const router = express.Router();
const adminDashboardController = require('../controllers/adminDashboard.controller');
const authenticate = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');
const { caching } = require('../middleware');

/**
 * Admin Dashboard Routes
 * Implements Phase 1 Critical Dashboard APIs
 */

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get comprehensive admin dashboard statistics
 * @access  Private (Admin only)
 * @cache   5 minutes
 */
router.get('/stats', 
  authenticate,
  authorize(['admin', 'super_admin']),
  caching.cacheApiResponse(300, 'admin-dashboard-stats'), // 5 minutes cache
  adminDashboardController.getDashboardStats
);

/**
 * @route   GET /api/admin/dashboard/recent-activity
 * @desc    Get recent system activities with pagination and filtering
 * @access  Private (Admin only)
 * @cache   2 minutes
 */
router.get('/recent-activity',
  authenticate,
  authorize(['admin', 'super_admin']),
  caching.cacheApiResponse(120, 'admin-recent-activity'), // 2 minutes cache
  adminDashboardController.getRecentActivity
);

/**
 * @route   GET /api/admin/dashboard/system-health
 * @desc    Get comprehensive system health metrics
 * @access  Private (Admin only)
 * @cache   1 minute
 */
router.get('/system-health',
  authenticate,
  authorize(['admin', 'super_admin']),
  caching.cacheApiResponse(60, 'admin-system-health'), // 1 minute cache
  adminDashboardController.getSystemHealth
);

module.exports = router;