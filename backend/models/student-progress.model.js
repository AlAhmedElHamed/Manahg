const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Student Progress Schema
 * Tracks a student's progress through course content
 */
const StudentProgressSchema = new Schema({
  // Reference to the student user
  student: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Reference to the course
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  
  // Progress tracking for modules
  moduleProgress: [{
    module: {
      type: Schema.Types.ObjectId,
      ref: 'Module'
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    },
    // Percentage of module completed (0-100)
    percentComplete: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  }],
  
  // Progress tracking for lessons
  lessonProgress: [{
    lesson: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    },
    // Time spent on this lesson (in seconds)
    timeSpent: {
      type: Number,
      default: 0
    },
    // For video lessons, tracks the last position
    videoPosition: {
      type: Number,
      default: 0
    }
  }],
  
  // Overall course progress (0-100)
  overallProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Last activity timestamp
  lastActivity: {
    type: Date,
    default: Date.now
  },
  
  // Course completion status
  completed: {
    type: Boolean,
    default: false
  },
  
  // Course completion date
  completedAt: {
    type: Date
  },
  
  // Certificate issued status
  certificateIssued: {
    type: Boolean,
    default: false
  },
  
  // Certificate issue date
  certificateIssuedAt: {
    type: Date
  },
  
  // Certificate ID (if issued)
  certificateId: {
    type: String
  }
}, {
  timestamps: true
});

// Create a compound index for efficient queries
StudentProgressSchema.index({ student: 1, course: 1 }, { unique: true });

// Method to update overall progress based on module and lesson progress
StudentProgressSchema.methods.updateOverallProgress = function() {
  if (!this.moduleProgress || this.moduleProgress.length === 0) {
    this.overallProgress = 0;
    return;
  }
  
  const totalModules = this.moduleProgress.length;
  const completedModules = this.moduleProgress.filter(module => module.completed).length;
  const moduleProgressSum = this.moduleProgress.reduce((sum, module) => sum + module.percentComplete, 0);
  
  this.overallProgress = Math.round(moduleProgressSum / totalModules);
  
  // Check if course is completed
  if (this.overallProgress >= 100) {
    this.completed = true;
    this.completedAt = new Date();
  }
};

const StudentProgress = mongoose.model('StudentProgress', StudentProgressSchema);

module.exports = StudentProgress;
