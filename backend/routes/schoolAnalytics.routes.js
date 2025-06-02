/**
 * School Analytics Routes
 * Provides endpoints for accessing school-level analytics data
 */

const express = require('express');
const router = express.Router();
const schoolAnalyticsController = require('../controllers/schoolAnalytics.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// School overview analytics
router.get(
  '/overview/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  schoolAnalyticsController.getSchoolOverview
);

// Student analytics
router.get(
  '/students/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  schoolAnalyticsController.getStudentAnalytics
);

// Course analytics
router.get(
  '/courses/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  schoolAnalyticsController.getCourseAnalytics
);

// Engagement analytics
router.get(
  '/engagement/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  schoolAnalyticsController.getEngagementAnalytics
);

module.exports = router;
