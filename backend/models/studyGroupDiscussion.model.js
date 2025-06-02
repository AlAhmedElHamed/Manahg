const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * StudyGroupDiscussion Model
 * 
 * Represents discussions within study groups
 */
const StudyGroupDiscussionSchema = new Schema({
  studyGroupId: {
    type: Schema.Types.ObjectId,
    ref: 'StudyGroup',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isAnnouncement: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  attachments: [{
    originalname: String,
    filename: String,
    mimetype: String,
    size: Number,
    path: String
  }],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [{
    content: {
      type: String,
      required: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    isEdited: {
      type: Boolean,
      default: false
    },
    likes: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    attachments: [{
      originalname: String,
      filename: String,
      mimetype: String,
      size: Number,
      path: String
    }],
    replies: [{
      content: {
        type: String,
        required: true
      },
      createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      },
      updatedAt: {
        type: Date,
        default: Date.now
      },
      isEdited: {
        type: Boolean,
        default: false
      },
      likes: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
      }]
    }]
  }]
}, {
  timestamps: true
});

// Create indexes for better performance
StudyGroupDiscussionSchema.index({ studyGroupId: 1 });
StudyGroupDiscussionSchema.index({ createdBy: 1 });
StudyGroupDiscussionSchema.index({ isPinned: 1 });
StudyGroupDiscussionSchema.index({ isAnnouncement: 1 });
StudyGroupDiscussionSchema.index({ tags: 1 });

module.exports = mongoose.model('StudyGroupDiscussion', StudyGroupDiscussionSchema);
