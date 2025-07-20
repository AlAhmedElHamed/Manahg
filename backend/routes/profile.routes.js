const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/profile
 * @desc    Get profile overview
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Profile API',
    endpoints: [
      '/profile',
      '/profile/details',
      '/profile/avatar',
      '/profile/preferences'
    ],
    profileEnabled: true,
    version: '1.0.0'
  });
});

/**
 * @route   GET /api/profile/details
 * @desc    Get user profile details
 * @access  Private
 */
router.get('/details', authenticate, (req, res) => {
  // This would normally fetch from a user controller
  res.json({
    status: 'success',
    message: 'Profile details retrieved',
    data: {
      bio: 'User biography would appear here',
      expertise: ['JavaScript', 'Node.js', 'React'],
      socialLinks: {
        website: 'https://example.com',
        linkedin: 'https://linkedin.com/in/username',
        twitter: 'https://twitter.com/username'
      },
      achievements: []
    }
  });
});

/**
 * @route   GET /api/profile/preferences
 * @desc    Get user profile preferences
 * @access  Private
 */
router.get('/preferences', authenticate, (req, res) => {
  res.json({
    status: 'success',
    message: 'Profile preferences retrieved',
    data: {
      emailNotifications: true,
      publicProfile: true,
      showCourseProgress: true,
      language: 'en',
      timezone: 'UTC'
    }
  });
});

module.exports = router;
