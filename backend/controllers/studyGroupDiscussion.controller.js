const StudyGroup = require('../models/studyGroup.model');
const StudyGroupDiscussion = require('../models/studyGroupDiscussion.model');
const Notification = require('../models/notification.model');

/**
 * Study Group Discussion Controller
 * 
 * Handles operations for discussions within study groups
 */

/**
 * Create a new discussion
 */
exports.createDiscussion = async (req, res) => {
  try {
    const { studyGroupId } = req.params;
    const { 
      title, content, isPinned, 
      isAnnouncement, tags 
    } = req.body;
    
    // Validate required fields
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to create discussions' });
    }
    
    // Check if user is a moderator for pinned or announcement posts
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if ((isPinned || isAnnouncement) && !isModerator) {
      return res.status(403).json({ message: 'Only moderators can create pinned or announcement posts' });
    }
    
    // Create discussion
    const discussion = new StudyGroupDiscussion({
      studyGroupId,
      title,
      content,
      createdBy: req.user._id,
      isPinned: isPinned || false,
      isAnnouncement: isAnnouncement || false,
      tags: tags || []
    });
    
    // Handle attachments if present
    if (req.files && req.files.length > 0) {
      discussion.attachments = req.files.map(file => ({
        originalname: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      }));
    }
    
    await discussion.save();
    
    // Notify group members
    for (const memberId of studyGroup.members) {
      if (memberId.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: memberId,
          title: isAnnouncement ? 'New Study Group Announcement' : 'New Study Group Discussion',
          message: `${isAnnouncement ? 'Announcement' : 'Discussion'}: "${title}" in study group "${studyGroup.name}"`,
          type: isAnnouncement ? 'study_group_announcement' : 'study_group_discussion',
          relatedId: discussion._id,
          relatedType: 'study_group_discussion'
        });
        
        await notification.save();
      }
    }
    
    return res.status(201).json(discussion);
  } catch (error) {
    console.error('Error creating discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to create discussion' });
  }
};

/**
 * Get discussions for a study group
 */
exports.getGroupDiscussions = async (req, res) => {
  try {
    const { studyGroupId } = req.params;
    const { 
      sortBy = 'createdAt', 
      order = 'desc', 
      page = 1, 
      limit = 10,
      filter
    } = req.query;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to view discussions' });
    }
    
    // Build query
    const query = { studyGroupId };
    
    // Add filter if provided
    if (filter === 'announcements') {
      query.isAnnouncement = true;
    } else if (filter === 'pinned') {
      query.isPinned = true;
    }
    
    // Build sort options
    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get discussions
    const discussions = await StudyGroupDiscussion.find(query)
      .populate('createdBy', 'name avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count
    const totalCount = await StudyGroupDiscussion.countDocuments(query);
    
    // Get pinned discussions if not already filtered
    let pinnedDiscussions = [];
    if (filter !== 'pinned' && filter !== 'announcements' && page === 1) {
      pinnedDiscussions = await StudyGroupDiscussion.find({
        studyGroupId,
        isPinned: true
      })
        .populate('createdBy', 'name avatar')
        .sort({ createdAt: -1 });
    }
    
    return res.status(200).json({
      discussions,
      pinnedDiscussions,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error getting group discussions:', error);
    return res.status(500).json({ message: error.message || 'Failed to get group discussions' });
  }
};

/**
 * Get discussion details
 */
exports.getDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId)
      .populate('createdBy', 'name avatar')
      .populate({
        path: 'replies.createdBy',
        select: 'name avatar'
      })
      .populate({
        path: 'replies.replies.createdBy',
        select: 'name avatar'
      });
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to view discussions' });
    }
    
    // Increment view count
    discussion.views += 1;
    await discussion.save();
    
    return res.status(200).json(discussion);
  } catch (error) {
    console.error('Error getting discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to get discussion' });
  }
};

/**
 * Update discussion
 */
