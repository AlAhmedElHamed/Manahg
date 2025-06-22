const Discussion = require('../models/discussion.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Discussion Forum Controller
 * Handles course-wide discussion forums and Q&A functionality
 * Part of Phase 2: Communication Tools - Discussion Forums
 */
class DiscussionForumController {

  /**
   * Get all discussions for a course
   * @route GET /api/courses/:courseId/discussions
   */
  async getCourseDiscussions(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        category = '',
        status = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = '',
        pinned = ''
      } = req.query;

      const { courseId } = req.params;
      const userId = req.user._id;
      const skip = (page - 1) * limit;

      // Verify user has access to course
      const enrollment = await Enrollment.findOne({
        course: courseId,
        student: userId,
        status: 'active'
      });

      const course = await Course.findById(courseId);
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!enrollment && !isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to course discussions'
        });
      }

      // Build filter
      const filter = {
        course: courseId,
        isDeleted: false
      };

      if (category) filter.category = category;
      if (status) filter.status = status;
      if (pinned !== '') filter.isPinned = pinned === 'true';
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      // Build sort object
      const sort = {};
      if (pinned === '') {
        sort.isPinned = -1; // Show pinned first
      }
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get discussions with pagination
      const [discussions, totalCount] = await Promise.all([
        Discussion.find(filter)
          .populate('author', 'name profilePicture role')
          .populate('course', 'title')
          .populate('lastReply.author', 'name profilePicture')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Discussion.countDocuments(filter)
      ]);

      // Add user interaction data
      const discussionsWithInteractions = discussions.map(discussion => {
        const hasLiked = discussion.likes && discussion.likes.includes(userId);
        const hasBookmarked = discussion.bookmarks && discussion.bookmarks.includes(userId);
        
        return {
          ...discussion,
          userInteractions: {
            hasLiked,
            hasBookmarked,
            canEdit: discussion.author._id.toString() === userId.toString() || isInstructor || isAdmin,
            canDelete: discussion.author._id.toString() === userId.toString() || isInstructor || isAdmin,
            canPin: isInstructor || isAdmin
          },
          stats: {
            likeCount: discussion.likes ? discussion.likes.length : 0,
            replyCount: discussion.replyCount || 0,
            viewCount: discussion.viewCount || 0,
            bookmarkCount: discussion.bookmarks ? discussion.bookmarks.length : 0
          }
        };
      });

      res.json({
        success: true,
        data: {
          discussions: discussionsWithInteractions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getCourseDiscussions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve discussions',
        error: error.message
      });
    }
  }

  /**
   * Get discussion by ID with replies
   * @route GET /api/discussions/:discussionId
   */
  async getDiscussionById(req, res) {
    try {
      const { discussionId } = req.params;
      const userId = req.user._id;
      const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'asc' } = req.query;

      const discussion = await Discussion.findById(discussionId)
        .populate('author', 'name profilePicture role')
        .populate('course', 'title')
        .lean();

      if (!discussion || discussion.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Discussion not found'
        });
      }

      // Verify user has access to course
      const enrollment = await Enrollment.findOne({
        course: discussion.course._id,
        student: userId,
        status: 'active'
      });

      const course = await Course.findById(discussion.course._id);
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!enrollment && !isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this discussion'
        });
      }

      // Increment view count
      await Discussion.findByIdAndUpdate(discussionId, {
        $inc: { viewCount: 1 }
      });

      // Get replies with pagination
      const skip = (page - 1) * limit;
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const [replies, totalReplies] = await Promise.all([
        Discussion.findById(discussionId)
          .select('replies')
          .populate({
            path: 'replies',
            populate: {
              path: 'author',
              select: 'name profilePicture role'
            },
            options: {
              sort,
              skip,
              limit: parseInt(limit)
            }
          })
          .lean(),
        Discussion.aggregate([
          { $match: { _id: mongoose.Types.ObjectId(discussionId) } },
          { $project: { replyCount: { $size: '$replies' } } }
        ])
      ]);

      // Add user interaction data
      const hasLiked = discussion.likes && discussion.likes.includes(userId);
      const hasBookmarked = discussion.bookmarks && discussion.bookmarks.includes(userId);

      const discussionWithDetails = {
        ...discussion,
        userInteractions: {
          hasLiked,
          hasBookmarked,
          canEdit: discussion.author._id.toString() === userId.toString() || isInstructor || isAdmin,
          canDelete: discussion.author._id.toString() === userId.toString() || isInstructor || isAdmin,
          canPin: isInstructor || isAdmin,
          canReply: true
        },
        stats: {
          likeCount: discussion.likes ? discussion.likes.length : 0,
          replyCount: totalReplies[0] ? totalReplies[0].replyCount : 0,
          viewCount: discussion.viewCount || 0,
          bookmarkCount: discussion.bookmarks ? discussion.bookmarks.length : 0
        },
        replies: replies ? replies.replies : []
      };

      res.json({
        success: true,
        data: {
          discussion: discussionWithDetails,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil((totalReplies[0] ? totalReplies[0].replyCount : 0) / limit),
            totalItems: totalReplies[0] ? totalReplies[0].replyCount : 0,
            hasNext: page * limit < (totalReplies[0] ? totalReplies[0].replyCount : 0),
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getDiscussionById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve discussion',
        error: error.message
      });
    }
  }

  /**
   * Create a new discussion
   * @route POST /api/courses/:courseId/discussions
   */
  async createDiscussion(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        title,
        content,
        category = 'general',
        tags = [],
        isQuestion = false,
        isAnonymous = false
      } = req.body;

      const { courseId } = req.params;
      const userId = req.user._id;

      // Verify user has access to course
      const enrollment = await Enrollment.findOne({
        course: courseId,
        student: userId,
        status: 'active'
      });

      const course = await Course.findById(courseId);
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!enrollment && !isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'You must be enrolled in the course to create discussions'
        });
      }

      // Create discussion
      const discussion = new Discussion({
        title,
        content,
        author: userId,
        course: courseId,
        category,
        tags,
        isQuestion,
        isAnonymous,
        status: 'active',
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await discussion.save();

      // Log discussion creation
      await this._logDiscussionAction(userId, discussion._id, 'discussion_created', {
        title: discussion.title,
        courseId,
        category: discussion.category,
        isQuestion: discussion.isQuestion
      });

      res.status(201).json({
        success: true,
        message: 'Discussion created successfully',
        data: {
          discussionId: discussion._id,
          title: discussion.title,
          category: discussion.category,
          isQuestion: discussion.isQuestion
        }
      });

    } catch (error) {
      console.error('Error in createDiscussion:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create discussion',
        error: error.message
      });
    }
  }

  /**
   * Update discussion
   * @route PUT /api/discussions/:discussionId
   */
  async updateDiscussion(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { discussionId } = req.params;
      const updateData = req.body;
      const userId = req.user._id;

      const discussion = await Discussion.findById(discussionId);

      if (!discussion || discussion.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Discussion not found'
        });
      }

      // Check permissions
      const course = await Course.findById(discussion.course);
      const isAuthor = discussion.author.toString() === userId.toString();
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!isAuthor && !isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'You can only edit your own discussions'
        });
      }

      // Update discussion
      Object.assign(discussion, updateData);
      discussion.updatedAt = new Date();
      discussion.isEdited = true;
      await discussion.save();

      // Log update action
      await this._logDiscussionAction(userId, discussion._id, 'discussion_updated', {
        updatedFields: Object.keys(updateData),
        updatedBy: isAuthor ? 'author' : (isInstructor ? 'instructor' : 'admin')
      });

      res.json({
        success: true,
        message: 'Discussion updated successfully',
        data: {
          discussionId: discussion._id,
          updatedAt: discussion.updatedAt
        }
      });

    } catch (error) {
      console.error('Error in updateDiscussion:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update discussion',
        error: error.message
      });
    }
  }

  /**
   * Delete discussion
   * @route DELETE /api/discussions/:discussionId
   */
  async deleteDiscussion(req, res) {
    try {
      const { discussionId } = req.params;
      const userId = req.user._id;

      const discussion = await Discussion.findById(discussionId);

      if (!discussion || discussion.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Discussion not found'
        });
      }

      // Check permissions
      const course = await Course.findById(discussion.course);
      const isAuthor = discussion.author.toString() === userId.toString();
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!isAuthor && !isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete your own discussions'
        });
      }

      // Soft delete
      discussion.isDeleted = true;
      discussion.deletedAt = new Date();
      discussion.deletedBy = userId;
      await discussion.save();

      // Log delete action
      await this._logDiscussionAction(userId, discussion._id, 'discussion_deleted', {
        title: discussion.title,
        deletedBy: isAuthor ? 'author' : (isInstructor ? 'instructor' : 'admin')
      });

      res.json({
        success: true,
        message: 'Discussion deleted successfully'
      });

    } catch (error) {
      console.error('Error in deleteDiscussion:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete discussion',
        error: error.message
      });
    }
  }

  /**
   * Add reply to discussion
   * @route POST /api/discussions/:discussionId/replies
   */
  async addReply(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { discussionId } = req.params;
      const { content, isAnonymous = false } = req.body;
      const userId = req.user._id;

      const discussion = await Discussion.findById(discussionId);

      if (!discussion || discussion.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Discussion not found'
        });
      }

      // Verify user has access to course
      const enrollment = await Enrollment.findOne({
        course: discussion.course,
        student: userId,
        status: 'active'
      });

      const course = await Course.findById(discussion.course);
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!enrollment && !isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to reply to this discussion'
        });
      }

      // Create reply
      const reply = {
        _id: new mongoose.Types.ObjectId(),
        content,
        author: userId,
        isAnonymous,
        createdAt: new Date(),
        likes: [],
        isDeleted: false
      };

      // Add reply to discussion
      discussion.replies.push(reply);
      discussion.replyCount = discussion.replies.length;
      discussion.lastReply = {
        author: userId,
        createdAt: new Date()
      };
      discussion.updatedAt = new Date();
      await discussion.save();

      // Log reply action
      await this._logDiscussionAction(userId, discussion._id, 'discussion_reply_added', {
        replyId: reply._id,
        discussionTitle: discussion.title
      });

      res.status(201).json({
        success: true,
        message: 'Reply added successfully',
        data: {
          replyId: reply._id,
          discussionId: discussion._id,
          replyCount: discussion.replyCount
        }
      });

    } catch (error) {
      console.error('Error in addReply:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to add reply',
        error: error.message
      });
    }
  }

  /**
   * Like/Unlike discussion
   * @route POST /api/discussions/:discussionId/like
   */
  async toggleLike(req, res) {
    try {
      const { discussionId } = req.params;
      const userId = req.user._id;

      const discussion = await Discussion.findById(discussionId);

      if (!discussion || discussion.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Discussion not found'
        });
      }

      // Check if user already liked
      const hasLiked = discussion.likes && discussion.likes.includes(userId);

      if (hasLiked) {
        // Unlike
        discussion.likes = discussion.likes.filter(
          like => like.toString() !== userId.toString()
        );
      } else {
        // Like
        if (!discussion.likes) discussion.likes = [];
        discussion.likes.push(userId);
      }

      await discussion.save();

      // Log like action
      await this._logDiscussionAction(userId, discussion._id, hasLiked ? 'discussion_unliked' : 'discussion_liked', {
        discussionTitle: discussion.title
      });

      res.json({
        success: true,
        message: hasLiked ? 'Discussion unliked' : 'Discussion liked',
        data: {
          liked: !hasLiked,
          likeCount: discussion.likes.length
        }
      });

    } catch (error) {
      console.error('Error in toggleLike:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to toggle like',
        error: error.message
      });
    }
  }

  /**
   * Pin/Unpin discussion (Instructors only)
   * @route POST /api/discussions/:discussionId/pin
   */
  async togglePin(req, res) {
    try {
      const { discussionId } = req.params;
      const userId = req.user._id;

      const discussion = await Discussion.findById(discussionId);

      if (!discussion || discussion.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Discussion not found'
        });
      }

      // Check permissions
      const course = await Course.findById(discussion.course);
      const isInstructor = course && course.instructor.toString() === userId.toString();
      const isAdmin = req.user.roles && req.user.roles.includes('admin');

      if (!isInstructor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Only instructors and admins can pin discussions'
        });
      }

      // Toggle pin status
      discussion.isPinned = !discussion.isPinned;
      discussion.updatedAt = new Date();
      await discussion.save();

      // Log pin action
      await this._logDiscussionAction(userId, discussion._id, discussion.isPinned ? 'discussion_pinned' : 'discussion_unpinned', {
        discussionTitle: discussion.title
      });

      res.json({
        success: true,
        message: discussion.isPinned ? 'Discussion pinned' : 'Discussion unpinned',
        data: {
          isPinned: discussion.isPinned
        }
      });

    } catch (error) {
      console.error('Error in togglePin:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to toggle pin status',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Log discussion-related actions
   */
  async _logDiscussionAction(userId, discussionId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'Discussion',
        targetId: discussionId,
        details,
        ipAddress: '127.0.0.1',
        userAgent: 'Discussion API'
      });
    } catch (error) {
      console.error('Error logging discussion action:', error);
    }
  }
}

module.exports = new DiscussionForumController();