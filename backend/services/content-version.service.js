const ContentVersion = require('../models/content-version.model');
const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');
const EnhancedLesson = require('../models/enhanced-lesson.model');
const Quiz = require('../models/quiz.model');
const mongoose = require('mongoose');
 


/**
 * Service for managing content versions and revision history
 */
class ContentVersionService {
  /**
   * Create a new version of content
   * @param {String} contentId - ID of the content
   * @param {String} contentType - Type of content (course, module, lesson, quiz)
   * @param {String} userId - ID of the user creating the version
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created version
   */
  async createVersion(contentId, contentType, userId, options = {}) {
    try {
      // Get the content model based on type
      const ContentModel = this.getContentModel(contentType);
      
      // Find the content
      const content = await ContentModel.findById(contentId);
      if (!content) {
        throw new Error(`${contentType} with ID ${contentId} not found`);
      }
      
      // Create a new version
      const version = await ContentVersion.createVersion(
        content,
        contentType,
        userId,
        options.commitMessage || '',
        options.isMajorVersion || false,
        options.tags || []
      );
      
      return version;
    } catch (error) {
      console.error(`Error creating version for ${contentType} ${contentId}:`, error);
      throw error;
    }
  }

  /**
   * Get versions of content
   * @param {String} contentId - ID of the content
   * @param {String} contentType - Type of content
   * @param {Object} options - Query options
   * @returns {Promise<Array>} List of versions
   */
  async getVersions(contentId, contentType, options = {}) {
    try {
      const query = { contentId, contentType };
      
      // Apply filters
      if (options.isMajorVersion !== undefined) {
        query.isMajorVersion = options.isMajorVersion;
      }
      
      if (options.isPublished !== undefined) {
        query.isPublished = options.isPublished;
      }
      
      if (options.tags && options.tags.length > 0) {
        query.tags = { $in: options.tags };
      }
      
      // Set up pagination
      const limit = options.limit || 20;
      const skip = options.page ? (options.page - 1) * limit : 0;
      
      // Get versions
      const versions = await ContentVersion.find(query)
        .sort({ versionNumber: options.sortAscending ? 1 : -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name email');
      
      // Get total count for pagination
      const totalCount = await ContentVersion.countDocuments(query);
      
      return {
        versions,
        pagination: {
          total: totalCount,
          page: options.page || 1,
          limit,
          pages: Math.ceil(totalCount / limit)
        }
      };
    } catch (error) {
      console.error(`Error getting versions for ${contentType} ${contentId}:`, error);
      throw error;
    }
  }

  /**
   * Get a specific version
   * @param {String} versionId - ID of the version
   * @returns {Promise<Object>} Version
   */
  async getVersion(versionId) {
    try {
      const version = await ContentVersion.findById(versionId)
        .populate('createdBy', 'name email');
      
      if (!version) {
        throw new Error(`Version with ID ${versionId} not found`);
      }
      
      return version;
    } catch (error) {
      console.error(`Error getting version ${versionId}:`, error);
      throw error;
    }
  }

  /**
   * Restore content to a specific version
   * @param {String} versionId - ID of the version to restore
   * @param {String} userId - ID of the user performing the restore
   * @param {Boolean} createNewVersion - Whether to create a new version after restore
   * @returns {Promise<Object>} Restored content
   */
  async restoreVersion(versionId, userId, createNewVersion = true) {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      // Get the version
      const version = await ContentVersion.findById(versionId);
      if (!version) {
        throw new Error(`Version with ID ${versionId} not found`);
      }
      
      // Get the content model
      const ContentModel = this.getContentModel(version.contentType);
      
      // Find the current content
      const currentContent = await ContentModel.findById(version.contentId);
      if (!currentContent) {
        throw new Error(`${version.contentType} with ID ${version.contentId} not found`);
      }
      
      // Create a snapshot of current content before restoring (if needed)
      let preRestoreVersion;
      if (createNewVersion) {
        preRestoreVersion = await ContentVersion.createVersion(
          currentContent,
          version.contentType,
          userId,
          'Auto-saved before version restore',
          false,
          ['auto-save', 'pre-restore']
        );
      }
      
      // Prepare the content for restore
      const restoreContent = { ...version.contentSnapshot };
      
      // Remove fields that should not be restored
      delete restoreContent._id;
      delete restoreContent.__v;
      delete restoreContent.createdAt;
      delete restoreContent.updatedAt;
      
      // Update the content with the version data
      await ContentModel.findByIdAndUpdate(
        version.contentId,
        restoreContent,
        { session }
      );
      
      // Create a new version after restore
      const restoredContent = await ContentModel.findById(version.contentId);
      const restoreVersion = await ContentVersion.createVersion(
        restoredContent,
        version.contentType,
        userId,
        `Restored from version ${version.versionNumber}`,
        true,
        ['restore', `from-v${version.versionNumber}`]
      );
      
      await session.commitTransaction();
      session.endSession();
      
      return {
        content: restoredContent,
        version: restoreVersion,
        preRestoreVersion: preRestoreVersion || null
      };
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      
      console.error(`Error restoring version ${versionId}:`, error);
      throw error;
    }
  }

  /**
   * Compare two versions
   * @param {String} versionId1 - ID of the first version
   * @param {String} versionId2 - ID of the second version
   * @returns {Promise<Object>} Comparison result
   */
  async compareVersions(versionId1, versionId2) {
    try {
      // Get the versions
      const version1 = await ContentVersion.findById(versionId1);
      const version2 = await ContentVersion.findById(versionId2);
      
      if (!version1 || !version2) {
        throw new Error('One or both versions not found');
      }
      
      if (version1.contentId.toString() !== version2.contentId.toString() ||
          version1.contentType !== version2.contentType) {
        throw new Error('Cannot compare versions of different content');
      }
      
      // Calculate differences
      const differences = this.calculateDifferences(
        version1.contentSnapshot,
        version2.contentSnapshot
      );
      
      return {
        version1: {
          id: version1._id,
          versionNumber: version1.versionNumber,
          createdAt: version1.createdAt,
          commitMessage: version1.commitMessage
        },
        version2: {
          id: version2._id,
          versionNumber: version2.versionNumber,
          createdAt: version2.createdAt,
          commitMessage: version2.commitMessage
        },
        differences
      };
    } catch (error) {
      console.error(`Error comparing versions ${versionId1} and ${versionId2}:`, error);
      throw error;
    }
  }

  /**
   * Publish a version
   * @param {String} versionId - ID of the version to publish
   * @param {String} userId - ID of the user publishing the version
   * @returns {Promise<Object>} Published version
   */
  async publishVersion(versionId, userId) {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      // Get the version
      const version = await ContentVersion.findById(versionId);
      if (!version) {
        throw new Error(`Version with ID ${versionId} not found`);
      }
      
      // Check if already published
      if (version.isPublished) {
        throw new Error('Version is already published');
      }
      
      // Get the content model
      const ContentModel = this.getContentModel(version.contentType);
      
      // Find the current content
      const currentContent = await ContentModel.findById(version.contentId);
      if (!currentContent) {
        throw new Error(`${version.contentType} with ID ${version.contentId} not found`);
      }
      
      // Restore the content to this version
      const restoreContent = { ...version.contentSnapshot };
      
      // Remove fields that should not be restored
      delete restoreContent._id;
      delete restoreContent.__v;
      delete restoreContent.createdAt;
      delete restoreContent.updatedAt;
      
      // Update the content with the version data
      await ContentModel.findByIdAndUpdate(
        version.contentId,
        restoreContent,
        { session }
      );
      
      // Mark the version as published
      version.isPublished = true;
      version.publishedAt = new Date();
      await version.save({ session });
      
      await session.commitTransaction();
      session.endSession();
      
      return version;
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      
      console.error(`Error publishing version ${versionId}:`, error);
      throw error;
    }
  }

