const express = require('express');
const router = express.Router();
const schoolController = require('../controllers/school.controller');
const schoolSubscriptionController = require('../controllers/schoolSubscription.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.id || req.params.schoolId;
};

// Helper function to extract teacher ID from request
const getTeacherIdFromParams = (req) => {
  return req.params.userId || req.params.teacherId;
};

// School routes
router.post(
  '/schools',
  [
    authJwt.verifyToken, 
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolController.createSchool
);

router.get(
  '/schools',
  [
    authJwt.verifyToken, 
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin),
    multiLevelAccess.allowCrossSchoolAccess()
  ],
  schoolController.getAllSchools
);

router.get(
  '/schools/:id',
  [
    authJwt.verifyToken, 
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  schoolController.getSchoolById
);

router.put(
  '/schools/:id',
  [
    authJwt.verifyToken, 
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  schoolController.updateSchool
);

router.delete(
  '/schools/:id',
  [
    authJwt.verifyToken, 
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolController.deleteSchool
);

// School teachers routes
router.get(
  '/schools/:id/teachers',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requireSchoolPermission('view:school:teachers', getSchoolIdFromParams)
  ],
  schoolController.getSchoolTeachers
);

router.post(
  '/schools/:id/teachers',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.canManageTeachers(getSchoolIdFromParams)
  ],
  schoolController.addTeacherToSchool
);

router.delete(
  '/schools/:id/teachers/:userId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.canManageTeachers(getSchoolIdFromParams),
    // Additional check to prevent primary admin removal by non-primary admins
    schoolAdminPermissions.isPrimaryAdmin(getSchoolIdFromParams)
  ],
  schoolController.removeTeacherFromSchool
);

// Teacher role and permissions management routes
router.put(
  '/schools/:id/teachers/:userId/role',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isPrimaryAdmin(getSchoolIdFromParams)
  ],
  schoolController.updateTeacherRole
);

router.put(
  '/schools/:id/teachers/:userId/permissions',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isPrimaryAdmin(getSchoolIdFromParams)
  ],
  schoolController.updateTeacherPermissions
);

// School students routes
router.get(
  '/schools/:id/students',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.hasResourcePermission('view:school:students', getSchoolIdFromParams)
  ],
  schoolController.getSchoolStudents
);

// School courses routes
router.get(
  '/schools/:id/courses',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.hasResourcePermission('view:school:courses', getSchoolIdFromParams)
  ],
  schoolController.getSchoolCourses
);

// School analytics routes
router.get(
  '/schools/:id/analytics',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.canViewAnalytics(getSchoolIdFromParams)
  ],
  schoolController.getSchoolAnalytics
);

// School subscription tier routes - Public endpoints
router.get(
  '/school-subscription-tiers',
  schoolSubscriptionController.getAllTiers
);

router.get(
  '/school-subscription-tiers/:id',
  schoolSubscriptionController.getTierById
);

// School subscription tier management - Admin only
router.post(
  '/school-subscription-tiers',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolSubscriptionController.createTier
);

router.put(
  '/school-subscription-tiers/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolSubscriptionController.updateTier
);

router.delete(
  '/school-subscription-tiers/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolSubscriptionController.deleteTier
);

// School subscription routes
router.get(
  '/schools/:schoolId/subscription',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  schoolSubscriptionController.getSchoolSubscription
);

router.post(
  '/schools/:schoolId/subscription',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.canManageSubscription(getSchoolIdFromParams)
  ],
  schoolSubscriptionController.createOrUpdateSubscription
);

router.put(
  '/schools/:schoolId/subscription/cancel',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isPrimaryAdmin(getSchoolIdFromParams)
  ],
  schoolSubscriptionController.cancelSubscription
);

router.post(
  '/schools/:schoolId/subscription/invoice',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolSubscriptionController.generateInvoice
);

router.put(
  '/schools/:schoolId/subscription/usage',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  schoolSubscriptionController.updateSubscriptionUsage
);

module.exports = router;
