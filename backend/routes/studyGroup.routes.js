const express = require('express');
const router = express.Router();
const studyGroupController = require('../controllers/studyGroup.controller');
const studyGroupResourceController = require('../controllers/studyGroupResource.controller');
const studyGroupDiscussionController = require('../controllers/studyGroupDiscussion.controller');
const authenticate = require('../middleware/auth'); // Import directly, not destructured
const multer = require('multer');
const path = require('path');

/**
 * Configure multer for file uploads
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/study-groups');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

/**
 * Study Group Routes
 */

// Create a new study group
router.post(
  '/',
  authenticate,
  studyGroupController.createStudyGroup
);

// Get study groups for a course
router.get(
  '/courses/:courseId',
  authenticate,
  studyGroupController.getCourseStudyGroups
);

// Get user's study groups
router.get(
  '/users/:userId',
  authenticate,
  studyGroupController.getUserStudyGroups
);

// Get current user's study groups
router.get(
  '/my-study-groups',
  authenticate,
  studyGroupController.getUserStudyGroups
);

// Get study group details
router.get(
  '/:groupId',
  authenticate,
  studyGroupController.getStudyGroup
);

// Update study group
router.put(
  '/:groupId',
  authenticate,
  studyGroupController.updateStudyGroup
);

// Join study group
router.post(
  '/:groupId/join',
  authenticate,
  studyGroupController.joinStudyGroup
);

// Leave study group
router.post(
  '/:groupId/leave',
  authenticate,
  studyGroupController.leaveStudyGroup
);

// Add moderator to study group
router.post(
  '/:groupId/moderators',
  authenticate,
  studyGroupController.addModerator
);

// Remove moderator from study group
router.delete(
  '/:groupId/moderators/:userId',
  authenticate,
  studyGroupController.removeModerator
);

// Remove member from study group
router.delete(
  '/:groupId/members/:userId',
  authenticate,
  studyGroupController.removeMember
);

// Archive study group
router.post(
  '/:groupId/archive',
  authenticate,
  studyGroupController.archiveStudyGroup
);

/**
 * Study Group Resource Routes
 */

// Create a new resource
router.post(
  '/:studyGroupId/resources',
  authenticate,
  upload.single('file'),
  studyGroupResourceController.createResource
);

// Get resources for a study group
router.get(
  '/:studyGroupId/resources',
  authenticate,
  studyGroupResourceController.getGroupResources
);

// Get resource details
router.get(
  '/resources/:resourceId',
  authenticate,
  studyGroupResourceController.getResource
);

// Update resource
router.put(
  '/resources/:resourceId',
  authenticate,
  studyGroupResourceController.updateResource
);

// Delete resource
router.delete(
  '/resources/:resourceId',
  authenticate,
  studyGroupResourceController.deleteResource
);

// Approve resource
router.post(
  '/resources/:resourceId/approve',
  authenticate,
  studyGroupResourceController.approveResource
);

// Like resource
router.post(
  '/resources/:resourceId/like',
  authenticate,
  studyGroupResourceController.likeResource
);

// Add comment to resource
router.post(
  '/resources/:resourceId/comments',
  authenticate,
  studyGroupResourceController.addComment
);

// Download resource
router.get(
  '/resources/:resourceId/download',
  authenticate,
  studyGroupResourceController.downloadResource
);

/**
 * Study Group Discussion Routes
 */

// Create a new discussion
router.post(
  '/:studyGroupId/discussions',
  authenticate,
  upload.array('attachments', 5),
  studyGroupDiscussionController.createDiscussion
);

// Get discussions for a study group
router.get(
  '/:studyGroupId/discussions',
  authenticate,
  studyGroupDiscussionController.getGroupDiscussions
);

// Get discussion details
router.get(
  '/discussions/:discussionId',
  authenticate,
  studyGroupDiscussionController.getDiscussion
);

// Update discussion
router.put(
  '/discussions/:discussionId',
  authenticate,
  studyGroupDiscussionController.updateDiscussion
);

// Delete discussion
router.delete(
  '/discussions/:discussionId',
  authenticate,
  studyGroupDiscussionController.deleteDiscussion
);

// Like discussion
router.post(
  '/discussions/:discussionId/like',
  authenticate,
  studyGroupDiscussionController.likeDiscussion
);

// Add reply to discussion
router.post(
  '/discussions/:discussionId/replies',
  authenticate,
  upload.array('attachments', 3),
  studyGroupDiscussionController.addReply
);

// Add nested reply
router.post(
  '/discussions/:discussionId/replies/:replyId',
  authenticate,
  studyGroupDiscussionController.addNestedReply
);

// Like reply
router.post(
  '/discussions/:discussionId/replies/:replyId/like',
  authenticate,
  studyGroupDiscussionController.likeReply
);

module.exports = router;
