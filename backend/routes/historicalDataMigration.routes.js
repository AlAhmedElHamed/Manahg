/**
 * Historical Data Migration Routes
 * Provides endpoints for historical data migration operations
 */

const express = require('express');
const router = express.Router();
const historicalDataMigrationController = require('../controllers/historicalDataMigration.controller');
const { authJwt, multiLevelAccess } = require('../middleware');

// Migrate legacy data to new schema
router.post(
  '/legacy-data',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  historicalDataMigrationController.migrateLegacyData
);

// Archive historical data
router.post(
  '/archive',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  historicalDataMigrationController.archiveHistoricalData
);

// Migrate data to new collection
router.post(
  '/new-collection',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  historicalDataMigrationController.migrateToNewCollection
);

// Consolidate historical data
router.post(
  '/consolidate',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  historicalDataMigrationController.consolidateHistoricalData
);

module.exports = router;
