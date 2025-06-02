const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Enrollment Schema
 * Represents a student's enrollment in a course
 */
const EnrollmentSchema = new Schema({
  student: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  school: {
    type: Schema.Types.ObjectId,
    ref: 'School'
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  completionDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped', 'paused'],
    default: 'active'
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  lastAccessDate: {
    type: Date
  },
  completedLessons: [{
    type: Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  completedModules: [{
    type: Schema.Types.ObjectId,
    ref: 'Module'
  }],
  subscription: {
    type: Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificateIssuedDate: {
    type: Date
  },
  // Analytics and tracking data
  totalTimeSpent: {
    type: Number,
    default: 0 // in minutes
  },
  quizScores: [{
    quiz: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    score: Number,
    maxScore: Number,
    attemptDate: Date
  }],
  assignmentSubmissions: [{
    assignment: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment'
    },
    submissionDate: Date,
    grade: Number,
    feedback: String
  }],
  notes: {
    type: String
  }
}, { timestamps: true });

// Create a compound index to ensure a student can only enroll once in a course
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Pre-save middleware to update related models
EnrollmentSchema.pre('save', async function(next) {
  // If this is a new enrollment, update course enrollment count
  if (this.isNew) {
    try {
      const Course = mongoose.model('Course');
      await Course.findByIdAndUpdate(
        this.course,
        { $inc: { enrollmentCount: 1 } }
      );
    } catch (error) {
      console.error('Error updating course enrollment count:', error);
    }
  }
  next();
});

// Static method to get enrollment statistics for a course
EnrollmentSchema.statics.getCourseEnrollmentStats = async function(courseId) {
  return this.aggregate([
    { $match: { course: mongoose.Types.ObjectId(courseId) } },
    { $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgProgress: { $avg: '$progress' }
      }
    }
  ]);
};

// Instance method to update progress based on completed lessons
EnrollmentSchema.methods.updateProgress = async function(courseId) {
  try {
    const Course = mongoose.model('Course');
    const course = await Course.findById(courseId).populate('lessons');
    
    if (!course || !course.lessons || course.lessons.length === 0) {
      return;
    }
    
    const totalLessons = course.lessons.length;
    const completedCount = this.completedLessons.length;
    
    this.progress = Math.round((completedCount / totalLessons) * 100);
    
    // If progress is 100%, mark as completed
    if (this.progress >= 100 && this.status !== 'completed') {
      this.status = 'completed';
      this.completionDate = new Date();
    }
    
    await this.save();
    return this.progress;
  } catch (error) {
    console.error('Error updating enrollment progress:', error);
    throw error;
  }
};

module.exports = mongoose.model('Enrollment', EnrollmentSchema);
