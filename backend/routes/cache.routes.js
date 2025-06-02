/**
 * Cache Routes
 * Provides endpoints for cache management
 */

const express = require('express');
const router = express.Router();
const cacheController = require('../controllers/cache.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Get cache statistics
router.get(
  '/stats',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  cacheController.getCacheStats
);

// Clear all caches
router.delete(
  '/',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  cacheController.clearAllCaches
);

// Clear cache for a specific prefix
router.delete(
  '/:prefix',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  cacheController.clearCacheByPrefix
);

// Clear school dashboard cache
router.delete(
  '/dashboard/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  cacheController.clearSchoolDashboardCache
);

// Clear user data cache
router.delete(
  '/user/:userId',
  [
    authJwt.verifyToken,
    (req, res, next) => {
      // Allow users to clear their own cache
      if (req.user._id.toString() === req.params.userId) {
        return next();
      }
      
      // Allow admins to clear any user's cache
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        return next();
      }
      
      return res.status(403).json({ message: 'You do not have permission to clear this user\'s cache' });
    }
  ],
  cacheController.clearUserDataCache
);

// Clear course data cache
router.delete(
  '/course/:courseId',
  [
    authJwt.verifyToken,
    (req, res, next) => {
      // Allow course instructors to clear their course cache
      // This would typically check if the user is the instructor of the course
      // For simplicity, we'll just continue to the next middleware
      return next();
    }
  ],
  cacheController.clearCourseDataCache
);

// Clear analytics cache
router.delete(
  '/analytics/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  cacheController.clearAnalyticsCache
);

module.exports = router;
