const express = require('express');
const router = express.Router();
const contentVersionController = require('../controllers/content-version.controller');
const auth = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize') // Import as part of an object;

/**
 * Content Version Routes
 * All routes require authentication
 * Most routes require instructor or admin role
 */

// Create a new version
router.post(
  '/:contentType/:contentId',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.createVersion
);

// Get versions of content
router.get(
  '/:contentType/:contentId',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.getVersions
);

// Get a specific version
router.get(
  '/version/:versionId',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.getVersion
);

// Restore content to a specific version
router.post(
  '/restore/:versionId',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.restoreVersion
);

// Compare two versions
router.get(
  '/compare/:versionId1/:versionId2',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.compareVersions
);

// Publish a version
router.post(
  '/publish/:versionId',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.publishVersion
);

// Delete a version
router.delete(
  '/version/:versionId',
  auth,
  authorize(['instructor', 'admin']),
  contentVersionController.deleteVersion
);

module.exports = router;

