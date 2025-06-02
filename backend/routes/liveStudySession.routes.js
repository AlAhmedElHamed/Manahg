const express = require('express');
const router = express.Router();
const liveStudySessionController = require('../controllers/liveStudySession.controller');
const authenticate = require('../middleware/auth'); // Import directly, not destructured
const multer = require('multer');
const path = require('path');

/**
 * Configure multer for file uploads
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/live-sessions');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB limit
  }
});

/**
 * Live Study Session Routes
 */

// Create a new live study session
router.post(
  '/live-sessions',
  authenticate,
  liveStudySessionController.createSession
);

// Get all live study sessions for a course
router.get(
  '/courses/:courseId/live-sessions',
  authenticate,
  liveStudySessionController.getCourseSessions
);

// Get all live study sessions for a study group
router.get(
  '/study-groups/:studyGroupId/live-sessions',
  authenticate,
  liveStudySessionController.getStudyGroupSessions
);

// Get a single live study session by ID
router.get(
  '/live-sessions/:sessionId',
  authenticate,
  liveStudySessionController.getSession
);

// Update a live study session
router.put(
  '/live-sessions/:sessionId',
  authenticate,
  liveStudySessionController.updateSession
);

// Delete a live study session
router.delete(
  '/live-sessions/:sessionId',
  authenticate,
  liveStudySessionController.deleteSession
);

// Join a live study session
router.post(
  '/live-sessions/:sessionId/join',
  authenticate,
  liveStudySessionController.joinSession
);

// Leave a live study session
router.post(
  '/live-sessions/:sessionId/leave',
  authenticate,
  liveStudySessionController.leaveSession
);

// Add a co-host to a live study session
router.post(
  '/live-sessions/:sessionId/co-hosts',
  authenticate,
  liveStudySessionController.addCoHost
);

// Remove a co-host from a live study session
router.delete(
  '/live-sessions/:sessionId/co-hosts/:userId',
  authenticate,
  liveStudySessionController.removeCoHost
);

// Add a resource to a live study session
router.post(
  '/live-sessions/:sessionId/resources',
  authenticate,
  upload.single('file'),
  liveStudySessionController.addResource
);

// Remove a resource from a live study session
router.delete(
  '/live-sessions/:sessionId/resources/:resourceId',
  authenticate,
  liveStudySessionController.removeResource
);

// Get user's upcoming sessions
router.get(
  '/users/:userId/upcoming-sessions',
  authenticate,
  liveStudySessionController.getUserUpcomingSessions
);

module.exports = router;
