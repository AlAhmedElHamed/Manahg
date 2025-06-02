/**
 * LTI Provider Routes
 * Provides endpoints for LTI provider functionality
 */

const express = require('express');
const router = express.Router();
const ltiProviderController = require('../controllers/ltiProvider.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Management routes (protected)
// Create LTI provider
router.post(
  '/providers',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.createLtiProvider
);

// Get LTI providers for school
router.get(
  '/providers/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  ltiProviderController.getLtiProvidersForSchool
);

// Get LTI provider by ID
router.get(
  '/providers/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.getLtiProviderById
);

// Update LTI provider
router.put(
  '/providers/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.updateLtiProvider
);

// Delete LTI provider
router.delete(
  '/providers/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.deleteLtiProvider
);

// Add LTI deployment
router.post(
  '/providers/:id/deployments',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.addLtiDeployment
);

// Remove LTI deployment
router.delete(
  '/providers/:id/deployments/:deploymentId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.removeLtiDeployment
);

// Get LTI configuration
router.get(
  '/providers/:id/config',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.getLtiConfiguration
);

// Get available courses for LTI
router.get(
  '/courses',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiProviderController.getAvailableCoursesForLti
);

// LTI endpoints (public)
// Get JWKS
router.get(
  '/jwks',
  ltiProviderController.getJwks
);

// OIDC login initiation
router.post(
  '/login-initiation',
  ltiProviderController.oidcLoginInitiation
);

// LTI launch
router.post(
  '/launch',
  ltiProviderController.ltiLaunch
);

// LTI deep linking
router.post(
  '/deep-linking',
  [
    authJwt.verifyToken
  ],
  ltiProviderController.ltiDeepLinking
);

// Send grade passback
router.post(
  '/grade-passback',
  [
    authJwt.verifyToken
  ],
  ltiProviderController.sendGradePassback
);

module.exports = router;
