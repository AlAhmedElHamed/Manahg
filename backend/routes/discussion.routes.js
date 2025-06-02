const express = require('express');
const router = express.Router();
const discussionController = require('../controllers/discussion.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/discussions/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = [
      // Images
      '.jpg', '.jpeg', '.png', '.gif', '.svg',
      // Documents
      '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
      // Code files
      '.txt', '.csv', '.json', '.xml', '.html', '.css', '.js',
      // Archives
      '.zip'
    ];
    
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  }
});

/**
 * Discussion Routes
 * 
 * Routes for course discussion forums
 */

// Create a new discussion (authenticated)
router.post('/discussions', authenticate, discussionController.createDiscussion);

// Get all discussions for a course (authenticated)
router.get('/courses/:courseId/discussions', authenticate, discussionController.getCourseDiscussions);

// Get a single discussion with its posts (authenticated)
router.get('/discussions/:discussionId', authenticate, discussionController.getDiscussion);

// Update a discussion (authenticated)
router.put('/discussions/:discussionId', authenticate, discussionController.updateDiscussion);

// Delete a discussion (authenticated)
router.delete('/discussions/:discussionId', authenticate, discussionController.deleteDiscussion);

// Create a new post in a discussion (authenticated)
router.post('/discussions/:discussionId/posts', authenticate, discussionController.createPost);

// Upload attachments for a post (authenticated)
router.post('/discussions/:discussionId/uploads', authenticate, upload.array('files', 5), (req, res) => {
  try {
    const files = req.files.map(file => ({
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size,
      filePath: file.path.replace(/\\/g, '/') // Normalize path for all platforms
    }));
    
    res.status(200).json({ files });
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ message: error.message || 'Failed to upload files' });
  }
});

// Update a post (authenticated)
router.put('/posts/:postId', authenticate, discussionController.updatePost);

// Delete a post (authenticated)
router.delete('/posts/:postId', authenticate, discussionController.deletePost);

// Like or unlike a post (authenticated)
router.post('/posts/:postId/like', authenticate, discussionController.toggleLike);

module.exports = router;

