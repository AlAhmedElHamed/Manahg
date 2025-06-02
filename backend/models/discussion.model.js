const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Discussion Forum Model
 * 
 * Represents discussion forums for courses, lessons, and other content
 */
const DiscussionSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: false
  },
  lessonId: {
    type: Schema.Types.ObjectId,
    ref: 'Lesson',
    required: false
  },
  moduleId: {
    type: Schema.Types.ObjectId,
    ref: 'Module',
    required: false
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isAnnouncement: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  allowReplies: {
    type: Boolean,
    default: true
  },
  viewCount: {
    type: Number,
    default: 0
  },
  lastActivityAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create indexes for better performance
DiscussionSchema.index({ courseId: 1, createdAt: -1 });
DiscussionSchema.index({ lessonId: 1, createdAt: -1 });
DiscussionSchema.index({ tags: 1 });
DiscussionSchema.index({ isPinned: 1, lastActivityAt: -1 });

module.exports = mongoose.model('Discussion', DiscussionSchema);
