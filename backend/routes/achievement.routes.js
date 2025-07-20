const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievement.controller');
const auth = require('../middleware/auth');

// Public routes
router.get('/', achievementController.getAllAchievements);
router.get('/:id', achievementController.getAchievement);

// Protected routes
router.use(auth);

// User achievement routes
router.get('/user/:userId', achievementController.getUserAchievements);
router.get('/my/achievements', achievementController.getMyAchievements);
router.post('/check', achievementController.checkAchievements);
router.put('/view/:achievementId', achievementController.markAchievementViewed);

// Admin routes
router.use(isAdmin);

router.post('/', achievementController.uploadBadgeImage, achievementController.createAchievement);
router.put('/:id', achievementController.uploadBadgeImage, achievementController.updateAchievement);
router.delete('/:id', achievementController.deleteAchievement);
router.post('/award', achievementController.awardAchievement);
router.post('/progress', achievementController.updateAchievementProgress);

module.exports = router;
