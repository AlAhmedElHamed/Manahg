/**
 * Monitoring Routes
 * Provides endpoints for monitoring system performance and viewing logs
 */

const express = require('express');
const router = express.Router();
const monitoringController = require('../controllers/monitoring.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Get system health status
router.get(
  '/health',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  monitoringController.getSystemHealth
);

// Get usage statistics
router.get(
  '/stats',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  monitoringController.getUsageStatistics
);

// Get school usage statistics
router.get(
  '/stats/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  monitoringController.getSchoolUsageStatistics
);

// Get log entries
router.get(
  '/logs',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  monitoringController.getLogs
);

// Get API usage metrics
router.get(
  '/api-usage',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  monitoringController.getApiUsageMetrics
);

// Get error tracking metrics
router.get(
  '/errors',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  monitoringController.getErrorMetrics
);

// Get performance metrics
router.get(
  '/performance',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  monitoringController.getPerformanceMetrics
);

module.exports = router;
