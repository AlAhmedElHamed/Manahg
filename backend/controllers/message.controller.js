const { Conversation, Message, MessageNotification } = require('../models/message.model');
const mongoose = require('mongoose');
const { User } = require('../models/user.model');
 


/**
 * Controller for messaging system
 */
const messageController = {
  /**
   * Get conversations for a user
   */
  async getConversations(req, res) {
    try {
      const userId = req.user.id;
      const { 
        archived = false, 
        search,
        page = 1, 
        limit = 20 
      } = req.query;
      
      // Build query
      const query = { 
        'participants.user': userId,
        'participants.isArchived': archived === 'true'
      };
      
      // Apply search filter if provided
      if (search) {
        // Find users matching search term
        const users = await User.find({
          $or: [
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }).select('_id');
        
        const userIds = users.map(user => user._id);
        
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { 'participants.user': { $in: userIds } }
        ];
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await Conversation.countDocuments(query);
      
      // Get conversations
      const conversations = await Conversation.find(query)
        .populate('participants.user', 'firstName lastName email profileImage')
        .populate('lastMessage')
        .populate('createdBy', 'firstName lastName')
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      // Get unread counts for each conversation
      const conversationsWithUnreadCounts = await Promise.all(
        conversations.map(async (conversation) => {
          const participantData = conversation.participants.find(
            p => p.user._id.toString() === userId
          );
          
          const lastReadAt = participantData ? participantData.lastReadAt : null;
          
          // Count unread messages
          const unreadCount = await Message.countDocuments({
            conversation: conversation._id,
            sender: { $ne: userId },
            createdAt: { $gt: lastReadAt || new Date(0) },
            isDeleted: false
          });
          
          return {
            ...conversation.toObject(),
            unreadCount
          };
        })
      );
      
      res.status(200).json({
        conversations: conversationsWithUnreadCounts,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Error fetching conversations', error: error.message });
    }
  },

  /**
   * Create a new conversation
   */
  async createConversation(req, res) {
    try {
      const userId = req.user.id;
      const { participants, title, type = 'direct', initialMessage } = req.body;
      
      // Validate participants
      if (!participants || !Array.isArray(participants) || participants.length === 0) {
        return res.status(400).json({ message: 'At least one participant is required' });
      }
      
      //const allParticipants = mockData.message_controller_allParticipants; const allParticipants = [...new Set([...participants, userId])];
      
      // For direct messages, only allow two participants
      if (type === 'direct' && allParticipants.length !== 2) {
        return res.status(400).json({ message: 'Direct conversations must have exactly two participants' });
      }
      
      // Check if direct conversation already exists
      if (type === 'direct') {
        const existingConversation = await Conversation.findOne({
          type: 'direct',
          'participants.user': { $all: allParticipants },
          isActive: true
        }).populate('participants.user', 'firstName lastName email profileImage');
        
        if (existingConversation) {
          // If conversation exists but initial message is provided, add it
          if (initialMessage) {
            const message = new Message({
              conversation: existingConversation._id,
              sender: userId,
              content: initialMessage,
              createdAt: new Date()
            });
            
            await message.save();
            
            // Update conversation's last message
            existingConversation.lastMessage = message._id;
            existingConversation.lastMessageAt = message.createdAt;
            await existingConversation.save();
            
            // Create notifications for other participants
            const otherParticipants = existingConversation.participants
              .filter(p => p.user._id.toString() !== userId)
              .map(p => p.user._id);
            
            await createMessageNotifications(otherParticipants, message._id, existingConversation._id);
          }
          
          return res.status(200).json({
            message: 'Conversation already exists',
            conversation: existingConversation
          });
        }
      }
      
      // Create participant objects
      const participantObjects = allParticipants.map(participantId => ({
        user: participantId,
        joinedAt: new Date()
      }));
      
      // Create new conversation
      const conversation = new Conversation({
        type,
        title: type === 'group' ? (title || 'New Group') : null,
        participants: participantObjects,
        createdBy: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await conversation.save();
      
      // If initial message is provided, create it
      if (initialMessage) {
        const message = new Message({
          conversation: conversation._id,
          sender: userId,
          content: initialMessage,
          createdAt: new Date()
        });
        
        await message.save();
        
        // Update conversation's last message
        conversation.lastMessage = message._id;
        conversation.lastMessageAt = message.createdAt;
        await conversation.save();
        
        // Create notifications for other participants
        const otherParticipants = allParticipants.filter(p => p !== userId);
        await createMessageNotifications(otherParticipants, message._id, conversation._id);
      }
      
      // Populate participant data
      const populatedConversation = await Conversation.findById(conversation._id)
        .populate('participants.user', 'firstName lastName email profileImage')
        .populate('lastMessage')
        .populate('createdBy', 'firstName lastName');
      
      res.status(201).json({
        message: 'Conversation created successfully',
        conversation: populatedConversation
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
      res.status(500).json({ message: 'Error creating conversation', error: error.message });
    }
  },

  /**
   * Get messages for a conversation
   */
  async getMessages(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid conversation ID' });
      }
      
      // Check if user is a participant
      const conversation = await Conversation.findOne({
        _id: id,
        'participants.user': userId
      });
      
      if (!conversation) {
        return res.status(403).json({ message: 'Not authorized to view this conversation' });
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await Message.countDocuments({
        conversation: id,
        isDeleted: false
      });
      
      // Get messages
      const messages = await Message.find({
        conversation: id,
        isDeleted: false
      })
        .populate('sender', 'firstName lastName email profileImage')
        .populate('replyTo')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      // Update last read timestamp for user
      await Conversation.updateOne(
        { _id: id, 'participants.user': userId },
        { $set: { 'participants.$.lastReadAt': new Date() } }
      );
      
      // Mark notifications as read
      await MessageNotification.updateMany(
        { user: userId, conversation: id, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      
      res.status(200).json({
        messages: messages.reverse(), // Return in chronological order
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
  },

  /**
   * Send a message
   */
  async sendMessage(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { content, attachments, replyTo } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid conversation ID' });
      }
      
      // Validate content or attachments
      if ((!content || content.trim() === '') && (!attachments || attachments.length === 0)) {
        return res.status(400).json({ message: 'Message content or attachments are required' });
      }
      
      // Check if user is a participant
      const conversation = await Conversation.findOne({
        _id: id,
        'participants.user': userId,
        isActive: true
      });
      
      if (!conversation) {
        return res.status(403).json({ message: 'Not authorized to send messages to this conversation' });
      }
      
      // Check if user is blocked by any participant
      const isBlocked = conversation.participants.some(
        p => p.user.toString() !== userId && p.isBlocked
      );
      
      if (isBlocked) {
        return res.status(403).json({ message: 'Cannot send message to this conversation' });
      }
      
      // Validate reply if provided
      if (replyTo) {
        if (!mongoose.Types.ObjectId.isValid(replyTo)) {
          return res.status(400).json({ message: 'Invalid reply message ID' });
        }
        
        const replyMessage = await Message.findOne({
          _id: replyTo,
          conversation: id
        });
        
        if (!replyMessage) {
          return res.status(400).json({ message: 'Reply message not found in this conversation' });
        }
      }
      
      // Create new message
      const message = new Message({
        conversation: id,
        sender: userId,
        content: content || '',
        attachments: attachments || [],
        replyTo: replyTo || null,
        createdAt: new Date()
      });
      
      await message.save();
      
      // Update conversation's last message
      conversation.lastMessage = message._id;
      conversation.lastMessageAt = message.createdAt;
      await conversation.save();
      
      // Create notifications for other participants
      const otherParticipants = conversation.participants
        .filter(p => p.user.toString() !== userId)
        .map(p => p.user);
      
      await createMessageNotifications(
        otherParticipants, 
        message._id, 
        id, 
        replyTo ? 'reply' : 'new_message'
      );
      
      // Populate message data
      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'firstName lastName email profileImage')
        .populate('replyTo');
      
      res.status(201).json({
        message: 'Message sent successfully',
        data: populatedMessage
      });
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({ message: 'Error sending message', error: error.message });
    }
  },

  /**
   * Delete a message
   */
  async deleteMessage(req, res) {
    try {
      const { id, messageId } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(messageId)) {
        return res.status(400).json({ message: 'Invalid ID format' });
      }
      
      // Check if user is a participant
      const conversation = await Conversation.findOne({
        _id: id,
        'participants.user': userId
      });
      
      if (!conversation) {
        return res.status(403).json({ message: 'Not authorized to access this conversation' });
      }
      
      // Find the message
      const message = await Message.findOne({
        _id: messageId,
        conversation: id
      });
      
      if (!message) {
        return res.status(404).json({ message: 'Message not found' });
      }
      
      // Check if user is the sender
      if (message.sender.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to delete this message' });
      }
      
      // Soft delete the message
      message.isDeleted = true;
      message.deletedAt = new Date();
      message.content = 'This message has been deleted';
      message.attachments = [];
      
      await message.save();
      
      // If this was the last message in the conversation, update the last message
      if (conversation.lastMessage && conversation.lastMessage.toString() === messageId) {
        // Find the new last message
        const newLastMessage = await Message.findOne({
          conversation: id,
          isDeleted: false
        }).sort({ createdAt: -1 });
        
        if (newLastMessage) {
          conversation.lastMessage = newLastMessage._id;
          conversation.lastMessageAt = newLastMessage.createdAt;
        } else {
          conversation.lastMessage = null;
          conversation.lastMessageAt = null;
        }
        
        await conversation.save();
      }
      
      res.status(200).json({ message: 'Message deleted successfully' });
    } catch (error) {
      console.error('Error deleting message:', error);
      res.status(500).json({ message: 'Error deleting message', error: error.message });
    }
  },

  /**
   * Archive a conversation
   */
  async archiveConversation(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid conversation ID' });
      }
      
      // Update participant's archive status
      const result = await Conversation.updateOne(
        { _id: id, 'participants.user': userId },
        { $set: { 'participants.$.isArchived': true } }
      );
      
      if (result.matchedCount === 0) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
      
      res.status(200).json({ message: 'Conversation archived successfully' });
    } catch (error) {
      console.error('Error archiving conversation:', error);
      res.status(500).json({ message: 'Error archiving conversation', error: error.message });
    }
  },

  /**
   * Unarchive a conversation
   */
  async unarchiveConversation(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid conversation ID' });
      }
      
      // Update participant's archive status
      const result = await Conversation.updateOne(
        { _id: id, 'participants.user': userId },
        { $set: { 'participants.$.isArchived': false } }
      );
      
      if (result.matchedCount === 0) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
      
      res.status(200).json({ message: 'Conversation unarchived successfully' });
    } catch (error) {
      console.error('Error unarchiving conversation:', error);
      res.status(500).json({ message: 'Error unarchiving conversation', error: error.message });
    }
  },

  /**
   * Get message notifications
   */
  async getNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, unreadOnly = false } = req.query;
      
      // Build query
      const query = { user: userId };
      
      if (unreadOnly === 'true') {
        query.isRead = false;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await MessageNotification.countDocuments(query);
      const unreadCount = await MessageNotification.countDocuments({
        user: userId,
        isRead: false
      });
      
      // Get notifications
      const notifications = await MessageNotification.find(query)
        .populate({
          path: 'message',
          populate: { path: 'sender', select: 'firstName lastName profileImage' }
        })
        .populate({
          path: 'conversation',
          select: 'type title participants',
          populate: { path: 'participants.user', select: 'firstName lastName profileImage' }
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        notifications,
        unreadCount,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching notifications:', error);
      res.status(500).json({ message: 'Error fetching notifications', error: error.message });
    }
  },

  /**
   * Mark notifications as read
   */
  async markNotificationsAsRead(req, res) {
    try {
      const userId = req.user.id;
      const { notificationIds } = req.body;
      
      if (!notificationIds || !Array.isArray(notificationIds)) {
        // Mark all as read if no specific IDs provided
        await MessageNotification.updateMany(
          { user: userId, isRead: false },
          { isRead: true, readAt: new Date() }
        );
      } else {
        // Mark specific notifications as read
        await MessageNotification.updateMany(
          { _id: { $in: notificationIds }, user: userId },
          { isRead: true, readAt: new Date() }
        );
      }
      
      res.status(200).json({ message: 'Notifications marked as read' });
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      res.status(500).json({ message: 'Error marking notifications as read', error: error.message });
    }
  }
};

/**
 * Helper function to create message notifications
 */
async function createMessageNotifications(userIds, messageId, conversationId, type = 'new_message') {
  try {
    const notifications = userIds.map(userId => ({
      user: userId,
      message: messageId,
      conversation: conversationId,
      type,
      createdAt: new Date()
    }));
    
    if (notifications.length > 0) {
      await MessageNotification.insertMany(notifications);
    }
  } catch (error) {
    console.error('Error creating message notifications:', error);
  }
}

module.exports = messageController;
