const Version = require('../models/version.model');
const Course = require('../models/course.model');
const Lesson = require('../models/lesson.model');
const Page = require('../models/landingPage.model');
const Product = require('../models/product.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');

/**
 * Controller for version management
 */
const versionController = {
  /**
   * Get all versions for a content item
   */
  async getVersions(req, res) {
    try {
      const { contentId } = req.params;
      const { contentType } = req.query;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId)) {
        return res.status(403).json({ message: 'Not authorized to access this content' });
      }
      
      // Get all versions for this content
      const versions = await Version.find({ contentId, contentType })
        .sort({ versionNumber: -1 })
        .populate('createdBy', 'firstName lastName email')
        .populate('publishedBy', 'firstName lastName email')
        .select('-data'); // Exclude the full data to reduce response size
      
      res.status(200).json(versions);
    } catch (error) {
      console.error('Error fetching versions:', error);
      res.status(500).json({ message: 'Error fetching versions', error: error.message });
    }
  },

  /**
   * Get a specific version
   */
  async getVersion(req, res) {
    try {
      const { contentId, versionNumber } = req.params;
      const { contentType } = req.query;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId)) {
        return res.status(403).json({ message: 'Not authorized to access this content' });
      }
      
      // Get the specific version
      const version = await Version.findOne({ 
        contentId, 
        contentType,
        versionNumber: parseInt(versionNumber)
      })
        .populate('createdBy', 'firstName lastName email')
        .populate('publishedBy', 'firstName lastName email');
      
      if (!version) {
        return res.status(404).json({ message: 'Version not found' });
      }
      
      res.status(200).json(version);
    } catch (error) {
      console.error('Error fetching version:', error);
      res.status(500).json({ message: 'Error fetching version', error: error.message });
    }
  },

  /**
   * Create a new version
   */
  async createVersion(req, res) {
    try {
      const { contentId } = req.params;
      const { contentType, data, versionName, notes, tags } = req.body;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Validate data
      if (!data) {
        return res.status(400).json({ message: 'Data is required' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId)) {
        return res.status(403).json({ message: 'Not authorized to create versions for this content' });
      }
      
      // Get the latest version for this content
      const latestVersion = await Version.findOne({ contentId, contentType })
        .sort({ versionNumber: -1 })
        .limit(1);
      
      // Create the new version
      const newVersion = await Version.createVersion(
        contentId,
        contentType,
        data,
        userId,
        latestVersion
      );
      
      // Update additional fields if provided
      if (versionName) newVersion.versionName = versionName;
      if (notes) newVersion.notes = notes;
      if (tags && Array.isArray(tags)) newVersion.tags = tags;
      
      await newVersion.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'version',
        resourceId: newVersion._id,
        description: `Created new version ${newVersion.versionNumber} for ${contentType} ${contentId}`,
        metadata: {
          contentId,
          contentType,
          versionNumber: newVersion.versionNumber
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json(newVersion);
    } catch (error) {
      console.error('Error creating version:', error);
      res.status(500).json({ message: 'Error creating version', error: error.message });
    }
  },

  /**
   * Publish a version
   */
  async publishVersion(req, res) {
    try {
      const { contentId, versionNumber } = req.params;
      const { contentType } = req.body;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId, true)) { // true for publish permission check
        return res.status(403).json({ message: 'Not authorized to publish versions for this content' });
      }
      
      // Publish the version
      const publishedVersion = await Version.publishVersion(
        contentId,
        parseInt(versionNumber),
        userId
      );
      
      // Update the content with the published version data
      await contentModel.findByIdAndUpdate(contentId, publishedVersion.data);
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'publish',
        resourceType: 'version',
        resourceId: publishedVersion._id,
        description: `Published version ${versionNumber} for ${contentType} ${contentId}`,
        metadata: {
          contentId,
          contentType,
          versionNumber: publishedVersion.versionNumber
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Version published successfully',
        version: publishedVersion
      });
    } catch (error) {
      console.error('Error publishing version:', error);
      res.status(500).json({ message: 'Error publishing version', error: error.message });
    }
  },

  /**
   * Schedule a version for publication
   */
  async scheduleVersion(req, res) {
    try {
      const { contentId, versionNumber } = req.params;
      const { contentType, scheduledFor } = req.body;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Validate scheduled date
      if (!scheduledFor) {
        return res.status(400).json({ message: 'Scheduled date is required' });
      }
      
      const scheduledDate = new Date(scheduledFor);
      if (isNaN(scheduledDate.getTime())) {
        return res.status(400).json({ message: 'Invalid scheduled date' });
      }
      
      // Check if scheduled date is in the future
      if (scheduledDate <= new Date()) {
        return res.status(400).json({ message: 'Scheduled date must be in the future' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId, true)) { // true for publish permission check
        return res.status(403).json({ message: 'Not authorized to schedule versions for this content' });
      }
      
      // Schedule the version
      const scheduledVersion = await Version.scheduleVersion(
        contentId,
        parseInt(versionNumber),
        scheduledDate,
        userId
      );
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'schedule',
        resourceType: 'version',
        resourceId: scheduledVersion._id,
        description: `Scheduled version ${versionNumber} for ${contentType} ${contentId} to be published on ${scheduledDate.toISOString()}`,
        metadata: {
          contentId,
          contentType,
          versionNumber: scheduledVersion.versionNumber,
          scheduledFor: scheduledDate
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Version scheduled successfully',
        version: scheduledVersion
      });
    } catch (error) {
      console.error('Error scheduling version:', error);
      res.status(500).json({ message: 'Error scheduling version', error: error.message });
    }
  },

  /**
   * Rollback to a previous version
   */
  async rollbackVersion(req, res) {
    try {
      const { contentId, versionNumber } = req.params;
      const { contentType } = req.body;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId, true)) { // true for publish permission check
        return res.status(403).json({ message: 'Not authorized to rollback versions for this content' });
      }
      
      // Rollback to the specified version
      const rolledBackVersion = await Version.rollbackVersion(
        contentId,
        parseInt(versionNumber),
        userId
      );
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'rollback',
        resourceType: 'version',
        resourceId: rolledBackVersion._id,
        description: `Rolled back to version ${versionNumber} for ${contentType} ${contentId}`,
        metadata: {
          contentId,
          contentType,
          versionNumber: parseInt(versionNumber),
          newVersionNumber: rolledBackVersion.versionNumber
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Rolled back successfully',
        version: rolledBackVersion
      });
    } catch (error) {
      console.error('Error rolling back version:', error);
      res.status(500).json({ message: 'Error rolling back version', error: error.message });
    }
  },

  /**
   * Compare two versions
   */
  async compareVersions(req, res) {
    try {
      const { contentId } = req.params;
      const { contentType, versionA, versionB } = req.query;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Validate version numbers
      if (!versionA || !versionB) {
        return res.status(400).json({ message: 'Two version numbers are required for comparison' });
      }
      
      const versionANumber = parseInt(versionA);
      const versionBNumber = parseInt(versionB);
      
      if (isNaN(versionANumber) || isNaN(versionBNumber)) {
        return res.status(400).json({ message: 'Invalid version numbers' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId)) {
        return res.status(403).json({ message: 'Not authorized to access this content' });
      }
      
      // Get both versions
      const versionADoc = await Version.findOne({ 
        contentId, 
        contentType,
        versionNumber: versionANumber
      });
      
      const versionBDoc = await Version.findOne({ 
        contentId, 
        contentType,
        versionNumber: versionBNumber
      });
      
      if (!versionADoc || !versionBDoc) {
        return res.status(404).json({ message: 'One or both versions not found' });
      }
      
      // Calculate differences between the two versions
      const differences = calculateDifferences(versionADoc.data, versionBDoc.data);
      
      res.status(200).json({
        versionA: {
          versionNumber: versionADoc.versionNumber,
          createdAt: versionADoc.createdAt,
          createdBy: versionADoc.createdBy
        },
        versionB: {
          versionNumber: versionBDoc.versionNumber,
          createdAt: versionBDoc.createdAt,
          createdBy: versionBDoc.createdBy
        },
        differences
      });
    } catch (error) {
      console.error('Error comparing versions:', error);
      res.status(500).json({ message: 'Error comparing versions', error: error.message });
    }
  },

  /**
   * Delete a draft version
   */
  async deleteVersion(req, res) {
    try {
      const { contentId, versionNumber } = req.params;
      const { contentType } = req.query;
      const userId = req.user.id;
      
      // Validate content ID
      if (!mongoose.Types.ObjectId.isValid(contentId)) {
        return res.status(400).json({ message: 'Invalid content ID' });
      }
      
      // Validate content type
      if (!contentType || !['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Check if content exists and user has access
      const contentModel = getContentModel(contentType);
      const content = await contentModel.findById(contentId);
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Check if user has access to this content
      if (!await hasAccessToContent(contentType, content, userId, true)) { // true for admin permission check
        return res.status(403).json({ message: 'Not authorized to delete versions for this content' });
      }
      
      // Get the version
      const version = await Version.findOne({ 
        contentId, 
        contentType,
        versionNumber: parseInt(versionNumber)
      });
      
      if (!version) {
        return res.status(404).json({ message: 'Version not found' });
      }
      
      // Can only delete draft versions
      if (version.status !== 'draft') {
        return res.status(400).json({ message: 'Only draft versions can be deleted' });
      }
      
      // Delete the version
      await Version.deleteOne({ _id: version._id });
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'version',
        resourceId: version._id,
        description: `Deleted version ${versionNumber} for ${contentType} ${contentId}`,
        metadata: {
          contentId,
          contentType,
          versionNumber: parseInt(versionNumber)
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Version deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting version:', error);
      res.status(500).json({ message: 'Error deleting version', error: error.message });
    }
  }
};

/**
 * Helper function to get the content model based on content type
 */
function getContentModel(contentType) {
  switch (contentType) {
    case 'Course':
      return Course;
    case 'Lesson':
      return Lesson;
    case 'Page':
      return Page;
    case 'Product':
      return Product;
    // Add other content types as needed
    default:
      return null;
  }
}

/**
 * Helper function to check if a user has access to content
 */
async function hasAccessToContent(contentType, content, userId, requirePublishPermission = false) {
  // Implementation will depend on your permission system
  // This is a simplified example
  
  // If the user is the owner of the content, they have access
  if (content.createdBy && content.createdBy.toString() === userId) {
    return true;
  }
  
  // Check if the user is an admin or has appropriate permissions
  // This would need to be implemented based on your role/permission system
  
  return true; // Placeholder - replace with actual permission check
}

/**
 * Helper function to calculate differences between two objects
 */
function calculateDifferences(objA, objB) {
  const differences = {
    added: [],
    removed: [],
    modified: []
  };
  
  // Find fields that were added or modified
  Object.keys(objB).forEach(key => {
    if (!(key in objA)) {
      differences.added.push({
        field: key,
        value: objB[key]
      });
    } else if (JSON.stringify(objA[key]) !== JSON.stringify(objB[key])) {
      differences.modified.push({
        field: key,
        oldValue: objA[key],
        newValue: objB[key]
      });
    }
  });
  
  // Find fields that were removed
  Object.keys(objA).forEach(key => {
    if (!(key in objB)) {
      differences.removed.push({
        field: key,
        value: objA[key]
      });
    }
  });
  
  return differences;
}

module.exports = versionController;
