/**
 * Notification Routes
 * Provides endpoints for managing push notifications
 */

const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authJwt, multiLevelAccess } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromBody = (req) => {
  return req.body.schoolId;
};

// User notification endpoints
router.get(
  '/',
  [
    authJwt.verifyToken
  ],
  notificationController.getUserNotifications
);

router.put(
  '/:notificationId/read',
  [
    authJwt.verifyToken
  ],
  notificationController.markNotificationRead
);

router.put(
  '/read-all',
  [
    authJwt.verifyToken
  ],
  notificationController.markAllNotificationsRead
);

router.delete(
  '/:notificationId',
  [
    authJwt.verifyToken
  ],
  notificationController.deleteNotification
);

router.put(
  '/preferences',
  [
    authJwt.verifyToken
  ],
  notificationController.updateNotificationPreferences
);

// Admin notification endpoints
router.post(
  '/send/user',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  notificationController.sendUserNotification
);

router.post(
  '/send/bulk',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  notificationController.sendBulkNotifications
);

router.post(
  '/send/school',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin),
    multiLevelAccess.requireSameSchool(getSchoolIdFromBody)
  ],
  notificationController.sendSchoolNotification
);

router.post(
  '/send/course',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  notificationController.sendCourseNotification
);

module.exports = router;
