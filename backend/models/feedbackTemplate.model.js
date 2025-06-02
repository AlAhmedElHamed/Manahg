const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Feedback Template Schema
 * Represents reusable feedback templates for instructors
 */
const FeedbackTemplateSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['assignment', 'quiz', 'discussion', 'project', 'general', 'custom'],
    default: 'general'
  },
  template: {
    type: String,
    required: true
  },
  variables: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    defaultValue: {
      type: String
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  isGlobal: {
    type: Boolean,
    default: false
  },
  usageCount: {
    type: Number,
    default: 0
  },
  lastUsed: {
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
}, { timestamps: true });

// Indexes for faster queries
FeedbackTemplateSchema.index({ userId: 1 });
FeedbackTemplateSchema.index({ category: 1 });
FeedbackTemplateSchema.index({ courseId: 1 });
FeedbackTemplateSchema.index({ tags: 1 });

module.exports = mongoose.model('FeedbackTemplate', FeedbackTemplateSchema);
