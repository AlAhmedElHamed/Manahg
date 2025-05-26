const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for forum categories
 */
const forumCategorySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  description: String,
  icon: String,
  color: String,
  order: {
    type: Number,
    default: 0
  },
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'ForumCategory',
    default: null
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  allowedRoles: [{
    type: String
  }],
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  // Stats
  topicCount: {
    type: Number,
    default: 0
  },
  postCount: {
    type: Number,
    default: 0
  },
  lastTopic: {
    type: Schema.Types.ObjectId,
    ref: 'ForumTopic'
  },
  lastPost: {
    type: Schema.Types.ObjectId,
    ref: 'ForumPost'
  },
  lastActivity: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
forumCategorySchema.index({ slug: 1 });
forumCategorySchema.index({ parent: 1 });
forumCategorySchema.index({ order: 1 });

const ForumCategory = mongoose.model('ForumCategory', forumCategorySchema);

/**
 * Schema for forum topics
 */
const forumTopicSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'ForumCategory',
    required: true
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  // Status
  isSticky: {
    type: Boolean,
    default: false
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  // Stats
  viewCount: {
    type: Number,
    default: 0
  },
  postCount: {
    type: Number,
    default: 0
  },
  likeCount: {
    type: Number,
    default: 0
  },
  lastPost: {
    type: Schema.Types.ObjectId,
    ref: 'ForumPost'
  },
  lastPostDate: {
    type: Date
  },
  lastPostUser: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  // Tags
  tags: [{
    type: String,
    trim: true
  }],
  // Subscribers
  subscribers: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    subscribedAt: {
      type: Date,
      default: Date.now
    },
    notificationType: {
      type: String,
      enum: ['all', 'mentions', 'none'],
      default: 'all'
    }
  }],
  // Moderation
  moderationStatus: {
    type: String,
    enum: ['approved', 'pending', 'rejected'],
    default: 'approved'
  },
  moderatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  moderationReason: String,
  moderationDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
forumTopicSchema.index({ slug: 1 });
forumTopicSchema.index({ category: 1 });
forumTopicSchema.index({ author: 1 });
forumTopicSchema.index({ tags: 1 });
forumTopicSchema.index({ createdAt: -1 });
forumTopicSchema.index({ lastPostDate: -1 });
forumTopicSchema.index({ isSticky: -1, lastPostDate: -1 });

const ForumTopic = mongoose.model('ForumTopic', forumTopicSchema);

/**
 * Schema for forum posts
 */
const forumPostSchema = new Schema({
  topic: {
    type: Schema.Types.ObjectId,
    ref: 'ForumTopic',
    required: true
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  // Attachments
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'video', 'document', 'other'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    fileName: String,
    fileSize: Number,
    mimeType: String
  }],
  // Likes
  likes: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Reply to
  parentPost: {
    type: Schema.Types.ObjectId,
    ref: 'ForumPost',
    default: null
  },
  // Mentions
  mentions: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    notified: {
      type: Boolean,
      default: false
    }
  }],
  // Moderation
  isEdited: {
    type: Boolean,
    default: false
  },
  editedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  editedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  deletedAt: Date,
  moderationStatus: {
    type: String,
    enum: ['approved', 'pending', 'rejected'],
    default: 'approved'
  },
  moderatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  moderationReason: String,
  moderationDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
forumPostSchema.index({ topic: 1, createdAt: 1 });
forumPostSchema.index({ author: 1 });
forumPostSchema.index({ parentPost: 1 });
forumPostSchema.index({ 'mentions.user': 1 });

const ForumPost = mongoose.model('ForumPost', forumPostSchema);

/**
 * Schema for forum notifications
 */
const forumNotificationSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['new_post', 'mention', 'reply', 'like', 'moderation'],
    required: true
  },
  topic: {
    type: Schema.Types.ObjectId,
    ref: 'ForumTopic'
  },
  post: {
    type: Schema.Types.ObjectId,
    ref: 'ForumPost'
  },
  actor: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  message: String,
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
forumNotificationSchema.index({ user: 1, isRead: 1 });
forumNotificationSchema.index({ user: 1, createdAt: -1 });

const ForumNotification = mongoose.model('ForumNotification', forumNotificationSchema);

/**
 * Schema for forum subscriptions
 */
const forumSubscriptionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'ForumCategory'
  },
  topic: {
    type: Schema.Types.ObjectId,
    ref: 'ForumTopic'
  },
  notificationType: {
    type: String,
    enum: ['all', 'mentions', 'none'],
    default: 'all'
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  lastNotifiedAt: Date
});

// Create indexes
forumSubscriptionSchema.index({ user: 1, category: 1 });
forumSubscriptionSchema.index({ user: 1, topic: 1 });

const ForumSubscription = mongoose.model('ForumSubscription', forumSubscriptionSchema);

module.exports = {
  ForumCategory,
  ForumTopic,
  ForumPost,
  ForumNotification,
  ForumSubscription
};
