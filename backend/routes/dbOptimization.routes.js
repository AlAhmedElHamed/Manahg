/**
 * Database Optimization Routes
 * Provides endpoints for database performance management
 */

const express = require('express');
const router = express.Router();
const dbOptimizationController = require('../controllers/dbOptimization.controller');
const { authJwt, multiLevelAccess } = require('../middleware');

// Create optimized indexes
router.post(
  '/indexes',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dbOptimizationController.createOptimizedIndexes
);

// Analyze query performance
router.post(
  '/analyze-query',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dbOptimizationController.analyzeQueryPerformance
);

// Analyze collection indexes
router.get(
  '/analyze-indexes/:modelName',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dbOptimizationController.analyzeCollectionIndexes
);

// Analyze sharding potential
router.get(
  '/analyze-sharding',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dbOptimizationController.analyzeShardingPotential
);

// Analyze common queries
router.get(
  '/common-queries',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dbOptimizationController.analyzeCommonQueries
);

module.exports = router;
