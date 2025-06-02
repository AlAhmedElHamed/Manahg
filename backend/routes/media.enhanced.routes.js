const express = require('express');
const router = express.Router();
const multer = require('multer');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const mediaController = require('../controllers/media.controller');
const { processMediaFile, deleteMediaFile } = require('../services/media.service');
const { Media } = require('../models/media.model');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB
  }
});

/**
 * @route   GET /api/media/enhanced
 * @desc    Get all media for the current user with enhanced filtering
 * @access  Private
 */
router.get('/', authenticate, mediaController.getMedia);

/**
 * @route   GET /api/media/enhanced/:id
 * @desc    Get a single media item with enhanced details
 * @access  Private
 */
router.get('/:id', authenticate, mediaController.getMediaItem);

/**
 * @route   PUT /api/media/enhanced/:id
 * @desc    Update media with enhanced metadata
 * @access  Private
 */
router.put('/:id', authenticate, mediaController.updateMedia);

/**
 * @route   POST /api/media/enhanced/:id/optimize
 * @desc    Optimize media (for images)
 * @access  Private
 */
router.post('/:id/optimize', authenticate, mediaController.optimizeMedia);

/**
 * @route   POST /api/media/enhanced/:id/storage
 * @desc    Change media storage provider
 * @access  Private
 */
router.post('/:id/storage', authenticate, mediaController.changeStorageProvider);

/**
 * @route   GET /api/media/enhanced/categories
 * @desc    Get media categories
 * @access  Private
 */
router.get('/categories', authenticate, mediaController.getCategories);

/**
 * @route   POST /api/media/enhanced/categories
 * @desc    Create a new media category
 * @access  Private
 */
router.post('/categories', authenticate, mediaController.createCategory);

/**
 * @route   PUT /api/media/enhanced/categories/:id
 * @desc    Update a media category
 * @access  Private
 */
router.put('/categories/:id', authenticate, mediaController.updateCategory);

/**
 * @route   DELETE /api/media/enhanced/categories/:id
 * @desc    Delete a media category
 * @access  Private
 */
router.delete('/categories/:id', authenticate, mediaController.deleteCategory);

/**
 * @route   GET /api/media/enhanced/stats
 * @desc    Get media usage statistics
 * @access  Private
 */
router.get('/stats', authenticate, mediaController.getMediaStats);

/**
 * @route   POST /api/media/enhanced/upload
 * @desc    Upload media file with enhanced options
 * @access  Private
 */
router.post('/upload', authenticate, upload.single('media'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No media file provided' });
    }

    const { 
      title, 
      description, 
      tags,
      categories,
      license = 'all_rights_reserved',
      licenseDetails,
      visibility = 'private',
      allowedUsers,
      allowedRoles,
      storageProvider = 'local'
    } = req.body;
    
    // Process the media file (validate and save)
    const mediaData = await processMediaFile(req.file, req.user.id, {
      title: title || req.file.originalname,
      description: description || ''
    });

    // Create a new media record with enhanced fields
    const newMedia = new Media({
      fileName: mediaData.fileName,
      originalName: mediaData.originalName,
      mimeType: mediaData.mimeType,
      size: mediaData.size,
      mediaType: mediaData.mediaType,
      mediaUrl: mediaData.mediaUrl,
      userId: req.user.id,
      title: title || req.file.originalname,
      description: description || '',
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      categories: categories ? categories.split(',').filter(id => id.trim()) : [],
      license,
      licenseDetails: licenseDetails ? JSON.parse(licenseDetails) : {},
      access: {
        visibility,
        allowedUsers: allowedUsers ? allowedUsers.split(',').filter(id => id.trim()) : [],
        allowedRoles: allowedRoles ? allowedRoles.split(',').map(role => role.trim()) : []
      },
      storage: {
        provider: storageProvider,
        path: mediaData.path || '',
        publicUrl: mediaData.mediaUrl
      }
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

module.exports = router;

