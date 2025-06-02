const Discussion = require('../models/discussion.model');
const DiscussionPost = require('../models/discussionPost.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Lesson = require('../models/lesson.model');
const Module = require('../models/module.model');
const Notification = require('../models/notification.model');
const { sendEmail } = require('../utils/emailService');

/**
 * Discussion Controller
 * 
 * Handles operations for course discussions and forums
 */

/**
 * Create a new discussion
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createDiscussion = async (req, res) => {
  try {
    const { title, description, courseId, lessonId, moduleId, isAnnouncement, isPinned, tags, allowReplies } = req.body;
    
    // Validate required fields
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    
    // Validate that at least one context ID is provided
    if (!courseId && !lessonId && !moduleId) {
      return res.status(400).json({ message: 'At least one of courseId, lessonId, or moduleId is required' });
    }
    
    // Check if user has permission to create discussion
    // For announcements and pinned discussions, user must be instructor or admin
    if ((isAnnouncement || isPinned) && !req.user.roles.some(role => ['instructor', 'admin'].includes(role))) {
      return res.status(403).json({ message: 'You do not have permission to create announcements or pin discussions' });
    }
    
    // Create new discussion
    const discussion = new Discussion({
      title,
      description,
      courseId: courseId || null,
      lessonId: lessonId || null,
      moduleId: moduleId || null,
      createdBy: req.user._id,
      isAnnouncement: isAnnouncement || false,
      isPinned: isPinned || false,
      tags: tags || [],
      allowReplies: allowReplies !== false
    });
    
    await discussion.save();
    
    // If it's an announcement, notify all course participants
    if (isAnnouncement && courseId) {
      // Get all enrolled students
      const course = await Course.findById(courseId).populate('enrolledStudents');
      
      if (course && course.enrolledStudents && course.enrolledStudents.length > 0) {
        // Create notifications for each student
        const notificationPromises = course.enrolledStudents.map(student => {
          const notification = new Notification({
            userId: student._id,
            title: `New Announcement: ${title}`,
            message: `A new announcement has been posted in ${course.title}`,
            type: 'announcement',
            relatedId: discussion._id,
            relatedType: 'discussion'
          });
          
          return notification.save();
        });
        
        await Promise.all(notificationPromises);
        
        // Send email notifications (optional, can be batched or handled by a queue)
        // This is just a simple implementation
        course.enrolledStudents.forEach(student => {
          if (student.email && student.notificationPreferences?.emailAnnouncements) {
            sendEmail({
              to: student.email,
              subject: `New Announcement: ${title}`,
              template: 'announcement',
              context: {
                studentName: student.name,
                courseName: course.title,
                announcementTitle: title,
                announcementLink: `${process.env.FRONTEND_URL}/courses/${courseId}/discussions/${discussion._id}`
              }
            });
          }
        });
      }
    }
    
    return res.status(201).json(discussion);
  } catch (error) {
    console.error('Error creating discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to create discussion' });
  }
};

/**
 * Get all discussions for a course
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCourseDiscussions = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { page = 1, limit = 20, filter, sort = 'latest' } = req.query;
    
    // Parse pagination parameters
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    const skip = (parsedPage - 1) * parsedLimit;
    
    // Build query
    const query = { courseId };
    
    // Apply filters
    if (filter === 'announcements') {
      query.isAnnouncement = true;
    } else if (filter === 'pinned') {
      query.isPinned = true;
    }
    
    // Build sort options
    let sortOptions = {};
    if (sort === 'latest') {
      sortOptions = { createdAt: -1 };
    } else if (sort === 'activity') {
      sortOptions = { lastActivityAt: -1 };
    } else if (sort === 'popular') {
      sortOptions = { viewCount: -1 };
    }
    
    // Get total count
    const totalCount = await Discussion.countDocuments(query);
    
    // Get discussions with pagination
    const discussions = await Discussion.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parsedLimit)
      .populate('createdBy', 'name avatar roles')
      .lean();
    
    // Get post counts for each discussion
    const discussionIds = discussions.map(d => d._id);
    const postCounts = await DiscussionPost.aggregate([
      { $match: { discussionId: { $in: discussionIds } } },
      { $group: { _id: '$discussionId', count: { $sum: 1 } } }
    ]);
    
    // Map post counts to discussions
    const discussionsWithCounts = discussions.map(discussion => {
      const postCountObj = postCounts.find(pc => pc._id.toString() === discussion._id.toString());
      return {
        ...discussion,
        postCount: postCountObj ? postCountObj.count : 0
      };
    });
    
    return res.status(200).json({
      discussions: discussionsWithCounts,
      pagination: {
        totalCount,
        totalPages: Math.ceil(totalCount / parsedLimit),
        currentPage: parsedPage,
        hasNextPage: skip + parsedLimit < totalCount,
        hasPrevPage: parsedPage > 1
      }
    });
  } catch (error) {
    console.error('Error getting course discussions:', error);
    return res.status(500).json({ message: error.message || 'Failed to get course discussions' });
  }
};

/**
 * Get a single discussion with its posts
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    
    // Get discussion
    const discussion = await Discussion.findById(discussionId)
      .populate('createdBy', 'name avatar roles')
      .lean();
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Increment view count
    await Discussion.findByIdAndUpdate(discussionId, { $inc: { viewCount: 1 } });
    
    // Get root-level posts (no parentPostId)
    const rootPosts = await DiscussionPost.find({ 
      discussionId, 
      parentPostId: null 
    })
      .sort({ createdAt: 1 })
      .populate('authorId', 'name avatar roles')
      .lean();
    
    // Get all reply posts
    const replyPostIds = [];
    const postIds = rootPosts.map(post => {
      replyPostIds.push(post._id);
      return post._id;
    });
    
    const replyPosts = await DiscussionPost.find({
      discussionId,
      parentPostId: { $in: replyPostIds }
    })
      .sort({ createdAt: 1 })
      .populate('authorId', 'name avatar roles')
      .lean();
    
    // Organize posts into a nested structure
    const postsWithReplies = rootPosts.map(rootPost => {
      const replies = replyPosts.filter(reply => 
        reply.parentPostId && reply.parentPostId.toString() === rootPost._id.toString()
      );
      
      return {
        ...rootPost,
        replies
      };
    });
    
    return res.status(200).json({
      discussion: {
        ...discussion,
        posts: postsWithReplies
      }
    });
  } catch (error) {
    console.error('Error getting discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to get discussion' });
  }
};

/**
 * Update a discussion
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    const { title, description, isPinned, isLocked, tags, allowReplies } = req.body;
    
    // Get discussion
    const discussion = await Discussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Check if user has permission to update
    const isCreator = discussion.createdBy.toString() === req.user._id.toString();
    const isInstructor = req.user.roles.includes('instructor');
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isCreator && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You do not have permission to update this discussion' });
    }
    
    // Only instructors and admins can pin or lock discussions
    if ((isPinned !== undefined || isLocked !== undefined) && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'Only instructors and admins can pin or lock discussions' });
    }
    
    // Update discussion
    if (title) discussion.title = title;
    if (description) discussion.description = description;
    if (isPinned !== undefined) discussion.isPinned = isPinned;
    if (isLocked !== undefined) discussion.isLocked = isLocked;
    if (tags) discussion.tags = tags;
    if (allowReplies !== undefined) discussion.allowReplies = allowReplies;
    
    await discussion.save();
    
    return res.status(200).json(discussion);
  } catch (error) {
    console.error('Error updating discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to update discussion' });
  }
};

/**
 * Delete a discussion
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteDiscussion = async (req, res) => {
  try {
    const { discussionId } = req.params;
    
    // Get discussion
    const discussion = await Discussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Check if user has permission to delete
    const isCreator = discussion.createdBy.toString() === req.user._id.toString();
    const isInstructor = req.user.roles.includes('instructor');
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isCreator && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You do not have permission to delete this discussion' });
    }
    
    // Delete all posts in the discussion
    await DiscussionPost.deleteMany({ discussionId });
    
    // Delete the discussion
    await Discussion.findByIdAndDelete(discussionId);
    
    return res.status(200).json({ message: 'Discussion deleted successfully' });
  } catch (error) {
    console.error('Error deleting discussion:', error);
    return res.status(500).json({ message: error.message || 'Failed to delete discussion' });
  }
};

/**
 * Create a new post in a discussion
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createPost = async (req, res) => {
  try {
    const { discussionId } = req.params;
    const { content, contentType, parentPostId, attachments } = req.body;
    
    // Validate required fields
    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }
    
    // Get discussion
    const discussion = await Discussion.findById(discussionId);
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Check if discussion is locked
    if (discussion.isLocked) {
      return res.status(403).json({ message: 'This discussion is locked and does not allow new posts' });
    }
    
    // Check if replies are allowed
    if (parentPostId && !discussion.allowReplies) {
      return res.status(403).json({ message: 'Replies are not allowed in this discussion' });
    }
    
    // If it's a reply, check if parent post exists
    if (parentPostId) {
      const parentPost = await DiscussionPost.findById(parentPostId);
      
      if (!parentPost) {
        return res.status(404).json({ message: 'Parent post not found' });
      }
      
      // Ensure parent post belongs to the same discussion
      if (parentPost.discussionId.toString() !== discussionId) {
        return res.status(400).json({ message: 'Parent post does not belong to this discussion' });
      }
    }
    
    // Check if user is an instructor
    const isInstructor = req.user.roles.includes('instructor');
    
    // Create new post
    const post = new DiscussionPost({
      discussionId,
      content,
      contentType: contentType || 'markdown',
      authorId: req.user._id,
      parentPostId: parentPostId || null,
      isInstructorResponse: isInstructor,
      attachments: attachments || []
    });
    
    await post.save();
    
    // Update discussion's lastActivityAt
    discussion.lastActivityAt = new Date();
    await discussion.save();
    
    // If it's a reply, notify the parent post author
    if (parentPostId) {
      const parentPost = await DiscussionPost.findById(parentPostId).populate('authorId');
      
      if (parentPost && parentPost.authorId && parentPost.authorId._id.toString() !== req.user._id.toString()) {
        // Create notification
        const notification = new Notification({
          userId: parentPost.authorId._id,
          title: 'New Reply to Your Post',
          message: `${req.user.name} replied to your post in "${discussion.title}"`,
          type: 'discussion_reply',
          relatedId: post._id,
          relatedType: 'discussion_post'
        });
        
        await notification.save();
        
        // Send email notification (optional)
        if (parentPost.authorId.email && parentPost.authorId.notificationPreferences?.emailDiscussionReplies) {
          sendEmail({
            to: parentPost.authorId.email,
            subject: 'New Reply to Your Post',
            template: 'discussion_reply',
            context: {
              userName: parentPost.authorId.name,
              replierName: req.user.name,
              discussionTitle: discussion.title,
              replyLink: `${process.env.FRONTEND_URL}/courses/${discussion.courseId}/discussions/${discussionId}#post-${post._id}`
            }
          });
        }
      }
    }
    
    // Process mentions
    const mentionRegex = /@\[(.*?)\]\(([a-f\d]{24})\)/g;
    const mentions = [];
    let match;
    
    while ((match = mentionRegex.exec(content)) !== null) {
      const userId = match[2];
      
      // Add to mentions array if not already added
      if (!mentions.some(m => m.userId.toString() === userId)) {
        mentions.push({ userId });
      }
    }
    
    // If there are mentions, save them and create notifications
    if (mentions.length > 0) {
      // Update post with mentions
      post.mentions = mentions;
      await post.save();
      
      // Create notifications for mentioned users
      const notificationPromises = mentions.map(mention => {
        // Skip if the mentioned user is the author
        if (mention.userId.toString() === req.user._id.toString()) {
          return Promise.resolve();
        }
        
        const notification = new Notification({
          userId: mention.userId,
          title: 'You were mentioned in a discussion',
          message: `${req.user.name} mentioned you in "${discussion.title}"`,
          type: 'discussion_mention',
          relatedId: post._id,
          relatedType: 'discussion_post'
        });
        
        return notification.save();
      });
      
      await Promise.all(notificationPromises);
      
      // Send email notifications to mentioned users (optional)
      mentions.forEach(async mention => {
        // Skip if the mentioned user is the author
        if (mention.userId.toString() === req.user._id.toString()) {
          return;
        }
        
        const mentionedUser = await User.findById(mention.userId);
        
        if (mentionedUser && mentionedUser.email && mentionedUser.notificationPreferences?.emailMentions) {
          sendEmail({
            to: mentionedUser.email,
            subject: 'You were mentioned in a discussion',
            template: 'discussion_mention',
            context: {
              userName: mentionedUser.name,
              mentionerName: req.user.name,
              discussionTitle: discussion.title,
              mentionLink: `${process.env.FRONTEND_URL}/courses/${discussion.courseId}/discussions/${discussionId}#post-${post._id}`
            }
          });
        }
      });
    }
    
    // Populate author info before returning
    const populatedPost = await DiscussionPost.findById(post._id)
      .populate('authorId', 'name avatar roles')
      .lean();
    
    return res.status(201).json(populatedPost);
  } catch (error) {
    console.error('Error creating post:', error);
    return res.status(500).json({ message: error.message || 'Failed to create post' });
  }
};

/**
 * Update a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, contentType, isAnswer } = req.body;
    
    // Get post
    const post = await DiscussionPost.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Check if user has permission to update
    const isAuthor = post.authorId.toString() === req.user._id.toString();
    const isInstructor = req.user.roles.includes('instructor');
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isAuthor && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You do not have permission to update this post' });
    }
    
    // Only instructors and admins can mark a post as an answer
    if (isAnswer !== undefined && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'Only instructors and admins can mark posts as answers' });
    }
    
    // If content is being updated, store the previous version in edit history
    if (content && content !== post.content) {
      // Add current content to edit history
      post.editHistory.push({
        content: post.content,
        editedAt: new Date()
      });
      
      // Update content
      post.content = content;
      post.isEdited = true;
    }
    
    // Update other fields
    if (contentType) post.contentType = contentType;
    if (isAnswer !== undefined) post.isAnswer = isAnswer;
    
    await post.save();
    
    // Get discussion to update lastActivityAt
    const discussion = await Discussion.findById(post.discussionId);
    
    if (discussion) {
      discussion.lastActivityAt = new Date();
      await discussion.save();
    }
    
    // Populate author info before returning
    const updatedPost = await DiscussionPost.findById(postId)
      .populate('authorId', 'name avatar roles')
      .lean();
    
    return res.status(200).json(updatedPost);
  } catch (error) {
    console.error('Error updating post:', error);
    return res.status(500).json({ message: error.message || 'Failed to update post' });
  }
};

/**
 * Delete a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    
    // Get post
    const post = await DiscussionPost.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Check if user has permission to delete
    const isAuthor = post.authorId.toString() === req.user._id.toString();
    const isInstructor = req.user.roles.includes('instructor');
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isAuthor && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You do not have permission to delete this post' });
    }
    
    // Check if post has replies
    const hasReplies = await DiscussionPost.exists({ parentPostId: postId });
    
    if (hasReplies) {
      // If post has replies, just hide it instead of deleting
      post.isHidden = true;
      post.hiddenReason = 'Deleted by user';
      post.hiddenBy = req.user._id;
      
      await post.save();
    } else {
      // If no replies, delete the post
      await DiscussionPost.findByIdAndDelete(postId);
    }
    
    // Get discussion to update lastActivityAt
    const discussion = await Discussion.findById(post.discussionId);
    
    if (discussion) {
      discussion.lastActivityAt = new Date();
      await discussion.save();
    }
    
    return res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    return res.status(500).json({ message: error.message || 'Failed to delete post' });
  }
};

/**
 * Like or unlike a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;
    
    // Get post
    const post = await DiscussionPost.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Check if user has already liked the post
    const likeIndex = post.likes.findIndex(like => like.userId.toString() === req.user._id.toString());
    
    if (likeIndex === -1) {
      // User hasn't liked the post, add like
      post.likes.push({
        userId: req.user._id,
        createdAt: new Date()
      });
      
      // Notify post author of the like (if not the same user)
      if (post.authorId.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: post.authorId,
          title: 'Someone liked your post',
          message: `${req.user.name} liked your post in a discussion`,
          type: 'post_like',
          relatedId: post._id,
          relatedType: 'discussion_post'
        });
        
        await notification.save();
      }
    } else {
      // User has already liked the post, remove like
      post.likes.splice(likeIndex, 1);
    }
    
    await post.save();
    
    return res.status(200).json({
      postId: post._id,
      likes: post.likes,
      likeCount: post.likes.length
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    return res.status(500).json({ message: error.message || 'Failed to toggle like' });
  }
};
