const { Media, MediaCategory } = require('../models/media.model');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { promisify } = require('util');
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp'); // For image optimization

// Promisify fs functions
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const exists = promisify(fs.exists);

// Media storage configuration
const MEDIA_DIR = path.join(__dirname, '../uploads/media');

/**
 * Controller for enhanced media management
 */
const mediaController = {
  /**
   * Get all media for the current user with enhanced filtering
   */
  async getMedia(req, res) {
    try {
      const userId = req.user.id;
      const { 
        type, 
        search, 
        tags,
        categories,
        license,
        storage,
        visibility,
        isOptimized,
        sortBy = 'createdAt', 
        sortOrder = 'desc',
        page = 1, 
        limit = 20 
      } = req.query;
      
      // Build query
      const query = { userId };
      
      // Filter by media type
      if (type && ['image', 'video', 'audio', 'document', 'archive'].includes(type)) {
        query.mediaType = type;
      }
      
      // Search by title, description, or filename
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
      
      // Filter by categories
      if (categories) {
        const categoryIds = categories.split(',').map(cat => cat.trim());
        query.categories = { $in: categoryIds };
      }
      
      // Filter by license
      if (license) {
        query.license = license;
      }
      
      // Filter by storage provider
      if (storage) {
        query['storage.provider'] = storage;
      }
      
      // Filter by visibility
      if (visibility) {
        query['access.visibility'] = visibility;
      }
      
      // Filter by optimization status
      if (isOptimized !== undefined) {
        query['optimization.isOptimized'] = isOptimized === 'true';
      }
      
      // Determine sort options
      const sortOptions = {};
      if (sortBy === 'title') {
        sortOptions.title = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'size') {
        sortOptions.size = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'usageCount') {
        sortOptions.usageCount = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'lastUsed') {
        sortOptions['metadata.lastUsedAt'] = sortOrder === 'asc' ? 1 : -1;
      } else {
        sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await Media.countDocuments(query);
      
      // Get media items with populated categories
      const media = await Media.find(query)
        .populate('categories', 'name slug')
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
  },

  /**
   * Get a single media item with enhanced details
   */
  async getMediaItem(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid media ID' });
      }
      
      const media = await Media.findById(id)
        .populate('categories', 'name slug description')
        .populate('access.allowedUsers', 'name email');
      
      if (!media) {
        return res.status(404).json({ message: 'Media not found' });
      }
      
      // Check if user owns the media or has access
      if (media.userId.toString() !== userId && 
          media.access.visibility === 'private' &&
          !media.access.allowedUsers.some(user => user._id.toString() === userId)) {
        return res.status(401).json({ message: 'Not authorized to access this media' });
      }
      
      // Increment view count for non-owners
      if (media.userId.toString() !== userId) {
        // Track view in a real implementation
      }
      
      res.json(media);
    } catch (error) {
      console.error('Get media item error:', error);
      res.status(500).json({ message: error.message || 'Failed to get media item' });
    }
  },

  /**
   * Update media with enhanced metadata
   */
  async updateMedia(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid media ID' });
      }
      
      const media = await Media.findById(id);
      
      if (!media) {
        return res.status(404).json({ message: 'Media not found' });
      }
      
      // Check if user owns the media
      if (media.userId.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to update this media' });
      }
      
      // Update basic fields
      if (updates.title !== undefined) media.title = updates.title;
      if (updates.description !== undefined) media.description = updates.description;
      
      // Update tags
      if (updates.tags !== undefined) {
        media.tags = Array.isArray(updates.tags) 
          ? updates.tags 
          : updates.tags.split(',').map(tag => tag.trim());
      }
      
      // Update categories
      if (updates.categories !== undefined) {
        // Validate category IDs
        const categoryIds = Array.isArray(updates.categories) 
          ? updates.categories 
          : updates.categories.split(',').map(cat => cat.trim());
          
        // Verify categories exist and belong to user
        const validCategories = await MediaCategory.find({
          _id: { $in: categoryIds },
          userId
        });
        
        media.categories = validCategories.map(cat => cat._id);
      }
      
      // Update license information
      if (updates.license !== undefined) {
        media.license = updates.license;
      }
      
      if (updates.licenseDetails !== undefined) {
        media.licenseDetails = {
          ...media.licenseDetails,
          ...updates.licenseDetails
        };
      }
      
      // Update access control
      if (updates.access !== undefined) {
        if (updates.access.visibility !== undefined) {
          media.access.visibility = updates.access.visibility;
        }
        
        if (updates.access.password !== undefined) {
          media.access.password = updates.access.password;
        }
        
        if (updates.access.allowedUsers !== undefined) {
          // Validate user IDs in a real implementation
          media.access.allowedUsers = updates.access.allowedUsers;
        }
        
        if (updates.access.allowedRoles !== undefined) {
          media.access.allowedRoles = updates.access.allowedRoles;
        }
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
  },

  /**
   * Optimize media (for images)
   */
  async optimizeMedia(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { 
        formats = ['webp', 'jpeg'], 
        quality = 80,
        sizes = [{ width: 1920 }, { width: 1280 }, { width: 768 }, { width: 480 }]
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid media ID' });
      }
      
      const media = await Media.findById(id);
      
      if (!media) {
        return res.status(404).json({ message: 'Media not found' });
      }
      
      // Check if user owns the media
      if (media.userId.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized' });
      }
      
      // Only optimize images
      if (media.mediaType !== 'image') {
        return res.status(400).json({ message: 'Only images can be optimized' });
      }
      
      // In a real implementation, this would use Sharp or another library to optimize
      // For now, simulate optimization
      
      const originalSize = media.size;
      const optimizedVersions = [];
      
      // Simulate creating different sizes and formats
      for (const size of sizes) {
        for (const format of formats) {
          // Calculate simulated size based on width and quality
          const width = size.width || 1920;
          const height = Math.round(width * (media.metadata.height / media.metadata.width));
          const simulatedSize = Math.round(originalSize * (width / media.metadata.width) * (quality / 100));
          
          optimizedVersions.push({
            width,
            height,
            size: simulatedSize,
            format,
            url: `${media.mediaUrl.split('.').slice(0, -1).join('.')}_${width}.${format}`
          });
        }
      }
      
      // Update media with optimization info
      media.optimization = {
        isOptimized: true,
        originalSize,
        optimizedSize: optimizedVersions.reduce((sum, v) => sum + v.size, 0),
        compressionRatio: optimizedVersions[0].size / originalSize,
        optimizedAt: new Date(),
        optimizedVersions
      };
      
      await media.save();
      
      res.json({
        message: 'Media optimized successfully',
        optimization: media.optimization
      });
    } catch (error) {
      console.error('Optimize media error:', error);
      res.status(500).json({ message: error.message || 'Failed to optimize media' });
    }
  },

  /**
   * Change media storage provider
   */
  async changeStorageProvider(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { provider, settings } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid media ID' });
      }
      
      const media = await Media.findById(id);
      
      if (!media) {
        return res.status(404).json({ message: 'Media not found' });
      }
      
      // Check if user owns the media
      if (media.userId.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized' });
      }
      
      // Validate provider
      if (!['local', 'aws_s3', 'google_cloud', 'azure', 'cloudinary', 'custom'].includes(provider)) {
        return res.status(400).json({ message: 'Invalid storage provider' });
      }
      
      // In a real implementation, this would transfer the file to the new provider
      // For now, just update the storage info
      
      media.storage = {
        provider,
        ...settings,
        // Simulate new URLs based on provider
        publicUrl: `https://${provider}-storage.example.com/${media.fileName}`,
        cdnUrl: `https://cdn.${provider}-storage.example.com/${media.fileName}`
      };
      
      // Update the main media URL to use the new storage
      media.mediaUrl = media.storage.publicUrl;
      
      await media.save();
      
      res.json({
        message: 'Storage provider changed successfully',
        storage: media.storage
      });
    } catch (error) {
      console.error('Change storage provider error:', error);
      res.status(500).json({ message: error.message || 'Failed to change storage provider' });
    }
  },

  /**
   * Get media categories
   */
  async getCategories(req, res) {
    try {
      const userId = req.user.id;
      
      const categories = await MediaCategory.find({ userId })
        .sort({ name: 1 });
      
      res.json(categories);
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ message: error.message || 'Failed to get categories' });
    }
  },

  /**
   * Create a new media category
   */
  async createCategory(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, parent } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
      }
      
      // Check if parent exists if provided
      if (parent && mongoose.Types.ObjectId.isValid(parent)) {
        const parentCategory = await MediaCategory.findOne({
          _id: parent,
          userId
        });
        
        if (!parentCategory) {
          return res.status(404).json({ message: 'Parent category not found' });
        }
      }
      
      // Create the category
      const category = new MediaCategory({
        name,
        description,
        parent: parent || null,
        userId
      });
      
      await category.save();
      
      res.status(201).json(category);
    } catch (error) {
      console.error('Create category error:', error);
      res.status(500).json({ message: error.message || 'Failed to create category' });
    }
  },

  /**
   * Update a media category
   */
  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { name, description, parent } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      
      const category = await MediaCategory.findOne({
        _id: id,
        userId
      });
      
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      
      // Check for circular reference
      if (parent && parent.toString() === id) {
        return res.status(400).json({ message: 'Category cannot be its own parent' });
      }
      
      // Check if parent exists if provided
      if (parent && mongoose.Types.ObjectId.isValid(parent)) {
        const parentCategory = await MediaCategory.findOne({
          _id: parent,
          userId
        });
        
        if (!parentCategory) {
          return res.status(404).json({ message: 'Parent category not found' });
        }
        
        // Check for deeper circular references
        let currentParent = parentCategory;
        while (currentParent.parent) {
          if (currentParent.parent.toString() === id) {
            return res.status(400).json({ message: 'Circular reference detected in category hierarchy' });
          }
          
          currentParent = await MediaCategory.findById(currentParent.parent);
          if (!currentParent) break;
        }
      }
      
      // Update fields
      if (name) category.name = name;
      if (description !== undefined) category.description = description;
      if (parent !== undefined) category.parent = parent || null;
      
      category.updatedAt = Date.now();
      
      await category.save();
      
      res.json(category);
    } catch (error) {
      console.error('Update category error:', error);
      res.status(500).json({ message: error.message || 'Failed to update category' });
    }
  },

  /**
   * Delete a media category
   */
  async deleteCategory(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      
      // Check if category exists and belongs to user
      const category = await MediaCategory.findOne({
        _id: id,
        userId
      });
      
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      
      // Check if category has child categories
      const childCategories = await MediaCategory.find({
        parent: id
      });
      
      if (childCategories.length > 0) {
        return res.status(400).json({ 
          message: 'Cannot delete category with child categories. Remove or reassign child categories first.' 
        });
      }
      
      // Check if category is used by media
      const mediaUsingCategory = await Media.countDocuments({
        categories: id
      });
      
      if (mediaUsingCategory > 0) {
        return res.status(400).json({ 
          message: `Cannot delete category used by ${mediaUsingCategory} media items. Remove category from media items first.` 
        });
      }
      
      // Delete the category
      await MediaCategory.findByIdAndDelete(id);
      
      res.json({ message: 'Category deleted successfully' });
    } catch (error) {
      console.error('Delete category error:', error);
      res.status(500).json({ message: error.message || 'Failed to delete category' });
    }
  },

  /**
   * Get media usage statistics
   */
  async getMediaStats(req, res) {
    try {
      const userId = req.user.id;
      
      // Get counts by media type
      const typeStats = await Media.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        { $group: { 
          _id: '$mediaType', 
          count: { $sum: 1 },
          totalSize: { $sum: '$size' }
        }}
      ]);
      
      // Get storage provider stats
      const storageStats = await Media.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        { $group: { 
          _id: '$storage.provider', 
          count: { $sum: 1 },
          totalSize: { $sum: '$size' }
        }}
      ]);
      
      // Get optimization stats
      const optimizationStats = await Media.aggregate([
        { $match: { 
          userId: mongoose.Types.ObjectId(userId),
          'optimization.isOptimized': true
        }},
        { $group: { 
          _id: null, 
          count: { $sum: 1 },
          originalSize: { $sum: '$optimization.originalSize' },
          optimizedSize: { $sum: '$optimization.optimizedSize' }
        }}
      ]);
      
      // Format the stats
      const stats = {
        total: {
          count: await Media.countDocuments({ userId }),
          size: typeStats.reduce((sum, stat) => sum + stat.totalSize, 0)
        },
        byType: typeStats.reduce((obj, stat) => {
          obj[stat._id] = { count: stat.count, size: stat.totalSize };
          return obj;
        }, {}),
        byStorage: storageStats.reduce((obj, stat) => {
          obj[stat._id || 'local'] = { count: stat.count, size: stat.totalSize };
          return obj;
        }, {}),
        optimization: optimizationStats.length > 0 ? {
          count: optimizationStats[0].count,
          originalSize: optimizationStats[0].originalSize,
          optimizedSize: optimizationStats[0].optimizedSize,
          savedSize: optimizationStats[0].originalSize - optimizationStats[0].optimizedSize,
          savingsPercentage: Math.round(
            ((optimizationStats[0].originalSize - optimizationStats[0].optimizedSize) / 
            optimizationStats[0].originalSize) * 100
          )
        } : {
          count: 0,
          originalSize: 0,
          optimizedSize: 0,
          savedSize: 0,
          savingsPercentage: 0
        }
      };
      
      res.json(stats);
    } catch (error) {
      console.error('Get media stats error:', error);
      res.status(500).json({ message: error.message || 'Failed to get media stats' });
    }
  }
};

module.exports = mediaController;
