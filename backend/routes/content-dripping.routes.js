const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const auth = require('../middleware/auth');
const { hasRole } = require('../middleware/role-check'); // Import the specific function
const ContentDrippingController = require('../controllers/content-dripping.controller');

/**
 * Content Dripping Routes
 * 
 * API endpoints for managing content dripping schedules and content availability.
 */

/**
 * @route   GET /api/content-dripping
 * @desc    Get content dripping overview
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Content Dripping API',
    endpoints: [
      '/courses/:courseId/schedule',
      '/courses/:courseId/rules',
      '/courses/:courseId/available',
      '/courses/:courseId/release',
      '/courses/:courseId/process'
    ],
    contentDrippingEnabled: true,
    version: '1.0.0'
  });
});

// @route   GET /api/content-dripping/courses/:courseId/schedule
// @desc    Get content drip schedule for a course
// @access  Private (Instructor, Admin)
router.get(
  '/courses/:courseId/schedule',
  auth,
  hasRole(['instructor', 'admin']),
  ContentDrippingController.getSchedule
);

// @route   POST /api/content-dripping/courses/:courseId/schedule
// @desc    Create or update content drip schedule for a course
// @access  Private (Instructor, Admin)
router.post(
  '/courses/:courseId/schedule',
  auth,
  hasRole(['instructor', 'admin']),
  [
    check('enabled', 'Enabled status is required').isBoolean(),
    check('defaultReleaseType', 'Default release type is required').isIn([
      'enrollment', 'fixed-date', 'sequential', 'day-of-week', 'completion'
    ]),
    check('defaultSequentialDelay', 'Default sequential delay must be a positive number').optional().isInt({ min: 1 })
  ],
  ContentDrippingController.createOrUpdateSchedule
);

// @route   POST /api/content-dripping/courses/:courseId/rules
// @desc    Add a drip rule to a course schedule
// @access  Private (Instructor, Admin)
router.post(
  '/courses/:courseId/rules',
  auth,
  hasRole(['instructor', 'admin']),
  [
    check('contentType', 'Content type is required').isIn(['module', 'lesson']),
    check('contentId', 'Content ID is required').isMongoId(),
    check('releaseType', 'Release type is required').isIn([
      'enrollment', 'fixed-date', 'sequential', 'day-of-week', 'completion'
    ])
  ],
  ContentDrippingController.addRule
);

// @route   PUT /api/content-dripping/courses/:courseId/rules/:ruleId
// @desc    Update a drip rule
// @access  Private (Instructor, Admin)
router.put(
  '/courses/:courseId/rules/:ruleId',
  auth,
  hasRole(['instructor', 'admin']),
  ContentDrippingController.updateRule
);

// @route   DELETE /api/content-dripping/courses/:courseId/rules/:ruleId
// @desc    Delete a drip rule
// @access  Private (Instructor, Admin)
router.delete(
  '/courses/:courseId/rules/:ruleId',
  auth,
  hasRole(['instructor', 'admin']),
  ContentDrippingController.deleteRule
);

// @route   GET /api/content-dripping/courses/:courseId/available
// @desc    Get available content for a student in a course
// @access  Private (Student)
router.get(
  '/courses/:courseId/available',
  auth,
  ContentDrippingController.getAvailableContent
);

// @route   GET /api/content-dripping/courses/:courseId/:contentType/:contentId/available
// @desc    Check if specific content is available to a student
// @access  Private (Student)
router.get(
  '/courses/:courseId/:contentType/:contentId/available',
  auth,
  ContentDrippingController.isContentAvailable
);

// @route   POST /api/content-dripping/courses/:courseId/release
// @desc    Manually release content to students
// @access  Private (Instructor, Admin)
router.post(
  '/courses/:courseId/release',
  auth,
  hasRole(['instructor', 'admin']),
  [
    check('contentType', 'Content type is required').isIn(['module', 'lesson']),
    check('contentId', 'Content ID is required').isMongoId(),
    check('studentIds', 'Student IDs must be an array').isArray(),
    check('studentIds.*', 'Student IDs must be valid MongoDB IDs').isMongoId(),
    check('sendNotification', 'Send notification flag is required').isBoolean()
  ],
  ContentDrippingController.manuallyReleaseContent
);

// @route   POST /api/content-dripping/courses/:courseId/process
// @desc    Process content dripping for a specific course
// @access  Private (Instructor, Admin)
router.post(
  '/courses/:courseId/process',
  auth,
  hasRole(['instructor', 'admin']),
  ContentDrippingController.processCourseContentDripping
);

module.exports = router;
