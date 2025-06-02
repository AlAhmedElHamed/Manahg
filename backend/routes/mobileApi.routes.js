/**
 * Mobile API Routes
 * Provides endpoints optimized for mobile applications
 */

const express = require('express');
const router = express.Router();
const mobileApiController = require('../controllers/mobileApi.controller');
const { authJwt, multiLevelAccess } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// School Management Mobile Endpoints
router.get(
  '/schools/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams)
  ],
  mobileApiController.getSchoolMobile
);

router.get(
  '/schools/:schoolId/courses',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams)
  ],
  mobileApiController.getCoursesMobile
);

router.get(
  '/courses/:courseId',
  [
    authJwt.verifyToken
  ],
  mobileApiController.getCourseMobile
);

router.get(
  '/profile',
  [
    authJwt.verifyToken
  ],
  mobileApiController.getUserProfileMobile
);

router.put(
  '/device-settings',
  [
    authJwt.verifyToken
  ],
  mobileApiController.updateDeviceSettings
);

// Push Notification System Endpoints
router.post(
  '/devices/register',
  [
    authJwt.verifyToken
  ],
  mobileApiController.registerDevice
);

router.post(
  '/devices/unregister',
  [
    authJwt.verifyToken
  ],
  mobileApiController.unregisterDevice
);

// Offline Data Synchronization
router.post(
  '/offline/data',
  [
    authJwt.verifyToken
  ],
  mobileApiController.getOfflineData
);

router.post(
  '/offline/sync',
  [
    authJwt.verifyToken
  ],
  mobileApiController.syncOfflineProgress
);

module.exports = router;
