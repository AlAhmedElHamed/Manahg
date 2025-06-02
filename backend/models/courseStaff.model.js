const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Course Staff Schema
 * Manages co-instructors and teaching assistants for courses
 */
const CourseStaffSchema = new Schema({
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['co-instructor', 'teaching-assistant'],
    required: true
  },
  permissions: {
    manageContent: {
      type: Boolean,
      default: false
    },
    manageStudents: {
      type: Boolean,
      default: false
    },
    manageDiscussions: {
      type: Boolean,
      default: false
    },
    gradeAssignments: {
      type: Boolean,
      default: false
    },
    manageQuizzes: {
      type: Boolean,
      default: false
    },
    viewAnalytics: {
      type: Boolean,
      default: false
    },
    provideFeedback: {
      type: Boolean,
      default: false
    },
    manageOfficeHours: {
      type: Boolean,
      default: false
    }
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'inactive'],
    default: 'pending'
  },
  invitedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  invitedAt: {
    type: Date,
    default: Date.now
  },
  acceptedAt: {
    type: Date
  },
  lastActive: {
    type: Date
  },
  notes: {
    type: String
  },
  sections: [{
    type: String,
    trim: true
  }],
  customTitle: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Create compound index to ensure a user can only have one role per course
CourseStaffSchema.index({ courseId: 1, userId: 1 }, { unique: true });

// Create index for faster queries
CourseStaffSchema.index({ courseId: 1, role: 1, status: 1 });
CourseStaffSchema.index({ userId: 1, status: 1 });

const CourseStaff = mongoose.model('CourseStaff', CourseStaffSchema);

module.exports = CourseStaff;
