const StudyGroup = require('../models/studyGroup.model');
const StudyGroupResource = require('../models/studyGroupResource.model');
const Notification = require('../models/notification.model');
const fs = require('fs');
const path = require('path');

/**
 * Study Group Resource Controller
 * 
 * Handles operations for resources shared within study groups
 */

/**
 * Create a new resource
 */
exports.createResource = async (req, res) => {
  try {
    const { studyGroupId } = req.params;
    const { 
      title, description, resourceType, 
      contentUrl, tags 
    } = req.body;
    
    // Validate required fields
    if (!title || !resourceType) {
      return res.status(400).json({ message: 'Title and resourceType are required' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to create resources' });
    }
    
    // Create resource
    const resource = new StudyGroupResource({
      studyGroupId,
      title,
      description,
      resourceType,
      contentUrl,
      tags: tags || [],
      uploadedBy: req.user._id
    });
    
    // Handle file upload if present
    if (req.file) {
      resource.fileDetails = {
        originalname: req.file.originalname,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      };
    }
    
    // Check if resource needs approval
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isModerator) {
      // If study group requires resource approval, set isApproved to false
      if (studyGroup.requireResourceApproval) {
        resource.isApproved = false;
        
        // Notify moderators
        for (const moderatorId of studyGroup.moderators) {
          const notification = new Notification({
            userId: moderatorId,
            title: 'Resource Approval Required',
            message: `A new resource "${title}" needs approval in study group "${studyGroup.name}"`,
            type: 'resource_approval',
            relatedId: studyGroupId,
            relatedType: 'study_group_resource'
          });
          
          await notification.save();
        }
      }
    } else {
      // If uploaded by moderator, auto-approve
      resource.isApproved = true;
      resource.approvedBy = req.user._id;
    }
    
    await resource.save();
    
    // Notify group members if resource is approved
    if (resource.isApproved) {
      for (const memberId of studyGroup.members) {
        if (memberId.toString() !== req.user._id.toString()) {
          const notification = new Notification({
            userId: memberId,
            title: 'New Study Group Resource',
            message: `A new resource "${title}" has been added to study group "${studyGroup.name}"`,
            type: 'new_resource',
            relatedId: resource._id,
            relatedType: 'study_group_resource'
          });
          
          await notification.save();
        }
      }
    }
    
    return res.status(201).json(resource);
  } catch (error) {
    console.error('Error creating resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to create resource' });
  }
};

/**
 * Get resources for a study group
 */
exports.getGroupResources = async (req, res) => {
  try {
    const { studyGroupId } = req.params;
    const { resourceType, sortBy, order, page = 1, limit = 10 } = req.query;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to view resources' });
    }
    
    // Build query
    const query = { studyGroupId };
    
    // Add resource type filter if provided
    if (resourceType) {
      query.resourceType = resourceType;
    }
    
    // Only show approved resources for regular members
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isModerator) {
      query.isApproved = true;
    }
    
    // Build sort options
    const sortOptions = {};
    
    if (sortBy) {
      sortOptions[sortBy] = order === 'desc' ? -1 : 1;
    } else {
      sortOptions.createdAt = -1; // Default sort by newest
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get resources
    const resources = await StudyGroupResource.find(query)
      .populate('uploadedBy', 'name avatar')
      .populate('approvedBy', 'name avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count
    const totalCount = await StudyGroupResource.countDocuments(query);
    
    return res.status(200).json({
      resources,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error getting group resources:', error);
    return res.status(500).json({ message: error.message || 'Failed to get group resources' });
  }
};

/**
 * Get resource details
 */
exports.getResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId)
      .populate('uploadedBy', 'name avatar')
      .populate('approvedBy', 'name avatar')
      .populate({
        path: 'comments.createdBy',
        select: 'name avatar'
      });
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to view resources' });
    }
    
    // Check if resource is approved or user is a moderator
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!resource.isApproved && !isModerator) {
      return res.status(403).json({ message: 'This resource is pending approval' });
    }
    
    // Increment view count
    resource.views += 1;
    await resource.save();
    
    return res.status(200).json(resource);
  } catch (error) {
    console.error('Error getting resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to get resource' });
  }
};

/**
 * Update resource
 */
exports.updateResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    const { title, description, tags } = req.body;
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to update the resource
    const isUploader = resource.uploadedBy.toString() === req.user._id.toString();
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isUploader && !isModerator) {
      return res.status(403).json({ message: 'You are not authorized to update this resource' });
    }
    
    // Update resource
    if (title) resource.title = title;
    if (description !== undefined) resource.description = description;
    if (tags) resource.tags = tags;
    
    await resource.save();
    
    return res.status(200).json(resource);
  } catch (error) {
    console.error('Error updating resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to update resource' });
  }
};

/**
 * Delete resource
 */
exports.deleteResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to delete the resource
    const isUploader = resource.uploadedBy.toString() === req.user._id.toString();
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isUploader && !isModerator) {
      return res.status(403).json({ message: 'You are not authorized to delete this resource' });
    }
    
    // Delete file if exists
    if (resource.fileDetails && resource.fileDetails.path) {
      const filePath = path.join(__dirname, '..', resource.fileDetails.path);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    // Delete resource
    await StudyGroupResource.findByIdAndDelete(resourceId);
    
    return res.status(200).json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Error deleting resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to delete resource' });
  }
};

