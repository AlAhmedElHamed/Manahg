/**
 * Assignment Model for Manahg
 * 
 * Represents course assignments that can be created by instructors
 * and completed by students.
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AssignmentSchema = new Schema({
  // Course this assignment belongs to
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  
  // Module this assignment belongs to (if applicable)
  moduleId: {
    type: Schema.Types.ObjectId,
    ref: 'Module'
  },
  
  // Lesson this assignment belongs to (if applicable)
  lessonId: {
    type: Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  
  // Assignment title
  title: {
    type: String,
    required: true,
    trim: true
  },
  
  // Assignment description
  description: {
    type: String,
    required: true
  },
  
  // Assignment instructions (can include rich text)
  instructions: {
    type: String,
    required: true
  },
  
  // Assignment type (essay, quiz, file_upload, code, etc.)
  type: {
    type: String,
    required: true,
    enum: ['essay', 'quiz', 'file_upload', 'code', 'project', 'other'],
    default: 'essay'
  },
  
  // Points possible for this assignment
  pointsPossible: {
    type: Number,
    required: true,
    default: 100,
    min: 0
  },
  
  // Due date for the assignment
  dueDate: {
    type: Date
  },
  
  // Whether late submissions are allowed
  allowLateSubmissions: {
    type: Boolean,
    default: true
  },
  
  // Late submission penalty (percentage)
  lateSubmissionPenalty: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Maximum attempts allowed
  maxAttempts: {
    type: Number,
    default: 1
  },
  
  // Rubric for grading
  rubric: {
    type: [{
      criteria: String,
      description: String,
      pointsPossible: Number,
      levels: [{
        description: String,
        points: Number
      }]
    }],
    default: []
  },
  
  // Assignment status
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  
  // Whether this assignment requires manual grading
  requiresManualGrading: {
    type: Boolean,
    default: true
  },
  
  // Assignment visibility to students
  isVisible: {
    type: Boolean,
    default: true
  },
  
  // Assignment weight in course grade calculation
  weight: {
    type: Number,
    default: 1,
    min: 0
  },
  
  // Resources/attachments for this assignment
  resources: {
    type: [{
      name: String,
      type: String,
      url: String,
      fileSize: Number,
      uploadDate: Date
    }],
    default: []
  },
  
  // Tags for categorizing assignments
  tags: {
    type: [String],
    default: []
  },
  
  // User who created the assignment (instructor)
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Creation and update timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
AssignmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create indexes
AssignmentSchema.index({ courseId: 1, status: 1 });
AssignmentSchema.index({ courseId: 1, moduleId: 1 });
AssignmentSchema.index({ dueDate: 1 });
AssignmentSchema.index({ createdBy: 1 });

// Check if model already exists to prevent overwrite errors
module.exports = mongoose.models.Assignment || mongoose.model('Assignment', AssignmentSchema);
