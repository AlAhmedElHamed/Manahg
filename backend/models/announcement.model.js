const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Announcement Schema
 * Used for course announcements and instructor communications
 */
const AnnouncementSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  instructor: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  targetAudience: {
    type: {
      type: String,
      enum: ['all', 'specific_users', 'groups'],
      default: 'all'
    },
    users: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    groups: [{
      type: String
    }]
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sent', 'archived'],
    default: 'draft'
  },
  scheduledFor: {
    type: Date
  },
  sentAt: {
    type: Date
  },
  attachments: [{
    name: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number
  }],
  requiresAcknowledgment: {
    type: Boolean,
    default: false
  },
  allowComments: {
    type: Boolean,
    default: true
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Virtual for read receipts (would be implemented in a separate collection)
AnnouncementSchema.virtual('readReceipts', {
  ref: 'ReadReceipt',
  localField: '_id',
  foreignField: 'announcement'
});

// Virtual for comments (would be implemented in a separate collection)
AnnouncementSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'target'
});

// Pre-save hook to update timestamps
AnnouncementSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to mark announcement as sent
AnnouncementSchema.methods.markAsSent = function() {
  this.status = 'sent';
  this.sentAt = Date.now();
  return this.save();
};

// Method to archive announcement
AnnouncementSchema.methods.archive = function() {
  this.status = 'archived';
  return this.save();
};

// Create the model
const Announcement = mongoose.model('Announcement', AnnouncementSchema);

// Create a schema for user announcement interactions
const UserAnnouncementSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  announcement: {
    type: Schema.Types.ObjectId,
    ref: 'Announcement',
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  acknowledged: {
    type: Boolean,
    default: false
  },
  acknowledgedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create the user announcement model
const UserAnnouncement = mongoose.model('UserAnnouncement', UserAnnouncementSchema);

module.exports = {
  Announcement,
  UserAnnouncement
};
