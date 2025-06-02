const express = require('express');
const router = express.Router();
const peerReviewController = require('../controllers/peerReview.controller');
const { authenticate, authorize } = require('../middleware/auth');

/**
 * Peer Review Routes
 */

// Assign peer reviews for an assignment
router.post(
  '/assignments/:assignmentId/peer-reviews',
  authenticate,
  authorize(['instructor', 'admin']),
  peerReviewController.assignPeerReviews
);

// Get peer reviews for an assignment
router.get(
  '/assignments/:assignmentId/peer-reviews',
  authenticate,
  peerReviewController.getAssignmentPeerReviews
);

// Get peer reviews assigned to a user
router.get(
  '/users/:userId/assigned-reviews',
  authenticate,
  peerReviewController.getUserAssignedReviews
);

// Get peer reviews for a user's submissions
router.get(
  '/users/:userId/submission-reviews',
  authenticate,
  peerReviewController.getUserSubmissionReviews
);

// Get peer reviews assigned to current user
router.get(
  '/my-assigned-reviews',
  authenticate,
  peerReviewController.getUserAssignedReviews
);

// Get peer reviews for current user's submissions
router.get(
  '/my-submission-reviews',
  authenticate,
  peerReviewController.getUserSubmissionReviews
);

// Get a single peer review
router.get(
  '/peer-reviews/:reviewId',
  authenticate,
  peerReviewController.getPeerReview
);

// Submit a peer review
router.post(
  '/peer-reviews/:reviewId/submit',
  authenticate,
  peerReviewController.submitPeerReview
);

// Provide feedback on a peer review
router.post(
  '/peer-reviews/:reviewId/feedback',
  authenticate,
  peerReviewController.provideFeedback
);

// Resolve a disputed peer review
router.post(
  '/peer-reviews/:reviewId/resolve',
  authenticate,
  authorize(['instructor', 'admin']),
  peerReviewController.resolveDispute
);

module.exports = router;
