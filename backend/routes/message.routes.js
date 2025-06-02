const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/messages/conversations
 * @desc    Get all conversations for a user
 * @access  Private
 */
router.get('/conversations', authenticate, messageController.getConversations);

/**
 * @route   POST /api/messages/conversations
 * @desc    Create a new conversation
 * @access  Private
 */
router.post('/conversations', authenticate, messageController.createConversation);

/**
 * @route   GET /api/messages/conversations/:id
 * @desc    Get messages for a conversation
 * @access  Private
 */
router.get('/conversations/:id', authenticate, messageController.getMessages);

/**
 * @route   POST /api/messages/conversations/:id
 * @desc    Send a message to a conversation
 * @access  Private
 */
router.post('/conversations/:id', authenticate, messageController.sendMessage);

/**
 * @route   DELETE /api/messages/conversations/:id/messages/:messageId
 * @desc    Delete a message
 * @access  Private
 */
router.delete('/conversations/:id/messages/:messageId', authenticate, messageController.deleteMessage);

/**
 * @route   PUT /api/messages/conversations/:id/archive
 * @desc    Archive a conversation
 * @access  Private
 */
router.put('/conversations/:id/archive', authenticate, messageController.archiveConversation);

/**
 * @route   PUT /api/messages/conversations/:id/unarchive
 * @desc    Unarchive a conversation
 * @access  Private
 */
router.put('/conversations/:id/unarchive', authenticate, messageController.unarchiveConversation);

/**
 * @route   GET /api/messages/notifications
 * @desc    Get message notifications
 * @access  Private
 */
router.get('/notifications', authenticate, messageController.getNotifications);

/**
 * @route   PUT /api/messages/notifications/read
 * @desc    Mark notifications as read
 * @access  Private
 */
router.put('/notifications/read', authenticate, messageController.markNotificationsAsRead);

module.exports = router;

