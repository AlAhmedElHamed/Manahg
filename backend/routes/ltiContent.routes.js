/**
 * LTI Content Routes
 * Provides endpoints for managing LTI content items and collections
 */

const express = require('express');
const router = express.Router();
const ltiContentController = require('../controllers/ltiContent.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Content Item Routes
// Create LTI content item
router.post(
  '/items',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.createLtiContentItem
);

// Get LTI content items for a course
router.get(
  '/items/course/:courseId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.getLtiContentItemsForCourse
);

// Get LTI content items for a school
router.get(
  '/items/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.school_admin)
  ],
  ltiContentController.getLtiContentItemsForSchool
);

// Get LTI content item by ID
router.get(
  '/items/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.getLtiContentItemById
);

// Update LTI content item
router.put(
  '/items/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.updateLtiContentItem
);

// Delete LTI content item
router.delete(
  '/items/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.deleteLtiContentItem
);

// Collection Routes
// Create LTI content collection
router.post(
  '/collections',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.createLtiContentCollection
);

// Get LTI content collections for a school
router.get(
  '/collections/school/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.getLtiContentCollectionsForSchool
);

// Get LTI content collection by ID
router.get(
  '/collections/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.getLtiContentCollectionById
);

// Update LTI content collection
router.put(
  '/collections/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.updateLtiContentCollection
);

// Delete LTI content collection
router.delete(
  '/collections/:id',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.deleteLtiContentCollection
);

// Add content items to a collection
router.post(
  '/collections/:id/items',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.addContentItemsToCollection
);

// Remove content items from a collection
router.delete(
  '/collections/:id/items',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.removeContentItemsFromCollection
);

// Deep Linking
// Generate deep linking content items
router.post(
  '/deep-linking/items',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.teacher)
  ],
  ltiContentController.generateDeepLinkingItems
);

module.exports = router;
