const mongoose = require('mongoose');
 

const Schema = mongoose.Schema;

/**
 * Content Version Schema
 * 
 * Tracks versions of course content (courses, modules, lessons)
 * and provides revision history functionality.
 */
const ContentVersionSchema = new Schema({
  // Reference to the original content
  contentId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  
  // Type of content being versioned
  contentType: {
    type: String,
    enum: ['course', 'module', 'lesson', 'quiz'],
    required: true
  },
  
  // Version number (auto-incremented per content)
  versionNumber: {
    type: Number,
    required: true
  },
  
  // Snapshot of the content at this version
  contentSnapshot: {
    type: Schema.Types.Mixed,
    required: true
  },
  
  // Changes made in this version (compared to previous)
  changes: [{
    field: String,
    oldValue: Schema.Types.Mixed,
    newValue: Schema.Types.Mixed
  }],
  
  // User who created this version
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Timestamp when this version was created
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  // Optional commit message describing the changes
  commitMessage: {
    type: String,
    trim: true
  },
  
  // Tags for categorizing versions
  tags: [{
    type: String,
    trim: true
  }],
  
  // Whether this is a major version
  isMajorVersion: {
    type: Boolean,
    default: false
  },
  
  // Whether this version is published
  isPublished: {
    type: Boolean,
    default: false
  },
  
  // Timestamp when this version was published
  publishedAt: {
    type: Date
  }
});

// Compound index to ensure unique version numbers per content
ContentVersionSchema.index({ contentId: 1, versionNumber: 1 }, { unique: true });

// Index for efficient querying by content type and ID
ContentVersionSchema.index({ contentType: 1, contentId: 1 });

/**
 * Static method to create a new version
 * @param {Object} content - Content object
 * @param {String} contentType - Type of content
 * @param {Object} userId - User ID creating the version
 * @param {String} commitMessage - Optional commit message
 * @param {Boolean} isMajorVersion - Whether this is a major version
 * @param {Array} tags - Optional tags for the version
 */
ContentVersionSchema.statics.createVersion = async function(content, contentType, userId, commitMessage = '', isMajorVersion = false, tags = []) {
  // Find the latest version for this content
  const latestVersion = await this.findOne(
    { contentId: content._id, contentType },
    {},
    { sort: { versionNumber: -1 } }
  );
  
  // Determine the new version number
  const versionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;
  
  // Create a snapshot of the content
  const contentSnapshot = { ...content.toObject() };
  
  // Calculate changes if there's a previous version
  let changes = [];
  if (latestVersion) {
    changes = calculateChanges(latestVersion.contentSnapshot, contentSnapshot);
  }
  
  // Create the new version
  const newVersion = new this({
    contentId: content._id,
    contentType,
    versionNumber,
    contentSnapshot,
    changes,
    createdBy: userId,
    commitMessage,
    isMajorVersion,
    tags
  });
  
  await newVersion.save();
  return newVersion;
};

/**
 * Helper function to calculate changes between versions
 * @param {Object} oldContent - Previous content snapshot
 * @param {Object} newContent - New content snapshot
 * @returns {Array} Array of changes
 */
function caconst fieldsToIgnore = mockData.content_version_model_fieldsToIgnore; const fieldsToIgnore = ['_id', '__v', 'updatedAt', 'createdAt'];
  
  // Compare fields in new content
  Object.keys(newContent).forEach(key => {
    if (fieldsToIgnore.includes(key)) return;
    
    // If the field exists in old content and has changed
    if (oldContent.hasOwnProperty(key) && 
        JSON.stringify(oldContent[key]) !== JSON.stringify(newContent[key])) {
      changes.push({
        field: key,
        oldValue: oldContent[key],
        newValue: newContent[key]
      });
    } 
    // If it's a new field
    else if (!oldContent.hasOwnProperty(key)) {
      changes.push({
        field: key,
        oldValue: null,
        newValue: newContent[key]
      });
    }
  });
  
  // Check for deleted fields
  Object.keys(oldContent).forEach(key => {
    if (fieldsToIgnore.includes(key)) return;
    
    if (!newContent.hasOwnProperty(key)) {
      changes.push({
        field: key,
        oldValue: oldContent[key],
        newValue: null
      });
    }
  });
  
  return changes;
}

module.exports = mongoose.model('ContentVersion', ContentVersionSchema);
