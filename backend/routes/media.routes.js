const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth.middleware');
const { processMediaFile, deleteMediaFile } = require('../services/media.service');
const Media = require('../models/media.model');
const mongoose = require('mongoose');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB
  }
});

// Upload media file
router.post('/upload', auth, upload.single('media'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No media file provided' });
    }

    const { title, description, tags } = req.body;
    
    // Process the media file (validate and save)
    const mediaData = await processMediaFile(req.file, req.user._id, {
      title: title || req.file.originalname,
      description: description || ''
    });

    // Create a new media record in the database
    const newMedia = new Media({
      fileName: mediaData.fileName,
      originalName: mediaData.originalName,
      mimeType: mediaData.mimeType,
      size: mediaData.size,
      mediaType: mediaData.mediaType,
      mediaUrl: mediaData.mediaUrl,
      userId: req.user._id,
      title: title || req.file.originalname,
      description: description || '',
      tags: tags ? tags.split(',').map(tag => tag.trim()) : []
    });

    await newMedia.save();

    res.status(201).json({
      message: 'Media uploaded successfully',
      media: newMedia
    });
  } catch (error) {
    console.error('Media upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload media' });
  }
});

// Get all media for a user
router.get('/', auth, async (req, res) => {
  try {
    const { 
      type, 
      search, 
      tags, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = 1, 
      limit = 20 
    } = req.query;

    // Build query
    const query = { userId: req.user._id };

    // Filter by media type
    if (type && ['image', 'video', 'audio'].includes(type)) {
      query.mediaType = type;
    }

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { originalName: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by tags
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      query.tags = { $in: tagArray };
    }

    // Determine sort options
    const sortOptions = {};
    if (sortBy === 'title') {
      sortOptions.title = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'size') {
      sortOptions.size = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'usageCount') {
      sortOptions.usageCount = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get total count
    const total = await Media.countDocuments(query);

    // Get media items
    const media = await Media.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      media,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({ message: error.message || 'Failed to get media' });
  }
});

// Get a single media item
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const media = await Media.findById(id);

    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }

    // Check if user owns the media
    if (media.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(media);
  } catch (error) {
    console.error('Get media item error:', error);
    res.status(500).json({ message: error.message || 'Failed to get media item' });
  }
});

// Update media metadata
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tags } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const media = await Media.findById(id);

    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }

    // Check if user owns the media
    if (media.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Update fields
    if (title !== undefined) media.title = title;
    if (description !== undefined) media.description = description;
    if (tags !== undefined) {
      media.tags = tags.split(',').map(tag => tag.trim());
    }

    media.updatedAt = Date.now();

    await media.save();

    res.json({
      message: 'Media updated successfully',
      media
    });
  } catch (error) {
    console.error('Update media error:', error);
    res.status(500).json({ message: error.message || 'Failed to update media' });
  }
});

// Delete media
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const media = await Media.findById(id);

    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }

    // Check if user owns the media
    if (media.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Delete the file
    await deleteMediaFile(media.fileName);

    // Delete the database record
    await Media.findByIdAndDelete(id);

    res.json({ message: 'Media deleted successfully' });
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete media' });
  }
});

// Increment usage count
router.post('/:id/usage', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { courseId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    if (courseId && !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    const media = await Media.findById(id);

    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }

    // Increment usage count
    media.usageCount += 1;
    media.metadata.lastUsedAt = Date.now();

    // Add course to courses array if not already present
    if (courseId && !media.courses.includes(courseId)) {
      media.courses.push(courseId);
    }

    await media.save();

    res.json({
      message: 'Media usage recorded',
      usageCount: media.usageCount
    });
  } catch (error) {
    console.error('Record media usage error:', error);
    res.status(500).json({ message: error.message || 'Failed to record media usage' });
  }
});

module.exports = router;
