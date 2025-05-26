const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  mediaType: {
    type: String,
    enum: ['image', 'video', 'audio'],
    required: true
  },
  mediaUrl: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tags: [{
    type: String
  }],
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  metadata: {
    width: Number,
    height: Number,
    duration: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    lastUsedAt: Date
  },
  usageCount: {
    type: Number,
    default: 0
  },
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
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

// Create indexes for better query performance
mediaSchema.index({ userId: 1 });
mediaSchema.index({ mediaType: 1 });
mediaSchema.index({ tags: 1 });
mediaSchema.index({ 'metadata.uploadedAt': -1 });
mediaSchema.index({ usageCount: -1 });

// Update the updatedAt field on save
mediaSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Media = mongoose.model('Media', mediaSchema);

module.exports = Media;
