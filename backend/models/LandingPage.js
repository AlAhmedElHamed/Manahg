const mongoose = require('mongoose');

const LandingPageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  template: {
    type: String,
    default: 'default'
  },
  content: {
    headline: {
      type: String,
      default: 'Welcome to my landing page'
    },
    subheadline: {
      type: String
    },
    description: {
      type: String
    },
    ctaText: {
      type: String,
      default: 'Sign Up Now'
    },
    ctaUrl: {
      type: String
    },
    imageUrl: {
      type: String
    }
  },
  settings: {
    backgroundColor: {
      type: String,
      default: '#ffffff'
    },
    textColor: {
      type: String,
      default: '#000000'
    },
    buttonColor: {
      type: String,
      default: '#0070f3'
    },
    buttonTextColor: {
      type: String,
      default: '#ffffff'
    },
    fontFamily: {
      type: String,
      default: 'Arial, sans-serif'
    }
  },
  analytics: {
    views: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    }
  },
  published: {
    type: Boolean,
    default: false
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

module.exports = mongoose.model('landingPage', LandingPageSchema);
