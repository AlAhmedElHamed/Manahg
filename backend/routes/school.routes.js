const express = require('express');
const router = express.Router();
const schoolController = require('../controllers/school.controller');
const schoolSubscriptionController = require('../controllers/schoolSubscription.controller');
const { authJwt } = require('../middleware');

// School routes
router.post(
  '/schools',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolController.createSchool
);

router.get(
  '/schools',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolController.getAllSchools
);

router.get(
  '/schools/:id',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.getSchoolById
);

router.put(
  '/schools/:id',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.updateSchool
);

router.delete(
  '/schools/:id',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolController.deleteSchool
);

// School teachers routes
router.get(
  '/schools/:id/teachers',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.getSchoolTeachers
);

router.post(
  '/schools/:id/teachers',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.addTeacherToSchool
);

router.delete(
  '/schools/:id/teachers/:userId',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.removeTeacherFromSchool
);

// School students routes
router.get(
  '/schools/:id/students',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.getSchoolStudents
);

// School courses routes
router.get(
  '/schools/:id/courses',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.getSchoolCourses
);

// School analytics routes
router.get(
  '/schools/:id/analytics',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolController.getSchoolAnalytics
);

// School subscription tier routes
router.get(
  '/school-subscription-tiers',
  schoolSubscriptionController.getAllTiers
);

router.get(
  '/school-subscription-tiers/:id',
  schoolSubscriptionController.getTierById
);

router.post(
  '/school-subscription-tiers',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolSubscriptionController.createTier
);

router.put(
  '/school-subscription-tiers/:id',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolSubscriptionController.updateTier
);

router.delete(
  '/school-subscription-tiers/:id',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolSubscriptionController.deleteTier
);

// School subscription routes
router.get(
  '/schools/:schoolId/subscription',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolSubscriptionController.getSchoolSubscription
);

router.post(
  '/schools/:schoolId/subscription',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolSubscriptionController.createOrUpdateSubscription
);

router.put(
  '/schools/:schoolId/subscription/cancel',
  [authJwt.verifyToken, authJwt.isAdminOrSchoolAdmin],
  schoolSubscriptionController.cancelSubscription
);

router.post(
  '/schools/:schoolId/subscription/invoice',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolSubscriptionController.generateInvoice
);

router.put(
  '/schools/:schoolId/subscription/usage',
  [authJwt.verifyToken, authJwt.isAdmin],
  schoolSubscriptionController.updateSubscriptionUsage
);

module.exports = router;
