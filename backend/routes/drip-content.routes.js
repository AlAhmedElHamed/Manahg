const express = require('express');
const router = express.Router();
const dripContentController = require('../controllers/drip-content.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

// Module scheduling routes
router.put('/courses/:courseId/modules/:moduleId/schedule', authenticate, dripContentController.updateModuleSchedule);

// Lesson scheduling routes
router.put('/courses/:courseId/modules/:moduleId/lessons/:lessonId/schedule', authenticate, dripContentController.updateLessonSchedule);

// Student notification routes
router.post('/courses/:courseId/notifications/schedule', authenticate, dripContentController.scheduleContentNotifications);
router.get('/courses/:courseId/notifications', authenticate, dripContentController.getScheduledNotifications);
router.delete('/courses/:courseId/notifications/:notificationId', authenticate, dripContentController.deleteScheduledNotification);

module.exports = router;

