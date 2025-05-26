const mongoose = require('mongoose');

const landingPageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  description: {
    type: String,
    default: ''
  },
  template: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  content: {
    html: {
      type: String,
      required: true
    },
    css: {
      type: String,
      required: true
    },
    js: {
      type: String,
      default: ''
    }
  },
  customDomain: {
    type: String,
    trim: true,
    lowercase: true
  },
  seo: {
    metaTitle: {
      type: String,
      default: ''
    },
    metaDescription: {
      type: String,
      default: ''
    },
    ogImage: {
      type: String,
      default: ''
    },
    keywords: [{
      type: String
    }]
  },
  analytics: {
    visits: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    },
    lastVisit: {
      type: Date
    }
  },
  settings: {
    isPublished: {
      type: Boolean,
      default: false
    },
    password: {
      type: String,
      default: ''
    },
    showPoweredBy: {
      type: Boolean,
      default: true
    },
    redirectUrl: {
      type: String,
      default: ''
    },
    customScripts: {
      head: {
        type: String,
        default: ''
      },
      body: {
        type: String,
        default: ''
      }
    }
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['editor', 'viewer'],
      default: 'viewer'
    }
  }],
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
  }
});

// Update the updatedAt field on save
landingPageSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Set publishedAt date when page is published for the first time
  if (this.settings.isPublished && !this.publishedAt) {
    this.publishedAt = Date.now();
  }
  
  next();
});

// Create indexes for better query performance
landingPageSchema.index({ slug: 1 });
landingPageSchema.index({ 'settings.isPublished': 1 });
landingPageSchema.index({ owner: 1 });
landingPageSchema.index({ course: 1 });

const LandingPage = mongoose.model('LandingPage', landingPageSchema);

module.exports = LandingPage;
