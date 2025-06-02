/**
 * Predictive Analytics Routes
 * Provides endpoints for predictive analytics and machine learning features
 */

const express = require('express');
const router = express.Router();
const predictiveAnalyticsController = require('../controllers/predictiveAnalytics.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Course dropout risk assessment
router.get(
  '/dropout-risk/course/:courseId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  predictiveAnalyticsController.getCourseDropoutRisk
);

// Student risk assessment in a course
router.get(
  '/student-risk/:courseId/:studentId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  predictiveAnalyticsController.getStudentRiskAssessment
);

// Course completion predictions
router.get(
  '/completion-predictions/course/:courseId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  predictiveAnalyticsController.getCourseCompletionPredictions
);

// School-level enrollment predictions
router.get(
  '/enrollment-predictions/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  predictiveAnalyticsController.getSchoolEnrollmentPredictions
);

// School-level revenue predictions
router.get(
  '/revenue-predictions/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  predictiveAnalyticsController.getSchoolRevenuePredictions
);

// Course success factors analysis
router.get(
  '/success-factors/course/:courseId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  predictiveAnalyticsController.getCourseSuccessFactors
);

// Student learning path recommendations
router.get(
  '/learning-path-recommendations/student/:studentId',
  [
    authJwt.verifyToken
  ],
  predictiveAnalyticsController.getStudentLearningPathRecommendations
);

// School-level performance predictions
router.get(
  '/performance-predictions/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  predictiveAnalyticsController.getSchoolPerformancePredictions
);

module.exports = router;
