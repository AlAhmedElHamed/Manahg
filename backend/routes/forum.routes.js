const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forum.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/forum/categories
 * @desc    Get all forum categories
 * @access  Public
 */
router.get('/categories', forumController.getCategories);

/**
 * @route   POST /api/forum/categories
 * @desc    Create a new category
 * @access  Private (Admin only)
 */
router.post('/categories', authenticate, authorize(PERMISSIONS.MANAGE_FORUM), forumController.createCategory);

/**
 * @route   GET /api/forum/categories/:slug
 * @desc    Get topics in a category
 * @access  Public
 */
router.get('/categories/:slug', forumController.getTopics);

/**
 * @route   POST /api/forum/topics
 * @desc    Create a new topic
 * @access  Private
 */
router.post('/topics', authenticate, forumController.createTopic);

/**
 * @route   GET /api/forum/topics/:slug
 * @desc    Get a single topic with posts
 * @access  Public
 */
router.get('/topics/:slug', forumController.getTopic);

/**
 * @route   POST /api/forum/topics/:topicId/posts
 * @desc    Create a new post in a topic
 * @access  Private
 */
router.post('/topics/:topicId/posts', authenticate, forumController.createPost);

/**
 * @route   POST /api/forum/posts/:postId/like
 * @desc    Like a post
 * @access  Private
 */
router.post('/posts/:postId/like', authenticate, forumController.likePost);

/**
 * @route   POST /api/forum/topics/:topicId/subscribe
 * @desc    Subscribe to a topic
 * @access  Private
 */
router.post('/topics/:topicId/subscribe', authenticate, forumController.subscribeTopic);

/**
 * @route   DELETE /api/forum/topics/:topicId/subscribe
 * @desc    Unsubscribe from a topic
 * @access  Private
 */
router.delete('/topics/:topicId/subscribe', authenticate, forumController.unsubscribeTopic);

/**
 * @route   GET /api/forum/notifications
 * @desc    Get forum notifications
 * @access  Private
 */
router.get('/notifications', authenticate, forumController.getNotifications);

/**
 * @route   PUT /api/forum/notifications/read
 * @desc    Mark notifications as read
 * @access  Private
 */
router.put('/notifications/read', authenticate, forumController.markNotificationsAsRead);

module.exports = router;

