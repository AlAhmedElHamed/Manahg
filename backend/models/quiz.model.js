const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  title: {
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
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module'
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  timeLimit: {
    type: Number, // in minutes
    min: 0
  },
  passingScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 70
  },
  allowRetake: {
    type: Boolean,
    default: true
  },
  maxAttempts: {
    type: Number,
    min: 1,
    default: 3
  },
  randomizeQuestions: {
    type: Boolean,
    default: false
  },
  useQuestionBanks: {
    type: Boolean,
    default: false
  },
  questionBankSettings: {
    randomSelectionEnabled: {
      type: Boolean,
      default: true
    },
    questionsPerBank: {
      type: Number,
      default: 5
    },
    selectionStrategy: {
      type: String,
      enum: ['random', 'difficulty_balanced', 'category_balanced'],
      default: 'random'
    },
    uniquePerStudent: {
      type: Boolean,
      default: true
    },
    preventRepetition: {
      type: Boolean,
      default: true
    }
  },
  showCorrectAnswers: {
    type: Boolean,
    default: true
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['draft', 'ready', 'published', 'archived'],
    default: 'draft'
  },
  questionBanks: [{
    bankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QuestionBank'
    },
    questionsToSelect: {
      type: Number,
      default: 5,
      min: 1
    },
    difficultyLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'any'],
      default: 'any'
    },
    categories: [{
      type: String
    }],
    tags: [{
      type: String
    }],
    weight: {
      type: Number,
      default: 1,
      min: 0
    }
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
    },
    // AI grading criteria for essay and short answer questions
    aiGradingCriteria: {
      keyPoints: [String],        // Key points that should be included
      rubric: [{
        criterion: String,        // Name of the criterion
        description: String,      // Description of what to look for
        weight: Number,           // Weight of this criterion (0-1)
        maxScore: Number          // Maximum score for this criterion
      }],
      sampleAnswers: [{
        text: String,             // Sample answer text
        score: Number,            // Score for this sample
        explanation: String       // Why this score was given
      }]
    }
  }],
  certificate: {
    enabled: {
      type: Boolean,
      default: false
    },
    template: {
      type: String,
      enum: ['default', 'professional', 'academic', 'creative', 'custom'],
      default: 'default'
    },
    customTemplate: {
      type: String // URL to custom template
    },
    title: {
      type: String,
      default: 'Certificate of Completion'
    },
    message: {
      type: String,
      default: 'This is to certify that %NAME% has successfully completed the quiz %QUIZ_TITLE%'
    },
    issuerName: {
      type: String
    },
    issuerTitle: {
      type: String
    },
    includeDate: {
      type: Boolean,
      default: true
    },
    includeLogo: {
      type: Boolean,
      default: true
    },
    logoUrl: {
      type: String
    }
  },
  // AI Essay Grading Settings
  aiGradingSettings: {
    enabled: {
      type: Boolean,
      default: false
    },
    autoGradeEssays: {
      type: Boolean,
      default: false
    },
    autoAcceptGrades: {
      type: Boolean,
      default: false
    },
    confidenceThreshold: {
      type: Number,
      default: 0.8
    },
    notifyStudents: {
      type: Boolean,
      default: true
    },
    allowStudentAppeals: {
      type: Boolean,
      default: true
    },
    aiModel: {
      type: String,
      default: 'gpt-4'
    }
  },
  // Proctoring settings
  proctoringSettings: {
    enabled: {
      type: Boolean,
      default: false
    },
    requireWebcam: {
      type: Boolean,
      default: false
    },
    requireScreenSharing: {
      type: Boolean,
      default: false
    },
    preventTabSwitching: {
      type: Boolean,
      default: false
    },
    recordSession: {
      type: Boolean,
      default: false
    },
    aiAssisted: {
      type: Boolean,
      default: false
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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
quizSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);
