const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * StudyGroup Model
 * 
 * Represents collaborative study groups for courses
 */
const StudyGroupSchema = new Schema({
  name: {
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
    required: true
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  moderators: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  members: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  isPrivate: {
    type: Boolean,
    default: false
  },
  joinCode: {
    type: String
  },
  maxMembers: {
    type: Number,
    default: 50
  },
  tags: [{
    type: String,
    trim: true
  }],
  meetingSchedule: [{
    title: String,
    startTime: Date,
    endTime: Date,
    recurrence: {
      type: String,
      enum: ['none', 'daily', 'weekly', 'biweekly', 'monthly']
    },
    meetingUrl: String,
    location: String,
    description: String
  }],
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Create indexes for better performance
StudyGroupSchema.index({ courseId: 1 });
StudyGroupSchema.index({ members: 1 });
StudyGroupSchema.index({ tags: 1 });
StudyGroupSchema.index({ isPrivate: 1 });
StudyGroupSchema.index({ isArchived: 1 });

module.exports = mongoose.model('StudyGroup', StudyGroupSchema);
