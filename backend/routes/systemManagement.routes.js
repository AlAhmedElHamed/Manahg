/**
 * System Management Routes
 * Routes for performance monitoring, security audits, and documentation generation
 */

const express = require('express');
const router = express.Router();
const systemManagementController = require('../controllers/systemManagement.controller');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const rateLimit = require('express-rate-limit');

// Rate limiting for system management endpoints
const systemManagementLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 requests per windowMs
  message: {
    success: false,
    message: 'Too many system management requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// More restrictive rate limiting for resource-intensive operations
const intensiveOperationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 requests per hour
  message: {
    success: false,
    message: 'Too many intensive operations, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to all routes
router.use(systemManagementLimiter);

// Middleware to ensure only administrators can access these routes
const adminOnly = [auth, roleAuth(['admin', 'superadmin'])];

// Performance Monitoring Routes

/**
 * @route   GET /api/system-management/performance/metrics
 * @desc    Get performance metrics and statistics
 * @access  Admin only
 * @query   {string} timeframe - Time period for metrics (1h, 6h, 24h, 7d)
 * @query   {boolean} includeSystemMetrics - Include system resource metrics
 */
router.get('/performance/metrics', adminOnly, systemManagementController.getPerformanceMetrics);

/**
 * @route   POST /api/system-management/performance/benchmarks
 * @desc    Run performance benchmarks
 * @access  Admin only
 * @body    {array} benchmarkTypes - Types of benchmarks to run
 */
router.post('/performance/benchmarks', 
  [...adminOnly, intensiveOperationLimiter], 
  systemManagementController.runPerformanceBenchmarks
);

/**
 * @route   GET /api/system-management/maintenance
 * @desc    Get maintenance status
 * @access  Admin only
 */
router.get('/maintenance', adminOnly, systemManagementController.getMaintenanceStatus);

/**
 * @route   POST /api/system-management/maintenance
 * @desc    Set maintenance mode
 * @access  Admin only
 * @body    {boolean} enabled - Enable/disable maintenance mode
 * @body    {string} message - Maintenance message
 * @body    {string} estimatedDuration - Estimated maintenance duration
 */
router.post('/maintenance', adminOnly, systemManagementController.setMaintenanceMode);

/**
 * @route   GET /api/system-management/backup
 * @desc    Get backup status
 * @access  Admin only
 */
router.get('/backup', adminOnly, systemManagementController.getBackupStatus);

/**
 * @route   POST /api/system-management/backup
 * @desc    Create backup
 * @access  Admin only
 * @body    {string} type - Backup type (full, database, files)
 * @body    {boolean} compress - Whether to compress backup
 */
router.post('/backup', [...adminOnly, intensiveOperationLimiter], systemManagementController.createBackup);

/**
 * @route   GET /api/system-management/logs
 * @desc    Get system logs
 * @access  Admin only
 * @query   {string} level - Log level filter
 * @query   {string} source - Log source filter
 * @query   {string} startDate - Start date for logs
 * @query   {string} endDate - End date for logs
 * @query   {number} page - Page number
 * @query   {number} limit - Items per page
 */
router.get('/logs', adminOnly, systemManagementController.getSystemLogs);

/**
 * @route   GET /api/system-management/health-check
 * @desc    Perform system health check
 * @access  Admin only
 */
router.get('/health-check', adminOnly, systemManagementController.performHealthCheck);

/**
 * @route   GET /api/system-management/performance/export
 * @desc    Export performance data
 * @access  Admin only
 * @query   {string} format - Export format (json, csv)
 * @query   {string} timeframe - Time period for data export
 */
router.get('/performance/export', adminOnly, systemManagementController.exportPerformanceData);

// Security Audit Routes

/**
 * @route   POST /api/system-management/security/audit
 * @desc    Run comprehensive security audit
 * @access  Admin only
 * @body    {string} auditType - Type of audit (basic, comprehensive, custom)
 * @body    {boolean} includeVulnerabilityScans - Include vulnerability scanning
 */
router.post('/security/audit', 
  [...adminOnly, intensiveOperationLimiter], 
  systemManagementController.runSecurityAudit
);

/**
 * @route   GET /api/system-management/security/monitoring
 * @desc    Get security monitoring data
 * @access  Admin only
 * @query   {string} timeframe - Time period for monitoring data
 * @query   {boolean} includeThreats - Include threat analysis
 */
router.get('/security/monitoring', adminOnly, systemManagementController.getSecurityMonitoring);

// Documentation Generation Routes

/**
 * @route   POST /api/system-management/documentation/api
 * @desc    Generate API documentation
 * @access  Admin only
 */
router.post('/documentation/api', 
  [...adminOnly, intensiveOperationLimiter], 
  systemManagementController.generateApiDocumentation
);

/**
 * @route   POST /api/system-management/documentation/training
 * @desc    Generate user training materials
 * @access  Admin only
 */
router.post('/documentation/training', 
  [...adminOnly, intensiveOperationLimiter], 
  systemManagementController.generateTrainingMaterials
);

/**
 * @route   PUT /api/system-management/documentation/update
 * @desc    Update all documentation
 * @access  Admin only
 */
router.put('/documentation/update', 
  [...adminOnly, intensiveOperationLimiter], 
  systemManagementController.updateDocumentation
);

// System Health Overview

/**
 * @route   GET /api/system-management/health
 * @desc    Get comprehensive system health overview
 * @access  Admin only
 */
router.get('/health', adminOnly, systemManagementController.getSystemHealth);

// Error handling middleware for system management routes
router.use((error, req, res, next) => {
  console.error('System Management Route Error:', error);
  
  // Log the error with context
  const logger = require('../utils/logger');
  logger.error('System management route error', {
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id,
    ip: req.ip
  });

  // Return appropriate error response
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }

  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized access'
    });
  }

  if (error.name === 'ForbiddenError') {
    return res.status(403).json({
      success: false,
      message: 'Insufficient permissions'
    });
  }

  // Default server error
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;