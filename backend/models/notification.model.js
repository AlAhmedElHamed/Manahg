/**
 * Notification Model
 * Stores user notifications for the platform
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Notification Schema
 * Represents a notification sent to a user
 */
const NotificationSchema = new Schema({
  // The user who will receive this notification
  recipient: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Notification title
  title: {
    type: String,
    required: true,
    trim: true
  },
  
  // Notification message
  message: {
    type: String,
    required: true,
    trim: true
  },
  
  // Additional data associated with the notification
  data: {
    type: Schema.Types.Mixed,
    default: {}
  },
  
  // Type of notification (e.g., 'course', 'announcement', 'reminder')
  type: {
    type: String,
    enum: ['course', 'announcement', 'reminder', 'system', 'message', 'other'],
    default: 'system'
  },
  
  // Priority level
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  
  // Whether the notification has been read
  read: {
    type: Boolean,
    default: false,
    index: true
  },
  
  // When the notification was read
  readAt: {
    type: Date,
    default: null
  },
  
  // Action URL (if applicable)
  actionUrl: {
    type: String,
    default: null
  },
  
  // Action text (if applicable)
  actionText: {
    type: String,
    default: null
  },
  
  // Icon to display (if applicable)
  icon: {
    type: String,
    default: null
  },
  
  // Image to display (if applicable)
  image: {
    type: String,
    default: null
  },
  
  // Creation timestamp
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // Expiration timestamp (if applicable)
  expiresAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Add TTL index to automatically delete expired notifications
NotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Create a compound index for efficient querying
NotificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

/**
 * Add methods to the schema
 */
NotificationSchema.methods = {
  /**
   * Mark notification as read
   */
  markAsRead: function() {
    this.read = true;
    this.readAt = new Date();
    return this.save();
  },
  
  /**
   * Convert to mobile-friendly format
   */
  toMobileFormat: function() {
    return {
      id: this._id,
      title: this.title,
      message: this.message,
      type: this.type,
      priority: this.priority,
      read: this.read,
      createdAt: this.createdAt,
      actionUrl: this.actionUrl,
      actionText: this.actionText,
      icon: this.icon,
      image: this.image,
      data: this.data
    };
  }
};

/**
 * Add static methods to the schema
 */
NotificationSchema.statics = {
  /**
   * Get unread count for a user
   * @param {String} userId - User ID
   * @returns {Promise<Number>} - Unread count
   */
  getUnreadCount: function(userId) {
    return this.countDocuments({ recipient: userId, read: false });
  },
  
  /**
   * Mark all notifications as read for a user
   * @param {String} userId - User ID
   * @returns {Promise} - Update result
   */
  markAllAsRead: function(userId) {
    return this.updateMany(
      { recipient: userId, read: false },
      { read: true, readAt: new Date() }
    );
  },
  
  /**
   * Delete old notifications for a user
   * @param {String} userId - User ID
   * @param {Number} daysOld - Days old threshold
   * @returns {Promise} - Delete result
   */
  deleteOldNotifications: function(userId, daysOld = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    return this.deleteMany({
      recipient: userId,
      createdAt: { $lt: cutoffDate }
    });
  }
};

module.exports = mongoose.model('Notification', NotificationSchema);
