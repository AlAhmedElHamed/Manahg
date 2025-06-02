const express = require('express');
const router = express.Router();
const userLevelController = require('../controllers/userLevel.controller');
const { authenticate, isAdmin, isInstructor } = require('../middleware/auth');

// Protected routes
router.use(authenticate);

// User level routes
router.get('/my/level', userLevelController.getMyLevel);
router.get('/my/xp-history', userLevelController.getXPHistory);
router.get('/my/level-history', userLevelController.getLevelHistory);
router.put('/my/preferences', userLevelController.updatePreferences);
router.put('/my/displayed-badges', userLevelController.updateDisplayedBadges);
router.post('/my/streak', userLevelController.updateStreak);

// Leaderboard routes
router.get('/leaderboard', userLevelController.getLeaderboard);

// Instructor/Admin routes
router.use(isInstructor);

router.get('/user/:userId', userLevelController.getUserLevel);
router.get('/user/:userId/xp-history', userLevelController.getXPHistory);
router.get('/user/:userId/level-history', userLevelController.getLevelHistory);

// Admin routes
router.use(isAdmin);

router.post('/add-xp', userLevelController.addXP);

module.exports = router;
