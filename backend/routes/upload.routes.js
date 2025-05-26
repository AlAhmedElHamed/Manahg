const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth.middleware');
const { processVideo, deleteVideo } = require('../services/video.service');
const { processDocument, deleteDocument } = require('../services/document.service');
const Course = require('../models/course.model');
const path = require('path');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB
  }
});

// Upload video for a lesson
router.post('/video', auth, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No video file provided' });
    }

    // Process the video (save, generate thumbnail, get duration)
    const videoData = await processVideo(req.file);

    res.status(201).json({
      message: 'Video uploaded successfully',
      video: {
        fileName: videoData.fileName,
        originalName: videoData.originalName,
        mimeType: videoData.mimeType,
        size: videoData.size,
        duration: videoData.duration,
        videoUrl: videoData.videoUrl,
        thumbnailUrl: videoData.thumbnailUrl
      }
    });
  } catch (error) {
    console.error('Video upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload video' });
  }
});

// Update video for a lesson
router.put('/video/:lessonId', auth, upload.single('video'), async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { courseId, moduleId } = req.body;

    if (!courseId || !moduleId) {
      return res.status(400).json({ message: 'Course ID and Module ID are required' });
    }

    // Find the course and lesson
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Find the lesson
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // If there's an existing video, delete it
    if (lesson.videoUrl) {
      const existingFileName = path.basename(lesson.videoUrl);
      await deleteVideo(existingFileName);
    }

    // If a new video is provided, process it
    if (req.file) {
      const videoData = await processVideo(req.file);
      
      // Update lesson with new video data
      lesson.videoUrl = videoData.videoUrl;
      lesson.thumbnailUrl = videoData.thumbnailUrl;
      lesson.duration = videoData.duration;
      
      // Update lastUpdatedAt
      lesson.lastUpdatedAt = Date.now();
      
      await course.save();
      
      return res.json({
        message: 'Video updated successfully',
        video: {
          fileName: videoData.fileName,
          originalName: videoData.originalName,
          mimeType: videoData.mimeType,
          size: videoData.size,
          duration: videoData.duration,
          videoUrl: videoData.videoUrl,
          thumbnailUrl: videoData.thumbnailUrl
        }
      });
    } else {
      // If no new video is provided, just remove the existing video
      lesson.videoUrl = null;
      lesson.thumbnailUrl = null;
      lesson.duration = 0;
      
      // Update lastUpdatedAt
      lesson.lastUpdatedAt = Date.now();
      
      await course.save();
      
      return res.json({
        message: 'Video removed successfully'
      });
    }
  } catch (error) {
    console.error('Video update error:', error);
    res.status(500).json({ message: error.message || 'Failed to update video' });
  }
});

// Delete video
router.delete('/video/:fileName', auth, async (req, res) => {
  try {
    const { fileName } = req.params;
    
    // Delete the video and its thumbnail
    await deleteVideo(fileName);
    
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Video deletion error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete video' });
  }
});

// DOCUMENT UPLOAD ROUTES

// Upload document
router.post('/document', auth, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No document file provided' });
    }

    // Process the document (validate and save)
    const documentData = await processDocument(req.file);

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: {
        fileName: documentData.fileName,
        originalName: documentData.originalName,
        mimeType: documentData.mimeType,
        size: documentData.size,
        fileType: documentData.fileType,
        documentUrl: documentData.documentUrl
      }
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload document' });
  }
});

// Delete document
router.delete('/document/:fileName', auth, async (req, res) => {
  try {
    const { fileName } = req.params;
    
    // Delete the document
    await deleteDocument(fileName);
    
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Document deletion error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete document' });
  }
});

// Add resource to lesson
router.post('/resource/:lessonId', auth, async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { courseId, moduleId, title, type, url, description } = req.body;

    if (!courseId || !moduleId || !title || !type || !url) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Find the course and lesson
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Find the lesson
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Create a new resource
    const newResource = {
      title,
      type,
      url,
      description: description || ''
    };

    // Add the resource to the lesson
    if (!lesson.resources) {
      lesson.resources = [];
    }
    
    lesson.resources.push(newResource);
    
    // Update lastUpdatedAt
    lesson.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.status(201).json({
      message: 'Resource added successfully',
      resource: newResource
    });
  } catch (error) {
    console.error('Add resource error:', error);
    res.status(500).json({ message: error.message || 'Failed to add resource' });
  }
});

// Delete resource from lesson
router.delete('/resource/:lessonId/:resourceId', auth, async (req, res) => {
  try {
    const { lessonId, resourceId } = req.params;
    const { courseId, moduleId } = req.body;

    if (!courseId || !moduleId) {
      return res.status(400).json({ message: 'Course ID and Module ID are required' });
    }

    // Find the course and lesson
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Find the lesson
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Find the resource index
    const resourceIndex = lesson.resources.findIndex(r => r._id.toString() === resourceId);
    
    if (resourceIndex === -1) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Remove the resource
    lesson.resources.splice(resourceIndex, 1);
    
    // Update lastUpdatedAt
    lesson.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete resource' });
  }
});

module.exports = router;
