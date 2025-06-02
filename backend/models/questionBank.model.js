const mongoose = require('mongoose');

/**
 * Question Bank Schema
 * 
 * Represents a pool of questions that can be randomly selected for quizzes.
 * This allows instructors to create larger sets of questions and have the system
 * randomly select a subset for each student attempt.
 */
const questionBankSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'mixed'],
    default: 'mixed'
  },
  tags: [{
    type: String,
    trim: true
  }],
  questions: [{
    questionType: {
      type: String,
      enum: ['multiple_choice', 'single_choice', 'true_false', 'short_answer', 'essay', 'matching', 'fill_in_blanks', 'drag_and_drop', 'hotspot', 'drawing'],
      required: true
    },
    questionText: {
      type: String,
      required: true
    },
    questionMedia: {
      type: String // URL to image, video, or other media
    },
    options: [{
      optionText: {
        type: String
      },
      isCorrect: {
        type: Boolean,
        default: false
      }
    }],
    correctAnswer: {
      type: String // For short_answer, essay, fill_in_blanks
    },
    matchingPairs: [{
      left: {
        type: String
      },
      right: {
        type: String
      }
    }],
    blanks: [{
      position: {
        type: Number
      },
      answer: {
        type: String
      }
    }],
    dragDropItems: [{
      id: {
        type: String
      },
      text: {
        type: String
      },
      category: {
        type: String
      },
      correctZone: {
        type: String
      },
      initialPosition: {
        x: { type: Number },
        y: { type: Number }
      }
    }],
    dropZones: [{
      id: {
        type: String
      },
      name: {
        type: String
      },
      acceptedItems: [{
        type: String
      }],
      position: {
        x: { type: Number },
        y: { type: Number }
      },
      dimensions: {
        width: { type: Number },
        height: { type: Number }
      }
    }],
    hotspotAreas: [{
      id: {
        type: String
      },
      shape: {
        type: String,
        enum: ['rectangle', 'circle', 'polygon']
      },
      coordinates: {
        type: Object
      },
      isCorrect: {
        type: Boolean,
        default: false
      },
      feedback: {
        type: String
      }
    }],
    drawingSettings: {
      canvasWidth: {
        type: Number,
        default: 800
      },
      canvasHeight: {
        type: Number,
        default: 600
      },
      backgroundImage: {
        type: String
      },
      availableTools: [{
        type: String,
        enum: ['pen', 'line', 'rectangle', 'circle', 'eraser', 'text']
      }],
      referenceImage: {
        type: String
      },
      scoringCriteria: {
        type: String
      }
    },
    points: {
      type: Number,
      default: 1,
      min: 0
    },
    explanation: {
      type: String
    },
    isRequired: {
      type: Boolean,
      default: true
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
questionBankSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('QuestionBank', questionBankSchema);
