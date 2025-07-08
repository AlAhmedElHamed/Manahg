/**
 * Super Admin Dashboard Routes
 * Handles routing for platform-wide system administration
 */

const express = require('express');
const router = express.Router();
const superAdminDashboardController = require('../controllers/superAdminDashboard.controller');
const { authenticateToken } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/authorization');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Apply super admin authorization to all routes
router.use(authorizeRoles(['superadmin']));

/**
 * @route   GET /api/superadmin/dashboard
 * @desc    Get super admin dashboard overview
 * @access  Private (Super Admin)
 */
router.get('/dashboard', superAdminDashboardController.getDashboard);

/**
 * @route   GET /api/superadmin/dashboard/platform-stats
 * @desc    Get platform-wide statistics with time period filtering
 * @access  Private (Super Admin)
 */
router.get('/dashboard/platform-stats', superAdminDashboardController.getPlatformStats);

/**
 * @route   GET /api/superadmin/dashboard/system-health
 * @desc    Get system health monitoring data
 * @access  Private (Super Admin)
 */
router.get('/dashboard/system-health', superAdminDashboardController.getSystemHealth);

/**
 * @route   GET /api/superadmin/dashboard/security-alerts
 * @desc    Get security alerts and monitoring data
 * @access  Private (Super Admin)
 */
router.get('/dashboard/security-alerts', superAdminDashboardController.getSecurityAlerts);

/**
 * @route   GET /api/superadmin/tenants
 * @desc    Get tenant management data with filtering and pagination
 * @access  Private (Super Admin)
 */
router.get('/tenants', superAdminDashboardController.getTenantManagement);

module.exports = router;