/**
 * Approve resource
 */
exports.approveResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a moderator
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isModerator) {
      return res.status(403).json({ message: 'You must be a moderator to approve resources' });
    }
    
    // Approve resource
    resource.isApproved = true;
    resource.approvedBy = req.user._id;
    
    await resource.save();
    
    // Notify group members
    for (const memberId of studyGroup.members) {
      if (memberId.toString() !== req.user._id.toString() && 
          memberId.toString() !== resource.uploadedBy.toString()) {
        const notification = new Notification({
          userId: memberId,
          title: 'New Study Group Resource',
          message: `A new resource "${resource.title}" has been added to study group "${studyGroup.name}"`,
          type: 'new_resource',
          relatedId: resource._id,
          relatedType: 'study_group_resource'
        });
        
        await notification.save();
      }
    }
    
    // Notify uploader
    const notification = new Notification({
      userId: resource.uploadedBy,
      title: 'Resource Approved',
      message: `Your resource "${resource.title}" has been approved in study group "${studyGroup.name}"`,
      type: 'resource_approved',
      relatedId: resource._id,
      relatedType: 'study_group_resource'
    });
    
    await notification.save();
    
    return res.status(200).json({ message: 'Resource approved successfully', resource });
  } catch (error) {
    console.error('Error approving resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to approve resource' });
  }
};

/**
 * Like resource
 */
exports.likeResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to like resources' });
    }
    
    // Check if resource is approved
    if (!resource.isApproved) {
      return res.status(403).json({ message: 'This resource is pending approval' });
    }
    
    // Check if user has already liked the resource
    const hasLiked = resource.likes.includes(req.user._id);
    
    if (hasLiked) {
      // Unlike
      resource.likes = resource.likes.filter(
        userId => userId.toString() !== req.user._id.toString()
      );
    } else {
      // Like
      resource.likes.push(req.user._id);
      
      // Notify uploader if not self
      if (resource.uploadedBy.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: resource.uploadedBy,
          title: 'Resource Liked',
          message: `${req.user.name} liked your resource "${resource.title}"`,
          type: 'resource_liked',
          relatedId: resource._id,
          relatedType: 'study_group_resource'
        });
        
        await notification.save();
      }
    }
    
    await resource.save();
    
    return res.status(200).json({ 
      message: hasLiked ? 'Resource unliked' : 'Resource liked',
      likes: resource.likes.length,
      hasLiked: !hasLiked
    });
  } catch (error) {
    console.error('Error liking resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to like resource' });
  }
};

/**
 * Add comment to resource
 */
exports.addComment = async (req, res) => {
  try {
    const { resourceId } = req.params;
    const { content } = req.body;
    
    // Validate required fields
    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to comment on resources' });
    }
    
    // Check if resource is approved
    if (!resource.isApproved) {
      return res.status(403).json({ message: 'This resource is pending approval' });
    }
    
    // Add comment
    const comment = {
      content,
      createdBy: req.user._id,
      createdAt: new Date()
    };
    
    resource.comments.push(comment);
    await resource.save();
    
    // Populate comment creator
    const populatedResource = await StudyGroupResource.findById(resourceId)
      .populate({
        path: 'comments.createdBy',
        select: 'name avatar'
      });
    
    const newComment = populatedResource.comments[populatedResource.comments.length - 1];
    
    // Notify resource uploader if not self
    if (resource.uploadedBy.toString() !== req.user._id.toString()) {
      const notification = new Notification({
        userId: resource.uploadedBy,
        title: 'New Comment on Resource',
        message: `${req.user.name} commented on your resource "${resource.title}"`,
        type: 'resource_comment',
        relatedId: resource._id,
        relatedType: 'study_group_resource'
      });
      
      await notification.save();
    }
    
    return res.status(201).json(newComment);
  } catch (error) {
    console.error('Error adding comment:', error);
    return res.status(500).json({ message: error.message || 'Failed to add comment' });
  }
};

/**
 * Download resource
 */
exports.downloadResource = async (req, res) => {
  try {
    const { resourceId } = req.params;
    
    // Find resource
    const resource = await StudyGroupResource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(resource.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to download resources' });
    }
    
    // Check if resource is approved
    if (!resource.isApproved) {
      return res.status(403).json({ message: 'This resource is pending approval' });
    }
    
    // Check if resource has a file
    if (!resource.fileDetails || !resource.fileDetails.path) {
      return res.status(400).json({ message: 'This resource does not have a downloadable file' });
    }
    
    // Check if file exists
    const filePath = path.join(__dirname, '..', resource.fileDetails.path);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }
    
    // Increment download count
    resource.downloads += 1;
    await resource.save();
    
    // Send file
    res.download(filePath, resource.fileDetails.originalname);
  } catch (error) {
    console.error('Error downloading resource:', error);
    return res.status(500).json({ message: error.message || 'Failed to download resource' });
  }
};