exports.updateDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    const { title, content, isPinned, isAnnouncement, tags } = req.body;
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to update the discussion
    const isCreator = discussion.createdBy.toString() === req.user._id.toString();
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isCreator && !isModerator) {
      return res.status(403).json({ message: 'You are not authorized to update this discussion' });
    }
    
    // Check if user is a moderator for pinned or announcement posts
    if ((isPinned !== undefined || isAnnouncement !== undefined) && !isModerator) {
      return res.status(403).json({ message: 'Only moderators can update pinned or announcement status' });
    }
    
    // Update discussion
    if (title) discussion.title = title;
    if (content) discussion.content = content;
    if (isPinned !== undefined && isModerator) discussion.isPinned = isPinned;
    if (isAnnouncement !== undefined && isModerator) discussion.isAnnouncement = isAnnouncement;
    if (tags) discussion.tags = tags;
    
    await discussion.save();
    
    return res.status(200).json(discussion);
  } catch (error) {
    console.error('Error updating discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to update discussion' });
  }
};

/**
 * Delete discussion
 */
exports.deleteDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to delete the discussion
    const isCreator = discussion.createdBy.toString() === req.user._id.toString();
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (!isCreator && !isModerator) {
      return res.status(403).json({ message: 'You are not authorized to delete this discussion' });
    }
    
    // Delete discussion
    await StudyGroupDiscussion.findByIdAndDelete(discussionId);
    
    return res.status(200).json({ message: 'Discussion deleted successfully' });
  } catch (error) {
    console.error('Error deleting discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to delete discussion' });
  }
};

/**
 * Like discussion
 */
exports.likeDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to like discussions' });
    }
    
    // Check if user has already liked the discussion
    const hasLiked = discussion.likes.includes(req.user._id);
    
    if (hasLiked) {
      // Unlike
      discussion.likes = discussion.likes.filter(
        userId => userId.toString() !== req.user._id.toString()
      );
    } else {
      // Like
      discussion.likes.push(req.user._id);
      
      // Notify creator if not self
      if (discussion.createdBy.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: discussion.createdBy,
          title: 'Discussion Liked',
          message: `${req.user.name} liked your discussion "${discussion.title}"`,
          type: 'discussion_liked',
          relatedId: discussion._id,
          relatedType: 'study_group_discussion'
        });
        
        await notification.save();
      }
    }
    
    await discussion.save();
    
    return res.status(200).json({ 
      message: hasLiked ? 'Discussion unliked' : 'Discussion liked',
      likes: discussion.likes.length,
      hasLiked: !hasLiked
    });
  } catch (error) {
    console.error('Error liking discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to like discussion' });
  }
};

/**
 * Add reply to discussion
 */
exports.addReply = async (req, res) => {
  try {
    const { discussionId } = req.params;
    const { content } = req.body;
    
    // Validate required fields
    if (!content) {
      return res.status(400).json({ message: 'Reply content is required' });
    }
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to reply to discussions' });
    }
    
    // Create reply
    const reply = {
      content,
      createdBy: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date(),
      likes: [],
      replies: []
    };
    
    // Handle attachments if present
    if (req.files && req.files.length > 0) {
      reply.attachments = req.files.map(file => ({
        originalname: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      }));
    }
    
    // Add reply to discussion
    discussion.replies.push(reply);
    await discussion.save();
    
    // Get the newly added reply with populated user
    const updatedDiscussion = await StudyGroupDiscussion.findById(discussionId)
      .populate({
        path: 'replies.createdBy',
        select: 'name avatar'
      });
    
    const newReply = updatedDiscussion.replies[updatedDiscussion.replies.length - 1];
    
    // Notify discussion creator if not self
    if (discussion.createdBy.toString() !== req.user._id.toString()) {
      const notification = new Notification({
        userId: discussion.createdBy,
        title: 'New Reply to Discussion',
        message: `${req.user.name} replied to your discussion "${discussion.title}"`,
        type: 'discussion_reply',
        relatedId: discussion._id,
        relatedType: 'study_group_discussion'
      });
      
      await notification.save();
    }
    
    return res.status(201).json(newReply);
  } catch (error) {
    console.error('Error adding reply:', error);
    return res.status(500).json({ message: error.message || 'Failed to add reply' });
  }
};

