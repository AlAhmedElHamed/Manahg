const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Portfolio Item Schema
 * Represents a single item in a student's portfolio
 */
const PortfolioItemSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['project', 'assignment', 'certificate', 'badge', 'custom'],
    default: 'project'
  },
  mediaType: {
    type: String,
    enum: ['image', 'video', 'document', 'link', 'embed'],
    required: true
  },
  mediaUrl: {
    type: String,
    required: true
  },
  thumbnailUrl: {
    type: String
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  tags: [{
    type: String,
    trim: true
  }],
  skills: [{
    type: String,
    trim: true
  }],
  featured: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'selected_courses'],
    default: 'public'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

/**
 * Portfolio Schema
 * Represents a student's portfolio
 */
const PortfolioSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  title: {
    type: String,
    default: 'My Portfolio'
  },
  bio: {
    type: String,
    default: ''
  },
  profileImage: {
    type: String
  },
  coverImage: {
    type: String
  },
  socialLinks: {
    website: String,
    linkedin: String,
    github: String,
    twitter: String,
    instagram: String,
    youtube: String,
    other: String
  },
  skills: [{
    type: String,
    trim: true
  }],
  contactEmail: {
    type: String,
    trim: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  customUrl: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  },
  items: [PortfolioItemSchema],
  viewCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Virtual for portfolio URL
PortfolioSchema.virtual('portfolioUrl').get(function() {
  return this.customUrl ? `/portfolio/${this.customUrl}` : `/portfolio/${this._id}`;
});

// Indexes for faster queries
PortfolioSchema.index({ userId: 1 });
// Removed duplicate customUrl index (already indexed with unique: true in schema)
PortfolioSchema.index({ isPublic: 1 });
PortfolioSchema.index({ 'items.featured': 1 });

module.exports = mongoose.model('Portfolio', PortfolioSchema);
