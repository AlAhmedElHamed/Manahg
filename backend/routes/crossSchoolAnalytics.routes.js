/**
 * Cross-School Analytics Routes
 * Provides endpoints for comparing analytics data across multiple schools
 */

const express = require('express');
const router = express.Router();
const crossSchoolAnalyticsController = require('../controllers/crossSchoolAnalytics.controller');
const { authJwt, multiLevelAccess } = require('../middleware');

// All cross-school analytics endpoints require platform admin access
router.use(
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.platform_admin)
  ]
);

// Comparative overview across schools
router.post(
  '/comparative-overview',
  crossSchoolAnalyticsController.getComparativeOverview
);

// Engagement comparison across schools
router.post(
  '/engagement-comparison',
  crossSchoolAnalyticsController.getEngagementComparison
);

// Course performance comparison across schools
router.post(
  '/course-performance',
  crossSchoolAnalyticsController.getCoursePerformanceComparison
);

// Growth trends comparison across schools
router.post(
  '/growth-trends',
  crossSchoolAnalyticsController.getGrowthTrendsComparison
);

module.exports = router;
