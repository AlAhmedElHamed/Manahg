/**
 * LTI Content Model
 * Defines the schema for LTI content items that can be shared with external LMS platforms
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * LTI Content Item Schema
 * Represents content that can be shared via LTI deep linking
 */
const LtiContentItemSchema = new Schema({
  // Basic content information
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  contentType: {
    type: String,
    required: true,
    enum: ['ltiResourceLink', 'link', 'file', 'html', 'image'],
    default: 'ltiResourceLink'
  },
  
  // Content-specific properties
  url: {
    type: String,
    trim: true
  },
  html: {
    type: String
  },
  fileUrl: {
    type: String,
    trim: true
  },
  iconUrl: {
    type: String,
    trim: true
  },
  thumbnailUrl: {
    type: String,
    trim: true
  },
  
  // Dimensions for images and thumbnails
  width: {
    type: Number
  },
  height: {
    type: Number
  },
  
  // LTI-specific properties
  custom: {
    type: Map,
    of: String
  },
  
  // Content availability
  available: {
    startDateTime: {
      type: Date
    },
    endDateTime: {
      type: Date
    }
  },
  
  // Line item for grading
  lineItem: {
    scoreMaximum: {
      type: Number,
      default: 100
    },
    label: {
      type: String,
      trim: true
    },
    resourceId: {
      type: String,
      trim: true
    },
    tag: {
      type: String,
      trim: true
    }
  },
  
  // Relationships
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  schoolId: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Tracking
  isPublished: {
    type: Boolean,
    default: false
  },
  timesShared: {
    type: Number,
    default: 0
  },
  lastSharedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Create indexes for common queries
LtiContentItemSchema.index({ schoolId: 1, courseId: 1 });
LtiContentItemSchema.index({ contentType: 1 });
LtiContentItemSchema.index({ isPublished: 1 });

/**
 * LTI Content Collection Schema
 * Represents a collection of content items that can be shared together
 */
const LtiContentCollectionSchema = new Schema({
  // Collection information
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // Relationships
  schoolId: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Content items in this collection
  contentItems: [{
    type: Schema.Types.ObjectId,
    ref: 'LtiContentItem'
  }],
  
  // Tracking
  isPublished: {
    type: Boolean,
    default: false
  },
  timesShared: {
    type: Number,
    default: 0
  },
  lastSharedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Create indexes for common queries
LtiContentCollectionSchema.index({ schoolId: 1, courseId: 1 });
LtiContentCollectionSchema.index({ isPublished: 1 });

const LtiContentItem = mongoose.model('LtiContentItem', LtiContentItemSchema);
const LtiContentCollection = mongoose.model('LtiContentCollection', LtiContentCollectionSchema);

module.exports = {
  LtiContentItem,
  LtiContentCollection
};
