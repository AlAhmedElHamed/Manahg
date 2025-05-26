const { 
  ForumCategory, 
  ForumTopic, 
  ForumPost, 
  ForumNotification, 
  ForumSubscription 
} = require('../models/forum.model');
const mongoose = require('mongoose');
const slugify = require('slugify');

/**
 * Controller for forum management
 */
const forumController = {
  /**
   * Get all categories
   */
  async getCategories(req, res) {
    try {
      const { includeStats = true } = req.query;
      
      // Get categories
      let categories = await ForumCategory.find()
        .sort({ order: 1 })
        .populate('parent', 'name slug');
      
      if (includeStats === 'true') {
        // Populate last activity info
        categories = await ForumCategory.populate(categories, [
          { path: 'lastTopic', select: 'title slug' },
          { path: 'lastPost', select: 'content createdAt', 
            populate: { path: 'author', select: 'firstName lastName profileImage' } 
          }
        ]);
      }
      
      // Organize into hierarchy if needed
      const rootCategories = categories.filter(c => !c.parent);
      const childCategories = categories.filter(c => c.parent);
      
      // Add children to their parents
      rootCategories.forEach(category => {
        category._doc.children = childCategories.filter(
          child => child.parent && child.parent._id.toString() === category._id.toString()
        );
      });
      
      res.status(200).json(rootCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ message: 'Error fetching categories', error: error.message });
    }
  },

  /**
   * Create a new category
   */
  async createCategory(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, icon, color, order, parent, isPrivate, allowedRoles } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
      }
      
      // Generate slug
      const slug = slugify(name, { lower: true, strict: true });
      
      // Check if slug already exists
      const existingCategory = await ForumCategory.findOne({ slug });
      
      if (existingCategory) {
        return res.status(400).json({ message: 'A category with this name already exists' });
      }
      
      // Create new category
      const category = new ForumCategory({
        name,
        slug,
        description,
        icon,
        color,
        order: order || 0,
        parent: parent || null,
        isPrivate: isPrivate || false,
        allowedRoles: allowedRoles || [],
        createdBy: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await category.save();
      
      res.status(201).json(category);
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ message: 'Error creating category', error: error.message });
    }
  },

  /**
   * Get topics in a category
   */
  async getTopics(req, res) {
    try {
      const { slug } = req.params;
      const { page = 1, limit = 20, sort = 'latest' } = req.query;
      
      // Find category by slug
      const category = await ForumCategory.findOne({ slug });
      
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      
      // Build query
      const query = { category: category._id };
      
      // Determine sort options
      let sortOptions = {};
      if (sort === 'latest') {
        sortOptions = { isSticky: -1, lastPostDate: -1 };
      } else if (sort === 'popular') {
        sortOptions = { isSticky: -1, viewCount: -1 };
      } else if (sort === 'newest') {
        sortOptions = { isSticky: -1, createdAt: -1 };
      } else if (sort === 'most_replied') {
        sortOptions = { isSticky: -1, postCount: -1 };
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await ForumTopic.countDocuments(query);
      
      // Get topics
      const topics = await ForumTopic.find(query)
        .populate('author', 'firstName lastName profileImage')
        .populate('lastPostUser', 'firstName lastName profileImage')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        category,
        topics,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching topics:', error);
      res.status(500).json({ message: 'Error fetching topics', error: error.message });
    }
  },

  /**
   * Create a new topic
   */
  async createTopic(req, res) {
    try {
      const userId = req.user.id;
      const { categoryId, title, content, tags } = req.body;
      
      // Validate required fields
      if (!categoryId || !title || !content) {
        return res.status(400).json({ message: 'Category, title and content are required' });
      }
      
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      
      // Find category
      const category = await ForumCategory.findById(categoryId);
      
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      
      // Check if category is private and user has access
      if (category.isPrivate) {
        // Implement permission check here
      }
      
      // Generate slug
      let slug = slugify(title, { lower: true, strict: true });
      
      // Check if slug exists and make it unique if needed
      const slugExists = await ForumTopic.findOne({ slug });
      if (slugExists) {
        slug = `${slug}-${Date.now().toString(36)}`;
      }
      
      // Create new topic
      const topic = new ForumTopic({
        title,
        slug,
        category: categoryId,
        author: userId,
        content,
        tags: tags || [],
        subscribers: [{
          user: userId,
          subscribedAt: new Date(),
          notificationType: 'all'
        }],
        createdAt: new Date(),
        updatedAt: new Date(),
        lastPostDate: new Date(),
        lastPostUser: userId
      });
      
      await topic.save();
      
      // Update category stats
      category.topicCount += 1;
      category.postCount += 1;
      category.lastTopic = topic._id;
      category.lastActivity = new Date();
      await category.save();
      
      // Add subscription for author
      const subscription = new ForumSubscription({
        user: userId,
        topic: topic._id,
        notificationType: 'all',
        subscribedAt: new Date()
      });
      
      await subscription.save();
      
      // Populate author data
      const populatedTopic = await ForumTopic.findById(topic._id)
        .populate('author', 'firstName lastName profileImage')
        .populate('category', 'name slug');
      
      res.status(201).json(populatedTopic);
    } catch (error) {
      console.error('Error creating topic:', error);
      res.status(500).json({ message: 'Error creating topic', error: error.message });
    }
  },

  /**
   * Get a single topic with posts
   */
  async getTopic(req, res) {
    try {
      const { slug } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user ? req.user.id : null;
      
      // Find topic by slug
      const topic = await ForumTopic.findOne({ slug })
        .populate('author', 'firstName lastName profileImage')
        .populate('category', 'name slug')
        .populate('lastPostUser', 'firstName lastName profileImage');
      
      if (!topic) {
        return res.status(404).json({ message: 'Topic not found' });
      }
      
      // Check if topic is in a private category and user has access
      if (topic.category.isPrivate) {
        // Implement permission check here
      }
      
      // Increment view count if user is logged in
      if (userId) {
        topic.viewCount += 1;
        await topic.save();
      }
      
      // Calculate pagination for posts
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count of posts
      const total = await ForumPost.countDocuments({
        topic: topic._id,
        isDeleted: false
      });
      
      // Get posts
      const posts = await ForumPost.find({
        topic: topic._id,
        isDeleted: false
      })
        .populate('author', 'firstName lastName profileImage')
        .populate('parentPost', 'author content')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      // Check if user is subscribed
      let isSubscribed = false;
      let subscriptionType = null;
      
      if (userId) {
        const subscription = await ForumSubscription.findOne({
          user: userId,
          topic: topic._id
        });
        
        if (subscription) {
          isSubscribed = true;
          subscriptionType = subscription.notificationType;
        }
      }
      
      res.status(200).json({
        topic,
        posts,
        isSubscribed,
        subscriptionType,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching topic:', error);
      res.status(500).json({ message: 'Error fetching topic', error: error.message });
    }
  },

  /**
   * Create a new post in a topic
   */
  async createPost(req, res) {
    try {
      const userId = req.user.id;
      const { topicId } = req.params;
      const { content, parentPostId, attachments } = req.body;
      
      // Validate required fields
      if (!content) {
        return res.status(400).json({ message: 'Content is required' });
      }
      
      if (!mongoose.Types.ObjectId.isValid(topicId)) {
        return res.status(400).json({ message: 'Invalid topic ID' });
      }
      
      // Find topic
      const topic = await ForumTopic.findById(topicId);
      
      if (!topic) {
        return res.status(404).json({ message: 'Topic not found' });
      }
      
      // Check if topic is locked
      if (topic.isLocked) {
        return res.status(403).json({ message: 'This topic is locked and cannot receive new posts' });
      }
      
      // Validate parent post if provided
      if (parentPostId) {
        if (!mongoose.Types.ObjectId.isValid(parentPostId)) {
          return res.status(400).json({ message: 'Invalid parent post ID' });
        }
        
        const parentPost = await ForumPost.findOne({
          _id: parentPostId,
          topic: topicId
        });
        
        if (!parentPost) {
          return res.status(404).json({ message: 'Parent post not found in this topic' });
        }
      }
      
      // Extract mentions from content
      const mentions = extractMentions(content);
      
      // Create new post
      const post = new ForumPost({
        topic: topicId,
        author: userId,
        content,
        parentPost: parentPostId || null,
        attachments: attachments || [],
        mentions: mentions.map(userId => ({ user: userId })),
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await post.save();
      
      // Update topic stats
      topic.postCount += 1;
      topic.lastPost = post._id;
      topic.lastPostDate = post.createdAt;
      topic.lastPostUser = userId;
      await topic.save();
      
      // Update category stats
      const category = await ForumCategory.findById(topic.category);
      if (category) {
        category.postCount += 1;
        category.lastPost = post._id;
        category.lastActivity = post.createdAt;
        await category.save();
      }
      
      // Create notifications for subscribers
      await createPostNotifications(topic, post, userId, parentPostId);
      
      // Populate author data
      const populatedPost = await ForumPost.findById(post._id)
        .populate('author', 'firstName lastName profileImage')
        .populate('parentPost', 'author content');
      
      res.status(201).json(populatedPost);
    } catch (error) {
      console.error('Error creating post:', error);
      res.status(500).json({ message: 'Error creating post', error: error.message });
    }
  },

  /**
   * Like a post
   */
  async likePost(req, res) {
    try {
      const userId = req.user.id;
      const { postId } = req.params;
      
      if (!mongoose.Types.ObjectId.isValid(postId)) {
        return res.status(400).json({ message: 'Invalid post ID' });
      }
      
      // Find post
      const post = await ForumPost.findById(postId);
      
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      
      // Check if user already liked the post
      const alreadyLiked = post.likes.some(like => like.user.toString() === userId);
      
      if (alreadyLiked) {
        // Unlike the post
        post.likes = post.likes.filter(like => like.user.toString() !== userId);
        
        // Update topic stats
        const topic = await ForumTopic.findById(post.topic);
        if (topic) {
          topic.likeCount = Math.max(0, topic.likeCount - 1);
          await topic.save();
        }
      } else {
        // Like the post
        post.likes.push({
          user: userId,
          likedAt: new Date()
        });
        
        // Update topic stats
        const topic = await ForumTopic.findById(post.topic);
        if (topic) {
          topic.likeCount += 1;
          await topic.save();
        }
        
        // Create notification for post author if not the same as liker
        if (post.author.toString() !== userId) {
          const notification = new ForumNotification({
            user: post.author,
            type: 'like',
            topic: post.topic,
            post: post._id,
            actor: userId,
            message: 'liked your post',
            createdAt: new Date()
          });
          
          await notification.save();
        }
      }
      
      await post.save();
      
      res.status(200).json({
        message: alreadyLiked ? 'Post unliked' : 'Post liked',
        likes: post.likes.length
      });
    } catch (error) {
      console.error('Error liking post:', error);
      res.status(500).json({ message: 'Error liking post', error: error.message });
    }
  },

  /**
   * Subscribe to a topic
   */
  async subscribeTopic(req, res) {
    try {
      const userId = req.user.id;
      const { topicId } = req.params;
      const { notificationType = 'all' } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(topicId)) {
        return res.status(400).json({ message: 'Invalid topic ID' });
      }
      
      // Find topic
      const topic = await ForumTopic.findById(topicId);
      
      if (!topic) {
        return res.status(404).json({ message: 'Topic not found' });
      }
      
      // Check if user is already subscribed
      let subscription = await ForumSubscription.findOne({
        user: userId,
        topic: topicId
      });
      
      if (subscription) {
        // Update subscription
        subscription.notificationType = notificationType;
        subscription.updatedAt = new Date();
      } else {
        // Create new subscription
        subscription = new ForumSubscription({
          user: userId,
          topic: topicId,
          notificationType,
          subscribedAt: new Date()
        });
      }
      
      await subscription.save();
      
      // Update topic subscribers
      const isSubscribed = topic.subscribers.some(sub => sub.user.toString() === userId);
      
      if (!isSubscribed) {
        topic.subscribers.push({
          user: userId,
          subscribedAt: new Date(),
          notificationType
        });
        
        await topic.save();
      }
      
      res.status(200).json({
        message: 'Successfully subscribed to topic',
        subscription
      });
    } catch (error) {
      console.error('Error subscribing to topic:', error);
      res.status(500).json({ message: 'Error subscribing to topic', error: error.message });
    }
  },

  /**
   * Unsubscribe from a topic
   */
  async unsubscribeTopic(req, res) {
    try {
      const userId = req.user.id;
      const { topicId } = req.params;
      
      if (!mongoose.Types.ObjectId.isValid(topicId)) {
        return res.status(400).json({ message: 'Invalid topic ID' });
      }
      
      // Delete subscription
      await ForumSubscription.findOneAndDelete({
        user: userId,
        topic: topicId
      });
      
      // Remove from topic subscribers
      await ForumTopic.updateOne(
        { _id: topicId },
        { $pull: { subscribers: { user: userId } } }
      );
      
      res.status(200).json({
        message: 'Successfully unsubscribed from topic'
      });
    } catch (error) {
      console.error('Error unsubscribing from topic:', error);
      res.status(500).json({ message: 'Error unsubscribing from topic', error: error.message });
    }
  },

  /**
   * Get forum notifications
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
      const total = await ForumNotification.countDocuments(query);
      const unreadCount = await ForumNotification.countDocuments({
        user: userId,
        isRead: false
      });
      
      // Get notifications
      const notifications = await ForumNotification.find(query)
        .populate('actor', 'firstName lastName profileImage')
        .populate('topic', 'title slug')
        .populate('post', 'content')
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
        await ForumNotification.updateMany(
          { user: userId, isRead: false },
          { isRead: true, readAt: new Date() }
        );
      } else {
        // Mark specific notifications as read
        await ForumNotification.updateMany(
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
 * Helper function to extract mentions from content
 */
function extractMentions(content) {
  const mentionRegex = /@(\w+)/g;
  const mentions = [];
  let match;
  
  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }
  
  return mentions;
}

/**
 * Helper function to create notifications for a new post
 */
async function createPostNotifications(topic, post, authorId, parentPostId) {
  try {
    // Get topic subscribers
    const subscriptions = await ForumSubscription.find({
      topic: topic._id,
      user: { $ne: authorId }, // Don't notify the author
      notificationType: { $in: ['all', 'mentions'] }
    });
    
    const subscriberIds = subscriptions.map(sub => sub.user);
    
    // Create notifications for subscribers
    const notifications = subscriberIds.map(userId => ({
      user: userId,
      type: 'new_post',
      topic: topic._id,
      post: post._id,
      actor: authorId,
      message: 'posted in a topic you are subscribed to',
      createdAt: new Date()
    }));
    
    // If this is a reply, notify the parent post author
    if (parentPostId) {
      const parentPost = await ForumPost.findById(parentPostId);
      
      if (parentPost && parentPost.author.toString() !== authorId) {
        notifications.push({
          user: parentPost.author,
          type: 'reply',
          topic: topic._id,
          post: post._id,
          actor: authorId,
          message: 'replied to your post',
          createdAt: new Date()
        });
      }
    }
    
    // Create notifications for mentioned users
    if (post.mentions && post.mentions.length > 0) {
      for (const mention of post.mentions) {
        if (mention.user.toString() !== authorId) {
          notifications.push({
            user: mention.user,
            type: 'mention',
            topic: topic._id,
            post: post._id,
            actor: authorId,
            message: 'mentioned you in a post',
            createdAt: new Date()
          });
          
          // Mark mention as notified
          mention.notified = true;
        }
      }
      
      await post.save();
    }
    
    if (notifications.length > 0) {
      await ForumNotification.insertMany(notifications);
    }
  } catch (error) {
    console.error('Error creating post notifications:', error);
  }
}

module.exports = forumController;
