const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Discussion Post Model
 * 
 * Represents individual posts within a discussion
 */
const DiscussionPostSchema = new Schema({
  discussionId: {
    type: Schema.Types.ObjectId,
    ref: 'Discussion',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  contentType: {
    type: String,
    enum: ['text', 'markdown', 'html'],
    default: 'markdown'
  },
  authorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parentPostId: {
    type: Schema.Types.ObjectId,
    ref: 'DiscussionPost',
    default: null
  },
  isAnswer: {
    type: Boolean,
    default: false
  },
  isInstructorResponse: {
    type: Boolean,
    default: false
  },
  attachments: [{
    fileName: String,
    fileType: String,
    fileSize: Number,
    filePath: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  likes: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isEdited: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    content: String,
    editedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isHidden: {
    type: Boolean,
    default: false
  },
  hiddenReason: {
    type: String
  },
  hiddenBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  mentions: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    notified: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true
});

// Create indexes for better performance
DiscussionPostSchema.index({ discussionId: 1, createdAt: 1 });
DiscussionPostSchema.index({ authorId: 1 });
DiscussionPostSchema.index({ parentPostId: 1 });
DiscussionPostSchema.index({ 'likes.userId': 1 });
DiscussionPostSchema.index({ 'mentions.userId': 1 });

module.exports = mongoose.model('DiscussionPost', DiscussionPostSchema);
