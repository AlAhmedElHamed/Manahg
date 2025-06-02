const express = require('express');
const router = express.Router();
const gamificationController = require('../controllers/gamification.controller');
const { authenticate, authorize } = require('../middleware/auth');

/**
 * Gamification Routes
 */

// Get all badges
router.get(
  '/badges',
  authenticate,
  gamificationController.getAllBadges
);

// Get badges for a course
router.get(
  '/courses/:courseId/badges',
  authenticate,
  gamificationController.getCourseBadges
);

// Create a new badge
router.post(
  '/badges',
  authenticate,
  authorize(['instructor', 'admin']),
  gamificationController.createBadge
);

// Award a badge to a user
router.post(
  '/badges/award',
  authenticate,
  authorize(['instructor', 'admin']),
  gamificationController.awardBadge
);

// Award points to a user
router.post(
  '/points/award',
  authenticate,
  authorize(['instructor', 'admin']),
  gamificationController.awardPoints
);

// Get user badges
router.get(
  '/users/:userId/badges',
  authenticate,
  gamificationController.getUserBadges
);

// Get current user's badges
router.get(
  '/my-badges',
  authenticate,
  gamificationController.getUserBadges
);

// Get user points
router.get(
  '/users/:userId/points',
  authenticate,
  gamificationController.getUserPoints
);

// Get current user's points
router.get(
  '/my-points',
  authenticate,
  gamificationController.getUserPoints
);

// Get leaderboard
router.get(
  '/leaderboard',
  authenticate,
  gamificationController.getLeaderboard
);

module.exports = router;