  /**
   * Delete a version
   * @param {String} versionId - ID of the version to delete
   * @returns {Promise<Boolean>} Success status
   */
  async deleteVersion(versionId) {
    try {
      // Get the version
      const version = await ContentVersion.findById(versionId);
      if (!version) {
        throw new Error(`Version with ID ${versionId} not found`);
      }
      
      // Check if it's the only version
      const versionCount = await ContentVersion.countDocuments({
        contentId: version.contentId,
        contentType: version.contentType
      });
      
      if (versionCount === 1) {
        throw new Error('Cannot delete the only version of content');
      }
      
      // Check if it's published
      if (version.isPublished) {
        throw new Error('Cannot delete a published version');
      }
      
      // Delete the version
      await ContentVersion.findByIdAndDelete(versionId);
      
      return true;
    } catch (error) {
      console.error(`Error deleting version ${versionId}:`, error);
      throw error;
    }
  }

  /**
   * Create automatic versions for content changes
   * This can be used as middleware or called directly
   * @param {Object} content - Content object
   * @param {String} contentType - Type of content
   * @param {String} userId - ID of the user making changes
   * @returns {Promise<Object>} Created version
   */
  async autoCreateVersion(content, contentType, userId) {
    try {
      // Create a new version
      const version = await ContentVersion.createVersion(
        content,
        contentType,
        userId,
        'Auto-saved version',
        false,
        ['auto-save']
      );
      
      return version;
    } catch (error) {
      console.error(`Error auto-creating version for ${contentType} ${content._id}:`, error);
      // Don't throw the error to prevent blocking the main operation
      return null;
    }
  }

