const mongoose = require('mongoose');

/**
 * Progress Schema
 * Tracks a student's progress through a course, including completed lessons,
 * quiz scores, and overall completion status.
 */
const progressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  lastAccessDate: {
    type: Date,
    default: Date.now
  },
  completedLessons: [{
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    timeSpent: {
      type: Number,
      default: 0 // Time spent in seconds
    }
  }],
  completedModules: [{
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    },
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  quizAttempts: [{
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    attemptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QuizAttempt'
    },
    score: {
      type: Number
    },
    passed: {
      type: Boolean
    },
    completedAt: {
      type: Date
    }
  }],
  achievements: [{
    type: {
      type: String,
      enum: ['course_started', 'lesson_completed', 'module_completed', 'quiz_passed', 'course_completed', 'perfect_quiz', 'fast_completion', 'consistent_learning']
    },
    title: {
      type: String
    },
    description: {
      type: String
    },
    awardedAt: {
      type: Date,
      default: Date.now
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId
    },
    icon: {
      type: String
    }
  }],
  overallProgress: {
    type: Number,
    default: 0, // Percentage from 0 to 100
    min: 0,
    max: 100
  },
  completionStatus: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  certificateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certificate'
  },
  notes: {
    type: String
  },
  learningPath: {
    currentStep: {
      type: Number,
      default: 1
    },
    totalSteps: {
      type: Number
    },
    nextAction: {
      type: String
    },
    nextActionId: {
      type: mongoose.Schema.Types.ObjectId
    }
  }
}, {
  timestamps: true
});

// Compound index to ensure a user can only have one progress record per course
progressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

// Method to update the overall progress
progressSchema.methods.updateOverallProgress = async function(course) {
  if (!course) {
    throw new Error('Course is required to calculate progress');
  }
  
  // Get total number of lessons in the course
  let totalLessons = 0;
  let totalModules = 0;
  
  if (course.modules && course.modules.length > 0) {
    totalModules = course.modules.length;
    
    for (const module of course.modules) {
      if (module.lessons && module.lessons.length > 0) {
        totalLessons += module.lessons.length;
      }
    }
  }
  
  // Calculate progress
  const completedLessonsCount = this.completedLessons.length;
  const completedModulesCount = this.completedModules.length;
  
  if (totalLessons === 0) {
    this.overallProgress = 0;
  } else {
    // Calculate weighted progress (70% lessons, 30% modules)
    const lessonProgress = totalLessons > 0 ? (completedLessonsCount / totalLessons) * 70 : 0;
    const moduleProgress = totalModules > 0 ? (completedModulesCount / totalModules) * 30 : 0;
    
    this.overallProgress = Math.round(lessonProgress + moduleProgress);
  }
  
  // Update completion status
  if (this.overallProgress === 0) {
    this.completionStatus = 'not_started';
  } else if (this.overallProgress < 100) {
    this.completionStatus = 'in_progress';
  } else {
    this.completionStatus = 'completed';
  }
  
  // Update last access date
  this.lastAccessDate = new Date();
  
  return this.save();
};

// Method to mark a lesson as completed
progressSchema.methods.completeLesson = async function(lessonId, timeSpent = 0) {
  // Check if lesson is already completed
  const existingLesson = this.completedLessons.find(
    lesson => lesson.lessonId.toString() === lessonId.toString()
  );
  
  if (existingLesson) {
    // Update time spent if lesson already exists
    existingLesson.timeSpent += timeSpent;
    existingLesson.completedAt = new Date();
  } else {
    // Add new completed lesson
    this.completedLessons.push({
      lessonId,
      completedAt: new Date(),
      timeSpent
    });
  }
  
  return this.save();
};

// Method to mark a module as completed
progressSchema.methods.completeModule = async function(moduleId) {
  // Check if module is already completed
  const existingModule = this.completedModules.find(
    module => module.moduleId.toString() === moduleId.toString()
  );
  
  if (!existingModule) {
    // Add new completed module
    this.completedModules.push({
      moduleId,
      completedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to add a quiz attempt
progressSchema.methods.addQuizAttempt = async function(quizId, attemptId, score, passed) {
  this.quizAttempts.push({
    quizId,
    attemptId,
    score,
    passed,
    completedAt: new Date()
  });
  
  return this.save();
};

// Method to add an achievement
progressSchema.methods.addAchievement = async function(achievementData) {
  this.achievements.push({
    type: achievementData.type,
    title: achievementData.title,
    description: achievementData.description,
    awardedAt: new Date(),
    relatedId: achievementData.relatedId,
    icon: achievementData.icon
  });
  
  return this.save();
};

// Method to update learning path
progressSchema.methods.updateLearningPath = async function(currentStep, totalSteps, nextAction, nextActionId) {
  this.learningPath = {
    currentStep,
    totalSteps,
    nextAction,
    nextActionId
  };
  
  return this.save();
};

const Progress = mongoose.model('Progress', progressSchema);

module.exports = Progress;
