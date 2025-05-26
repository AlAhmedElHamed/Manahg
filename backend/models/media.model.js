const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for media categories
 */
const mediaCategorySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: String,
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'MediaCategory'
  },
  userId: {
    type: Schema.Types.ObjectId,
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

// Create slug from name
mediaCategorySchema.pre('validate', function(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

// Update timestamps
mediaCategorySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const MediaCategory = mongoose.model('MediaCategory', mediaCategorySchema);

/**
 * Enhanced media schema
 */
const mediaSchema = new Schema({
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
    enum: ['image', 'video', 'audio', 'document', 'archive'],
    required: true
  },
  mediaUrl: {
    type: String,
    required: true
  },
  // Storage provider information
  storage: {
    provider: {
      type: String,
      enum: ['local', 'aws_s3', 'google_cloud', 'azure', 'cloudinary', 'custom'],
      default: 'local'
    },
    bucket: String,
    region: String,
    path: String,
    publicUrl: String,
    cdnUrl: String,
    expiresAt: Date
  },
  // Optimization information
  optimization: {
    isOptimized: {
      type: Boolean,
      default: false
    },
    originalSize: Number,
    optimizedSize: Number,
    compressionRatio: Number,
    optimizedAt: Date,
    optimizedVersions: [{
      width: Number,
      height: Number,
      size: Number,
      url: String,
      format: String
    }]
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Enhanced categorization
  categories: [{
    type: Schema.Types.ObjectId,
    ref: 'MediaCategory'
  }],
  tags: [{
    type: String
  }],
  // License information
  license: {
    type: String,
    enum: ['all_rights_reserved', 'creative_commons', 'public_domain', 'custom'],
    default: 'all_rights_reserved'
  },
  licenseDetails: {
    name: String,
    url: String,
    expiresAt: Date,
    restrictions: [String]
  },
  // Access control
  access: {
    visibility: {
      type: String,
      enum: ['public', 'private', 'restricted'],
      default: 'private'
    },
    password: String,
    allowedUsers: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    allowedRoles: [String]
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  metadata: {
    // Common metadata
    width: Number,
    height: Number,
    duration: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    lastUsedAt: Date,
    // Image specific metadata
    exif: {
      camera: String,
      model: String,
      dateTaken: Date,
      gpsLatitude: Number,
      gpsLongitude: Number,
      orientation: Number,
      colorSpace: String
    },
    // Video specific metadata
    video: {
      codec: String,
      frameRate: Number,
      bitRate: Number,
      resolution: String,
      aspectRatio: String
    },
    // Audio specific metadata
    audio: {
      codec: String,
      bitRate: Number,
      sampleRate: Number,
      channels: Number
    },
    // Document specific metadata
    document: {
      pageCount: Number,
      author: String,
      creationDate: Date,
      software: String
    }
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

// Add additional indexes for enhanced search
mediaSchema.index({ 'storage.provider': 1 });
mediaSchema.index({ categories: 1 });
mediaSchema.index({ license: 1 });
mediaSchema.index({ 'access.visibility': 1 });
mediaSchema.index({ 'optimization.isOptimized': 1 });

const Media = mongoose.model('Media', mediaSchema);

module.exports = {
  Media,
  MediaCategory
};
