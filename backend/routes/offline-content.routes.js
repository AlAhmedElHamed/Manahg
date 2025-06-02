const express = require('express');
const router = express.Router();
const offlineContentController = require('../controllers/offline-content.controller');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/check-role'); // Import the specific function

/**
 * @route   POST /api/offline-content/request
 * @desc    Request content to be packaged for offline access
 * @access  Private (Student)
 */
router.post('/request', auth, checkRole(['student', 'user']), offlineContentController.requestOfflineContent);

/**
 * @route   GET /api/offline-content/status/:offlineContentId
 * @desc    Get offline content status
 * @access  Private (Student)
 */
router.get('/status/:offlineContentId', auth, checkRole(['student', 'user']), offlineContentController.getOfflineContentStatus);

/**
 * @route   GET /api/offline-content/user
 * @desc    Get all offline content for a user
 * @access  Private (Student)
 */
router.get('/user', auth, checkRole(['student', 'user']), offlineContentController.getUserOfflineContent);

/**
 * @route   GET /api/offline-content/course/:courseId
 * @desc    Get offline content for a specific course
 * @access  Private (Student)
 */
router.get('/course/:courseId', auth, checkRole(['student', 'user']), offlineContentController.getCourseOfflineContent);

/**
 * @route   GET /api/offline-content/download/:offlineContentId
 * @desc    Download offline content package
 * @access  Private (Student)
 */
router.get('/download/:offlineContentId', auth, checkRole(['student', 'user']), offlineContentController.downloadOfflineContent);

/**
 * @route   DELETE /api/offline-content/:offlineContentId
 * @desc    Delete offline content
 * @access  Private (Student)
 */
router.delete('/:offlineContentId', auth, checkRole(['student', 'user']), offlineContentController.deleteOfflineContent);

/**
 * @route   POST /api/offline-content/sync
 * @desc    Sync offline progress
 * @access  Private (Student)
 */
router.post('/sync', auth, checkRole(['student', 'user']), offlineContentController.syncOfflineProgress);

/**
 * @route   GET /api/offline-content/storage
 * @desc    Get storage usage and quota
 * @access  Private (Student)
 */
router.get('/storage', auth, checkRole(['student', 'user']), offlineContentController.getStorageInfo);

module.exports = router;
