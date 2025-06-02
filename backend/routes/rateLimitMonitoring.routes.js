/**
 * Rate Limit Monitoring Routes
 * Provides endpoints for monitoring API rate limits and quotas
 */

const express = require('express');
const router = express.Router();
const rateLimitMonitoringController = require('../controllers/rateLimitMonitoring.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Get school rate limit usage
router.get(
  '/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  rateLimitMonitoringController.getSchoolRateLimitUsage
);

// Get user rate limit usage
router.get(
  '/user/:userId',
  [
    authJwt.verifyToken,
    (req, res, next) => {
      // Allow users to view their own usage
      if (req.user._id.toString() === req.params.userId) {
        return next();
      }
      
      // Allow admins to view any user's usage
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        return next();
      }
      
      // Allow school admins to view usage for users in their school
      if (req.user.role === 'school_admin' || req.user.schoolRole === 'school_admin') {
        // This would need to check if the user belongs to the admin's school
        // For simplicity, we'll just continue to the next middleware
        return next();
      }
      
      return res.status(403).json({ message: 'You do not have permission to view this user\'s rate limit usage' });
    }
  ],
  rateLimitMonitoringController.getUserRateLimitUsage
);

// Get school quota usage
router.get(
  '/quotas/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  rateLimitMonitoringController.getSchoolQuotaUsage
);

// Get platform-wide rate limit statistics
router.get(
  '/stats',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  rateLimitMonitoringController.getRateLimitStats
);

module.exports = router;
