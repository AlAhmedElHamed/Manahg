const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * StudyGroupResource Model
 * 
 * Represents resources shared within study groups
 */
const StudyGroupResourceSchema = new Schema({
  studyGroupId: {
    type: Schema.Types.ObjectId,
    ref: 'StudyGroup',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String
  },
  resourceType: {
    type: String,
    enum: ['document', 'link', 'video', 'image', 'audio', 'other'],
    required: true
  },
  contentUrl: {
    type: String
  },
  fileDetails: {
    originalname: String,
    filename: String,
    mimetype: String,
    size: Number,
    path: String
  },
  tags: [{
    type: String,
    trim: true
  }],
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isApproved: {
    type: Boolean,
    default: true
  },
  approvedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  views: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  likes: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    content: {
      type: String,
      required: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isEdited: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true
});

// Create indexes for better performance
StudyGroupResourceSchema.index({ studyGroupId: 1 });
StudyGroupResourceSchema.index({ uploadedBy: 1 });
StudyGroupResourceSchema.index({ resourceType: 1 });
StudyGroupResourceSchema.index({ tags: 1 });
StudyGroupResourceSchema.index({ isApproved: 1 });

module.exports = mongoose.model('StudyGroupResource', StudyGroupResourceSchema);
