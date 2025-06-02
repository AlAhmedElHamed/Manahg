/**
 * Custom Reports Routes
 * Provides endpoints for generating and managing custom reports
 */

const express = require('express');
const router = express.Router();
const customReportsController = require('../controllers/customReports.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Generate a custom report for a course
router.post(
  '/course/:courseId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  customReportsController.generateCustomReport
);

// Get available report options
router.get(
  '/options',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  customReportsController.getReportOptions
);

// Get learning patterns report
router.get(
  '/learning-patterns/:courseId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  customReportsController.getLearningPatterns
);

// Get revenue analytics report
router.get(
  '/revenue/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  customReportsController.getRevenueAnalytics
);

// School-level custom reports
router.post(
  '/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  customReportsController.generateSchoolReport
);

// Save a report template
router.post(
  '/templates',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  customReportsController.saveReportTemplate
);

// Get user's report templates
router.get(
  '/templates',
  [
    authJwt.verifyToken
  ],
  customReportsController.getUserReportTemplates
);

// Get a specific report template
router.get(
  '/templates/:templateId',
  [
    authJwt.verifyToken
  ],
  customReportsController.getReportTemplate
);

// Update a report template
router.put(
  '/templates/:templateId',
  [
    authJwt.verifyToken
  ],
  customReportsController.updateReportTemplate
);

// Delete a report template
router.delete(
  '/templates/:templateId',
  [
    authJwt.verifyToken
  ],
  customReportsController.deleteReportTemplate
);

// Schedule a recurring report
router.post(
  '/schedule',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  customReportsController.scheduleReport
);

// Get user's scheduled reports
router.get(
  '/schedule',
  [
    authJwt.verifyToken
  ],
  customReportsController.getUserScheduledReports
);

// Update a scheduled report
router.put(
  '/schedule/:scheduleId',
  [
    authJwt.verifyToken
  ],
  customReportsController.updateScheduledReport
);

// Delete a scheduled report
router.delete(
  '/schedule/:scheduleId',
  [
    authJwt.verifyToken
  ],
  customReportsController.deleteScheduledReport
);

module.exports = router;
