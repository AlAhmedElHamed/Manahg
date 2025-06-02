const express = require('express');
const router = express.Router();
const videoAccessController = require('../controllers/videoAccessController');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Video Access Routes
 * 
 * Routes for handling secure access to private/unlisted videos
 */

// Generate access token for a private/unlisted video
router.post('/access-token', authenticate, videoAccessController.generateAccessToken);

// Verify if a user has access to a specific video
router.post('/verify-access', authenticate, videoAccessController.verifyAccess);

// Proxy endpoint for secure YouTube embeds
router.get('/secure-embed/youtube/:videoId', videoAccessController.secureYouTubeEmbed);

module.exports = router;

