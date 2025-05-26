const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Content Import/Export Job Schema
 * Tracks the status and details of bulk content import/export operations
 */
const ContentImportExportSchema = new Schema({
  // User who initiated the import/export
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Job type (import or export)
  jobType: {
    type: String,
    enum: ['import', 'export'],
    required: true
  },
  
  // Content type being imported/exported
  contentType: {
    type: String,
    enum: ['course', 'module', 'lesson', 'quiz', 'all'],
    required: true
  },
  
  // For imports: source format; for exports: target format
  format: {
    type: String,
    enum: ['json', 'csv', 'xml', 'zip'],
    required: true
  },
  
  // Status of the job
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  
  // Progress percentage (0-100)
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Original filename for imports
  originalFilename: {
    type: String
  },
  
  // Path to the imported file or exported result
  filePath: {
    type: String
  },
  
  // For exports: ID of the course being exported
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  
  // For imports: ID of the course created or updated
  targetCourseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  
  // Import options
  importOptions: {
    // Whether to update existing content or create new
    updateExisting: {
      type: Boolean,
      default: false
    },
    
    // Whether to skip validation errors and continue
    skipValidation: {
      type: Boolean,
      default: false
    },
    
    // Whether to include media files
    includeMedia: {
      type: Boolean,
      default: true
    },
    
    // Whether to include quizzes and assessments
    includeQuizzes: {
      type: Boolean,
      default: true
    }
  },
  
  // Export options
  exportOptions: {
    // Whether to include media files
    includeMedia: {
      type: Boolean,
      default: true
    },
    
    // Whether to include quizzes and assessments
    includeQuizzes: {
      type: Boolean,
      default: true
    },
    
    // Whether to include student data
    includeStudentData: {
      type: Boolean,
      default: false
    },
    
    // Whether to include analytics data
    includeAnalytics: {
      type: Boolean,
      default: false
    }
  },
  
  // Results summary
  results: {
    totalItems: {
      type: Number,
      default: 0
    },
    successItems: {
      type: Number,
      default: 0
    },
    failedItems: {
      type: Number,
      default: 0
    },
    warnings: [{
      item: String,
      message: String
    }],
    errors: [{
      item: String,
      message: String
    }]
  },
  
  // Job metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  completedAt: {
    type: Date
  }
});

// Update the updatedAt field before saving
ContentImportExportSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Set completedAt when job is completed or failed
  if (this.isModified('status') && (this.status === 'completed' || this.status === 'failed')) {
    this.completedAt = Date.now();
  }
  
  next();
});

module.exports = mongoose.model('ContentImportExport', ContentImportExportSchema);
