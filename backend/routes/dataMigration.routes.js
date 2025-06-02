/**
 * Data Migration Routes
 * Provides endpoints for data migration operations
 */

const express = require('express');
const router = express.Router();
const dataMigrationController = require('../controllers/dataMigration.controller');
const { authJwt, multiLevelAccess } = require('../middleware');

// Migrate users to school structure
router.post(
  '/users-to-school',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataMigrationController.migrateUsersToSchool
);

// Migrate courses to school structure
router.post(
  '/courses-to-school',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataMigrationController.migrateCoursesToSchool
);

// Batch update school data
router.post(
  '/batch-update-school',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataMigrationController.batchUpdateSchool
);

// Migrate enrollments
router.post(
  '/enrollments',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataMigrationController.migrateEnrollments
);

// Validate data integrity
router.post(
  '/validate-integrity',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataMigrationController.validateDataIntegrity
);

module.exports = router;