/**
 * Add nested reply
 */
exports.addNestedReply = async (req, res) => {
  try {
    const { discussionId, replyId } = req.params;
    const { content } = req.body;
    
    // Validate required fields
    if (!content) {
      return res.status(400).json({ message: 'Reply content is required' });
    }
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to reply to discussions' });
    }
    
    // Find parent reply
    const parentReplyIndex = discussion.replies.findIndex(
      reply => reply._id.toString() === replyId
    );
    
    if (parentReplyIndex === -1) {
      return res.status(404).json({ message: 'Parent reply not found' });
    }
    
    // Create nested reply
    const nestedReply = {
      content,
      createdBy: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date(),
      likes: []
    };
    
    // Add nested reply to parent reply
    discussion.replies[parentReplyIndex].replies.push(nestedReply);
    await discussion.save();
    
    // Get the newly added nested reply with populated user
    const updatedDiscussion = await StudyGroupDiscussion.findById(discussionId)
      .populate({
        path: 'replies.replies.createdBy',
        select: 'name avatar'
      });
    
    const parentReply = updatedDiscussion.replies[parentReplyIndex];
    const newNestedReply = parentReply.replies[parentReply.replies.length - 1];
    
    // Notify parent reply creator if not self
    const parentReplyCreatorId = discussion.replies[parentReplyIndex].createdBy;
    
    if (parentReplyCreatorId.toString() !== req.user._id.toString()) {
      const notification = new Notification({
        userId: parentReplyCreatorId,
        title: 'New Reply to Your Comment',
        message: `${req.user.name} replied to your comment in "${discussion.title}"`,
        type: 'nested_reply',
        relatedId: discussion._id,
        relatedType: 'study_group_discussion'
      });
      
      await notification.save();
    }
    
    return res.status(201).json(newNestedReply);
  } catch (error) {
    console.error('Error adding nested reply:', error);
    return res.status(500).json({ message: error.message || 'Failed to add nested reply' });
  }
};

/**
 * Like reply
 */
exports.likeReply = async (req, res) => {
  try {
    const { discussionId, replyId } = req.params;
    
    // Find discussion
    const discussion = await StudyGroupDiscussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Find study group
    const studyGroup = await StudyGroup.findById(discussion.studyGroupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the study group to like replies' });
    }
    
    // Find reply
    const replyIndex = discussion.replies.findIndex(
      reply => reply._id.toString() === replyId
    );
    
    if (replyIndex === -1) {
      return res.status(404).json({ message: 'Reply not found' });
    }
    
    // Check if user has already liked the reply
    const reply = discussion.replies[replyIndex];
    const hasLiked = reply.likes.includes(req.user._id);
    
    if (hasLiked) {
      // Unlike
      discussion.replies[replyIndex].likes = reply.likes.filter(
        userId => userId.toString() !== req.user._id.toString()
      );
    } else {
      // Like
      discussion.replies[replyIndex].likes.push(req.user._id);
      
      // Notify reply creator if not self
      if (reply.createdBy.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: reply.createdBy,
          title: 'Reply Liked',
          message: `${req.user.name} liked your reply in "${discussion.title}"`,
          type: 'reply_liked',
          relatedId: discussion._id,
          relatedType: 'study_group_discussion'
        });
        
        await notification.save();
      }
    }
    
    await discussion.save();
    
    return res.status(200).json({ 
      message: hasLiked ? 'Reply unliked' : 'Reply liked',
      likes: discussion.replies[replyIndex].likes.length,
      hasLiked: !hasLiked
    });
  } catch (error) {
    console.error('Error liking reply:', error);
    return res.status(500).json({ message: error.message || 'Failed to like reply' });
  }
};
