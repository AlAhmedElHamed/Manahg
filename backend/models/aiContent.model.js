const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * AI Content Schema
 * Represents AI-generated content and improvements
 */
const AIContentSchema = new Schema({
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
  type: {
    type: String,
    enum: ['course_outline', 'lesson_content', 'quiz_questions', 'assignment', 'description', 'improvement', 'summary', 'custom'],
    required: true
  },
  originalContent: {
    type: String
  },
  generatedContent: {
    type: String,
    required: true
  },
  prompt: {
    type: String,
    required: true
  },
  parameters: {
    model: {
      type: String,
      default: 'gpt-4'
    },
    temperature: {
      type: Number,
      default: 0.7
    },
    maxTokens: {
      type: Number,
      default: 1000
    },
    additionalParams: {
      type: Map,
      of: Schema.Types.Mixed
    }
  },
  metadata: {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course'
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment'
    },
    contentType: {
      type: String
    },
    targetAudience: {
      type: String
    },
    difficultyLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert']
    },
    keywords: [{
      type: String
    }],
    customFields: {
      type: Map,
      of: Schema.Types.Mixed
    }
  },
  status: {
    type: String,
    enum: ['draft', 'applied', 'archived'],
    default: 'draft'
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: {
    type: String
  },
  usageCount: {
    type: Number,
    default: 0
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
AIContentSchema.index({ userId: 1 });
AIContentSchema.index({ type: 1 });
AIContentSchema.index({ 'metadata.courseId': 1 });
AIContentSchema.index({ status: 1 });

module.exports = mongoose.model('AIContent', AIContentSchema);
