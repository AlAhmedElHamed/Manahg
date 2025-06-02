const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Badge Model
 * 
 * Represents achievement badges that can be earned by users
 */
const BadgeSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['discussion', 'peer_review', 'course_completion', 'quiz', 'assignment', 'general'],
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  color: {
    type: String,
    default: '#007bff'
  },
  pointsAwarded: {
    type: Number,
    default: 0
  },
  requirements: {
    type: Object,
    required: true
  },
  isHidden: {
    type: Boolean,
    default: false
  },
  isGlobal: {
    type: Boolean,
    default: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Create indexes for better performance
BadgeSchema.index({ category: 1 });
BadgeSchema.index({ isGlobal: 1 });
BadgeSchema.index({ courseId: 1 });

module.exports = mongoose.model('Badge', BadgeSchema);