  /**
   * Get the appropriate content model based on content type
   * @param {String} contentType - Type of content
   * @returns {Object} Mongoose model
   */
  getContentModel(contentType) {
    switch (contentType) {
      case 'course':
        return Course;
      case 'module':
        return Module;
      case 'lesson':
        // Try to use EnhancedLesson if available
        return mongoose.models.EnhancedLesson || Lesson;
      case 'quiz':
        return Quiz;
      default:
        throw new Error(`Invalid content type: ${contentType}`);
    }
  }

  /**
   * Calculate differences between two content snapshots
   * @param {Object} content1 - First content snapshot
   * @param {Object} content2 - Second content snapshot
   * @returns {Array} Array of differences
   */
  calculateDconst fieldsToIgnore = mockData.content_version_service_fieldsToIgnore; const fieldsToIgnore = ['_id', '__v', 'updatedAt', 'createdAt'];
    
    // Helper function to check if a value is an object
    const isObject = (value) => {
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    };
    
    // Helper function to compare nested objects
    const compareObjects = (obj1, obj2, path = '') => {
      // Get all keys from both objects
      const allKeys = new Set([
        ...Object.keys(obj1 || {}),
        ...Object.keys(obj2 || {})
      ]);
      
      for (const key of allKeys) {
        if (fieldsToIgnore.includes(key)) continue;
        
        const currentPath = path ? `${path}.${key}` : key;
        const value1 = obj1 ? obj1[key] : undefined;
        const value2 = obj2 ? obj2[key] : undefined;
        
        // If both values are objects, compare them recursively
        if (isObject(value1) && isObject(value2)) {
          compareObjects(value1, value2, currentPath);
        } 
        // If both values are arrays, compare them
        else if (Array.isArray(value1) && Array.isArray(value2)) {
          if (JSON.stringify(value1) !== JSON.stringify(value2)) {
            differences.push({
              field: currentPath,
              oldValue: value1,
              newValue: value2
            });
          }
        }
        // If values are different
        else if (value1 !== value2) {
          differences.push({
            field: currentPath,
            oldValue: value1,
            newValue: value2
          });
        }
      }
    };
    
    // Start comparison
    compareObjects(content1, content2);
    
    return differences;
  }
}

module.exports = new ContentVersionService();
