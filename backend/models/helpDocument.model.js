const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const HelpDocumentSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    index: true
  },
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'getting_started', 
      'account_management', 
      'course_creation', 
      'student_management', 
      'billing_and_payments', 
      'analytics_and_reporting', 
      'technical_support', 
      'platform_features', 
      'integrations', 
      'troubleshooting',
      'faq'
    ],
    index: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  visibility: {
    type: String,
    enum: ['public', 'admin_only', 'school_admin_only', 'instructor_only'],
    default: 'public'
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  relatedDocuments: [{
    type: Schema.Types.ObjectId,
    ref: 'HelpDocument'
  }],
  attachments: [{
    name: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number
  }],
  viewCount: {
    type: Number,
    default: 0
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  notHelpfulCount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  featuredOrder: {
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
  },
  publishedAt: {
    type: Date
  },
  lastReviewedAt: {
    type: Date
  }
}, { timestamps: true });

// Text index for search
HelpDocumentSchema.index({ 
  title: 'text', 
  content: 'text', 
  tags: 'text' 
}, {
  weights: {
    title: 10,
    tags: 5,
    content: 1
  }
});

// Pre-save hook to generate slug if not provided
HelpDocumentSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')  // Remove special characters
      .replace(/\s+/g, '-')      // Replace spaces with hyphens
      .replace(/-+/g, '-')       // Replace multiple hyphens with single hyphen
      .trim();                   // Trim leading/trailing hyphens
  }
  
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

// Static method to find related documents based on tags and category
HelpDocumentSchema.statics.findRelated = async function(documentId, limit = 5) {
  const document = await this.findById(documentId);
  if (!document) return [];
  
  return this.find({
    _id: { $ne: documentId },
    status: 'published',
    $or: [
      { category: document.category },
      { tags: { $in: document.tags } }
    ]
  })
  .sort({ viewCount: -1 })
  .limit(limit);
};

// Static method to increment view count
HelpDocumentSchema.statics.incrementViewCount = async function(documentId) {
  return this.findByIdAndUpdate(documentId, { $inc: { viewCount: 1 } });
};

// Static method to mark document as helpful
HelpDocumentSchema.statics.markHelpful = async function(documentId) {
  return this.findByIdAndUpdate(documentId, { $inc: { helpfulCount: 1 } });
};

// Static method to mark document as not helpful
HelpDocumentSchema.statics.markNotHelpful = async function(documentId) {
  return this.findByIdAndUpdate(documentId, { $inc: { notHelpfulCount: 1 } });
};

const HelpDocument = mongoose.model('HelpDocument', HelpDocumentSchema);

module.exports = HelpDocument;
