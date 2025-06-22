const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progress.controller');
const auth = require('../middleware/auth.middleware');

/**
 * Progress Routes
 * Handles all API routes related to student progress tracking
 */

// Initialize progress tracking for a student in a course
router.post('/initialize', auth, progressController.initializeProgress);

// Get progress for a student in a course
router.get('/course/:courseId', auth, progressController.getProgress);

// Mark a lesson as completed
router.post('/course/:courseId/lesson/:lessonId/complete', auth, progressController.completeLesson);

// Get progress statistics for a course (instructor view)
router.get('/course/:courseId/stats', auth, progressController.getCourseProgressStats);

// Get student progress for all courses (student dashboard)
router.get('/student', auth, progressController.getStudentProgress);

// Get achievements for a student in a course
router.get('/course/:courseId/achievements', auth, progressController.getAchievements);

// Add a quiz attempt to progress
router.post('/quiz-attempt', auth, progressController.addQuizAttempt);

// Generate a learning path for a student
router.get('/course/:courseId/learning-path', auth, progressController.generateLearningPath);

// Get learning path visualization data
router.get('/course/:courseId/learning-path-data', auth, progressController.getLearningPathData);

// Get user achievements (all courses)
router.get('/user/:userId/achievements', auth, progressController.getUserAchievements);

// Award an achievement to a user
router.post('/course/:courseId/award-achievement', auth, progressController.awardAchievement);

// Generate progress report for a user
router.get('/report', auth, progressController.generateProgressReport);

// Get detailed progress for a student
router.get('/detailed', auth, progressController.getDetailedProgress);

module.exports = router;
