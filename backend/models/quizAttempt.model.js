const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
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
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'timed_out', 'abandoned'],
    default: 'in_progress'
  },
  answers: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId
    },
    questionType: {
      type: String,
      enum: ['multiple_choice', 'single_choice', 'true_false', 'short_answer', 'essay', 'matching', 'fill_in_blanks', 'drag_and_drop', 'hotspot', 'drawing']
    },
    selectedOptions: [{
      type: mongoose.Schema.Types.ObjectId
    }],
    textAnswer: {
      type: String
    },
    matchingAnswers: [{
      leftId: {
        type: mongoose.Schema.Types.ObjectId
      },
      rightId: {
        type: mongoose.Schema.Types.ObjectId
      }
    }],
    blankAnswers: [{
      position: {
        type: Number
      },
      answer: {
        type: String
      }
    }],
    dragDropAnswers: [{
      itemId: {
        type: String
      },
      placedZoneId: {
        type: String
      },
      position: {
        x: { type: Number },
        y: { type: Number }
      }
    }],
    hotspotAnswers: [{
      areaId: {
        type: String
      },
      selected: {
        type: Boolean,
        default: false
      }
    }],
    drawingAnswer: {
      svgData: {
        type: String
      },
      imageUrl: {
        type: String
      },
      instructorFeedback: {
        type: String
      }
    },
    isCorrect: {
      type: Boolean
    },
    pointsEarned: {
      type: Number,
      default: 0
    },
    gradedBy: {
      type: String,
      enum: ['instructor', 'auto', 'ai'],
      default: 'instructor'
    },
    gradedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    gradingNotes: {
      type: String
    },
    // AI Grading fields
    aiGrading: {
      score: Number,
      confidence: Number,
      feedback: String,
      gradedAt: Date,
      status: {
        type: String,
        enum: ['pending', 'completed', 'rejected', 'accepted', 'modified'],
        default: 'pending'
      },
      breakdown: [{
        criterion: String,
        score: Number,
        feedback: String,
        weight: Number
      }]
    },
    // Student appeal
    appeal: {
      reason: String,
      submittedAt: Date,
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      response: String,
      respondedAt: Date,
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    }
  }],
  score: {
    type: Number,
    default: 0
  },
  maxScore: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  passed: {
    type: Boolean,
    default: false
  },
  attemptNumber: {
    type: Number,
    default: 1
  },
  feedback: {
    type: String
  },
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificateUrl: {
    type: String
  },
  certificateIssuedAt: {
    type: Date
  }
});

// Calculate score and percentage before saving
quizAttemptSchema.pre('save', function(next) {
  if (this.status === 'completed' && this.answers.length > 0) {
    // Calculate total points earned
    const pointsEarned = this.answers.reduce((total, answer) => total + (answer.pointsEarned || 0), 0);
    this.score = pointsEarned;
    
    // Calculate max possible score
    if (this.maxScore > 0) {
      this.percentage = (this.score / this.maxScore) * 100;
    }
  }
  next();
});

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
