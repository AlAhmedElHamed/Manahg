const Message = require('../models/message.model');
const Conversation = require('../models/conversation.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Messaging Controller
 * Handles direct messaging between users within course context
 * Part of Phase 2: Communication Tools - Direct Messaging
 */
class MessagingController {

  /**
   * Get user's conversations
   * @route GET /api/messages/conversations
   */
  async getConversations(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        courseId = '',
        unreadOnly = false,
        search = ''
      } = req.query;

      const userId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter
      const filter = {
        participants: userId,
        isDeleted: false
      };

      if (courseId) filter.course = courseId;
      if (unreadOnly === 'true') {
        filter[`unreadCount.${userId}`] = { $gt: 0 };
      }

      // Get conversations with pagination
      const [conversations, totalCount] = await Promise.all([
        Conversation.find(filter)
          .populate('participants', 'name profilePicture role')
          .populate('course', 'title')
          .populate('lastMessage.sender', 'name')
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Conversation.countDocuments(filter)
      ]);

      // Filter by search if provided
      let filteredConversations = conversations;
      if (search) {
        filteredConversations = conversations.filter(conv => {
          const otherParticipant = conv.participants.find(
            p => p._id.toString() !== userId.toString()
          );
          return otherParticipant && 
                 otherParticipant.name.toLowerCase().includes(search.toLowerCase());
        });
      }

      // Add conversation details
      const conversationsWithDetails = filteredConversations.map(conversation => {
        const otherParticipant = conversation.participants.find(
          p => p._id.toString() !== userId.toString()
        );
        
        const unreadCount = conversation.unreadCount && conversation.unreadCount[userId] 
          ? conversation.unreadCount[userId] 
          : 0;

        return {
          ...conversation,
          otherParticipant,
          unreadCount,
          isOnline: false, // This would integrate with real-time presence
          lastSeen: null   // This would integrate with real-time presence
        };
      });

      res.json({
        success: true,
        data: {
          conversations: conversationsWithDetails,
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
      console.error('Error in getConversations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve conversations',
        error: error.message
      });
    }
  }

  /**
   * Get conversation by ID with messages
   * @route GET /api/messages/conversations/:conversationId
   */
  async getConversationById(req, res) {
    try {
      const { conversationId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const userId = req.user._id;
      const skip = (page - 1) * limit;

      const conversation = await Conversation.findById(conversationId)
        .populate('participants', 'name profilePicture role')
        .populate('course', 'title')
        .lean();

      if (!conversation || conversation.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      // Check if user is participant
      const isParticipant = conversation.participants.some(
        p => p._id.toString() === userId.toString()
      );

      if (!isParticipant) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this conversation'
        });
      }

      // Get messages with pagination (newest first, then reverse for display)
      const [messages, totalMessages] = await Promise.all([
        Message.find({ 
          conversation: conversationId,
          isDeleted: false 
        })
          .populate('sender', 'name profilePicture role')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Message.countDocuments({ 
          conversation: conversationId,
          isDeleted: false 
        })
      ]);

      // Reverse messages for chronological order
      const chronologicalMessages = messages.reverse();

      // Mark messages as read
      await this._markMessagesAsRead(conversationId, userId);

      // Get other participant info
      const otherParticipant = conversation.participants.find(
        p => p._id.toString() !== userId.toString()
      );

      res.json({
        success: true,
        data: {
          conversation: {
            ...conversation,
            otherParticipant,
            unreadCount: 0 // Reset after marking as read
          },
          messages: chronologicalMessages,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalMessages / limit),
            totalItems: totalMessages,
            hasNext: page * limit < totalMessages,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getConversationById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve conversation',
        error: error.message
      });
    }
  }

  /**
   * Start a new conversation
   * @route POST /api/messages/conversations
   */
  async startConversation(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { recipientId, courseId, initialMessage } = req.body;
      const senderId = req.user._id;

      // Check if trying to message self
      if (senderId.toString() === recipientId.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Cannot start conversation with yourself'
        });
      }

      // Verify recipient exists
      const recipient = await User.findById(recipientId);
      if (!recipient) {
        return res.status(404).json({
          success: false,
          message: 'Recipient not found'
        });
      }

      // Verify both users have access to the course
      if (courseId) {
        const [senderEnrollment, recipientEnrollment, course] = await Promise.all([
          Enrollment.findOne({ course: courseId, student: senderId, status: 'active' }),
          Enrollment.findOne({ course: courseId, student: recipientId, status: 'active' }),
          Course.findById(courseId)
        ]);

        const senderIsInstructor = course && course.instructor.toString() === senderId.toString();
        const recipientIsInstructor = course && course.instructor.toString() === recipientId.toString();
        const senderIsAdmin = req.user.roles && req.user.roles.includes('admin');
        const recipientIsAdmin = recipient.roles && recipient.roles.includes('admin');

        const senderHasAccess = senderEnrollment || senderIsInstructor || senderIsAdmin;
        const recipientHasAccess = recipientEnrollment || recipientIsInstructor || recipientIsAdmin;

        if (!senderHasAccess || !recipientHasAccess) {
          return res.status(403).json({
            success: false,
            message: 'Both users must have access to the course to start a conversation'
          });
        }
      }

      // Check if conversation already exists
      let conversation = await Conversation.findOne({
        participants: { $all: [senderId, recipientId] },
        course: courseId || null,
        isDeleted: false
      });

      if (conversation) {
        return res.status(200).json({
          success: true,
          message: 'Conversation already exists',
          data: {
            conversationId: conversation._id,
            isNew: false
          }
        });
      }

      // Create new conversation
      conversation = new Conversation({
        participants: [senderId, recipientId],
        course: courseId || null,
        createdAt: new Date(),
        updatedAt: new Date(),
        unreadCount: {
          [senderId]: 0,
          [recipientId]: 0
        }
      });

      await conversation.save();

      // Send initial message if provided
      if (initialMessage && initialMessage.trim()) {
        const message = new Message({
          conversation: conversation._id,
          sender: senderId,
          content: initialMessage.trim(),
          messageType: 'text',
          createdAt: new Date()
        });

        await message.save();

        // Update conversation
        conversation.lastMessage = {
          sender: senderId,
          content: initialMessage.trim(),
          createdAt: new Date()
        };
        conversation.unreadCount[recipientId] = 1;
        conversation.updatedAt = new Date();
        await conversation.save();
      }

      // Log conversation creation
      await this._logMessagingAction(senderId, conversation._id, 'conversation_started', {
        recipientId,
        courseId: courseId || null,
        hasInitialMessage: !!initialMessage
      });

      res.status(201).json({
        success: true,
        message: 'Conversation started successfully',
        data: {
          conversationId: conversation._id,
          isNew: true
        }
      });

    } catch (error) {
      console.error('Error in startConversation:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to start conversation',
        error: error.message
      });
    }
  }

  /**
   * Send a message
   * @route POST /api/messages/conversations/:conversationId/messages
   */
  async sendMessage(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { conversationId } = req.params;
      const { content, messageType = 'text' } = req.body;
      const senderId = req.user._id;

      const conversation = await Conversation.findById(conversationId);

      if (!conversation || conversation.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      // Check if user is participant
      const isParticipant = conversation.participants.includes(senderId);
      if (!isParticipant) {
        return res.status(403).json({
          success: false,
          message: 'You are not a participant in this conversation'
        });
      }

      // Create message
      const message = new Message({
        conversation: conversationId,
        sender: senderId,
        content: content.trim(),
        messageType,
        createdAt: new Date(),
        readBy: [{
          user: senderId,
          readAt: new Date()
        }]
      });

      await message.save();

      // Update conversation
      const otherParticipantId = conversation.participants.find(
        p => p.toString() !== senderId.toString()
      );

      conversation.lastMessage = {
        sender: senderId,
        content: content.trim(),
        createdAt: new Date()
      };
      
      // Increment unread count for other participant
      if (!conversation.unreadCount) conversation.unreadCount = {};
      conversation.unreadCount[otherParticipantId] = 
        (conversation.unreadCount[otherParticipantId] || 0) + 1;
      
      conversation.updatedAt = new Date();
      await conversation.save();

      // Log message sending
      await this._logMessagingAction(senderId, conversationId, 'message_sent', {
        messageId: message._id,
        messageType,
        recipientId: otherParticipantId
      });

      // Populate sender info for response
      await message.populate('sender', 'name profilePicture role');

      res.status(201).json({
        success: true,
        message: 'Message sent successfully',
        data: {
          message: message.toObject(),
          conversationId
        }
      });

    } catch (error) {
      console.error('Error in sendMessage:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send message',
        error: error.message
      });
    }
  }

  /**
   * Mark messages as read
   * @route POST /api/messages/conversations/:conversationId/read
   */
  async markAsRead(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user._id;

      const conversation = await Conversation.findById(conversationId);

      if (!conversation || conversation.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      // Check if user is participant
      const isParticipant = conversation.participants.includes(userId);
      if (!isParticipant) {
        return res.status(403).json({
          success: false,
          message: 'You are not a participant in this conversation'
        });
      }

      // Mark messages as read
      await this._markMessagesAsRead(conversationId, userId);

      res.json({
        success: true,
        message: 'Messages marked as read'
      });

    } catch (error) {
      console.error('Error in markAsRead:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to mark messages as read',
        error: error.message
      });
    }
  }

  /**
   * Delete conversation
   * @route DELETE /api/messages/conversations/:conversationId
   */
  async deleteConversation(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user._id;

      const conversation = await Conversation.findById(conversationId);

      if (!conversation || conversation.isDeleted) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      // Check if user is participant
      const isParticipant = conversation.participants.includes(userId);
      if (!isParticipant) {
        return res.status(403).json({
          success: false,
          message: 'You are not a participant in this conversation'
        });
      }

      // Soft delete conversation
      conversation.isDeleted = true;
      conversation.deletedAt = new Date();
      conversation.deletedBy = userId;
      await conversation.save();

      // Log deletion
      await this._logMessagingAction(userId, conversationId, 'conversation_deleted', {
        participantCount: conversation.participants.length
      });

      res.json({
        success: true,
        message: 'Conversation deleted successfully'
      });

    } catch (error) {
      console.error('Error in deleteConversation:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete conversation',
        error: error.message
      });
    }
  }

  /**
   * Search users for messaging
   * @route GET /api/messages/users/search
   */
  async searchUsers(req, res) {
    try {
      const { query, courseId, limit = 10 } = req.query;
      const userId = req.user._id;

      if (!query || query.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Search query must be at least 2 characters'
        });
      }

      let userFilter = {
        _id: { $ne: userId }, // Exclude self
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } }
        ]
      };

      // If courseId provided, filter by course participants
      if (courseId) {
        const [enrollments, course] = await Promise.all([
          Enrollment.find({ course: courseId, status: 'active' }).select('student'),
          Course.findById(courseId)
        ]);

        const courseUserIds = enrollments.map(e => e.student);
        if (course && course.instructor) {
          courseUserIds.push(course.instructor);
        }

        userFilter._id = { $in: courseUserIds, $ne: userId };
      }

      const users = await User.find(userFilter)
        .select('name email profilePicture role')
        .limit(parseInt(limit))
        .lean();

      res.json({
        success: true,
        data: {
          users
        }
      });

    } catch (error) {
      console.error('Error in searchUsers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search users',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Mark messages as read
   */
  async _markMessagesAsRead(conversationId, userId) {
    try {
      // Update unread messages
      await Message.updateMany(
        {
          conversation: conversationId,
          sender: { $ne: userId },
          'readBy.user': { $ne: userId }
        },
        {
          $push: {
            readBy: {
              user: userId,
              readAt: new Date()
            }
          }
        }
      );

      // Reset unread count in conversation
      await Conversation.findByIdAndUpdate(conversationId, {
        [`unreadCount.${userId}`]: 0
      });

    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }

  /**
   * Log messaging-related actions
   */
  async _logMessagingAction(userId, conversationId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'Conversation',
        targetId: conversationId,
        details,
        ipAddress: '127.0.0.1',
        userAgent: 'Messaging API'
      });
    } catch (error) {
      console.error('Error logging messaging action:', error);
    }
  }
}

module.exports = new MessagingController();