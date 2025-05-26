const express = require('express');
const router = express.Router();
const versionController = require('../controllers/version.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/versions/:contentId
 * @desc    Get all versions for a content item
 * @access  Private
 */
router.get('/:contentId', auth, versionController.getVersions);

/**
 * @route   GET /api/versions/:contentId/:versionNumber
 * @desc    Get a specific version
 * @access  Private
 */
router.get('/:contentId/:versionNumber', auth, versionController.getVersion);

/**
 * @route   POST /api/versions/:contentId
 * @desc    Create a new version
 * @access  Private
 */
router.post('/:contentId', auth, versionController.createVersion);

/**
 * @route   POST /api/versions/:contentId/:versionNumber/publish
 * @desc    Publish a version
 * @access  Private (requires publish permission)
 */
router.post('/:contentId/:versionNumber/publish', auth, versionController.publishVersion);

/**
 * @route   POST /api/versions/:contentId/:versionNumber/schedule
 * @desc    Schedule a version for publication
 * @access  Private (requires publish permission)
 */
router.post('/:contentId/:versionNumber/schedule', auth, versionController.scheduleVersion);

/**
 * @route   POST /api/versions/:contentId/:versionNumber/rollback
 * @desc    Rollback to a previous version
 * @access  Private (requires publish permission)
 */
router.post('/:contentId/:versionNumber/rollback', auth, versionController.rollbackVersion);

/**
 * @route   GET /api/versions/:contentId/compare
 * @desc    Compare two versions
 * @access  Private
 */
router.get('/:contentId/compare', auth, versionController.compareVersions);

/**
 * @route   DELETE /api/versions/:contentId/:versionNumber
 * @desc    Delete a draft version
 * @access  Private (requires admin permission)
 */
router.delete('/:contentId/:versionNumber', auth, versionController.deleteVersion);

module.exports = router;
