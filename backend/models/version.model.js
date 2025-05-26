const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for content versions
 */
const versionSchema = new Schema({
  // Reference to the content being versioned (course, lesson, etc.)
  contentId: {
    type: Schema.Types.ObjectId,
    required: true,
    refPath: 'contentType'
  },
  
  // Type of content being versioned
  contentType: {
    type: String,
    required: true,
    enum: ['Course', 'Lesson', 'Page', 'Product', 'Email', 'Template', 'Quiz', 'Form']
  },
  
  // Version number
  versionNumber: {
    type: Number,
    required: true
  },
  
  // Version name (optional)
  versionName: {
    type: String,
    trim: true
  },
  
  // Content data (snapshot of the content at this version)
  data: {
    type: Schema.Types.Mixed,
    required: true
  },
  
  // Changes from previous version
  changes: [{
    field: String,
    previousValue: Schema.Types.Mixed,
    newValue: Schema.Types.Mixed,
    type: {
      type: String,
      enum: ['add', 'update', 'delete']
    }
  }],
  
  // Metadata about the changes
  metadata: {
    // Size of the changes in bytes
    changeSize: Number,
    
    // Number of fields changed
    fieldsChanged: Number,
    
    // Summary of changes
    summary: String
  },
  
  // User who created this version
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Creation timestamp
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  // Is this the current published version?
  isPublished: {
    type: Boolean,
    default: false
  },
  
  // When was this version published?
  publishedAt: Date,
  
  // Who published this version?
  publishedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Notes about this version
  notes: String,
  
  // Tags for categorizing versions
  tags: [String],
  
  // Is this version a draft?
  isDraft: {
    type: Boolean,
    default: false
  },
  
  // Is this version a scheduled publication?
  isScheduled: {
    type: Boolean,
    default: false
  },
  
  // When is this version scheduled to be published?
  scheduledFor: Date,
  
  // Was this version created by a rollback?
  isRollback: {
    type: Boolean,
    default: false
  },
  
  // If this was a rollback, which version was it rolled back from?
  rolledBackFrom: {
    type: Number
  },
  
  // Status of this version
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'scheduled'],
    default: 'draft'
  }
});

// Create indexes
versionSchema.index({ contentId: 1, versionNumber: 1 }, { unique: true });
versionSchema.index({ contentId: 1, isPublished: 1 });
versionSchema.index({ contentType: 1 });
versionSchema.index({ createdBy: 1 });
versionSchema.index({ createdAt: 1 });
versionSchema.index({ status: 1 });

/**
 * Static method to create a new version
 */
versionSchema.statics.createVersion = async function(contentId, contentType, data, userId, previousVersion = null) {
  const Version = this;
  
  // Find the latest version number for this content
  const latestVersion = await Version.findOne({ contentId })
    .sort({ versionNumber: -1 })
    .limit(1);
  
  const versionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;
  
  // Calculate changes if there's a previous version
  let changes = [];
  let metadata = {
    changeSize: 0,
    fieldsChanged: 0,
    summary: 'Initial version'
  };
  
  if (previousVersion) {
    changes = calculateChanges(previousVersion.data, data);
    metadata = {
      changeSize: JSON.stringify(changes).length,
      fieldsChanged: changes.length,
      summary: generateChangeSummary(changes)
    };
  }
  
  // Create the new version
  const newVersion = new Version({
    contentId,
    contentType,
    versionNumber,
    data,
    changes,
    metadata,
    createdBy: userId,
    createdAt: new Date(),
    status: 'draft'
  });
  
  await newVersion.save();
  return newVersion;
};

/**
 * Static method to publish a version
 */
versionSchema.statics.publishVersion = async function(contentId, versionNumber, userId) {
  const Version = this;
  
  // Find the version to publish
  const version = await Version.findOne({ contentId, versionNumber });
  
  if (!version) {
    throw new Error('Version not found');
  }
  
  // Unpublish any currently published versions
  await Version.updateMany(
    { contentId, isPublished: true },
    { isPublished: false, status: 'archived' }
  );
  
  // Publish the requested version
  version.isPublished = true;
  version.publishedAt = new Date();
  version.publishedBy = userId;
  version.status = 'published';
  version.isDraft = false;
  version.isScheduled = false;
  
  await version.save();
  return version;
};

/**
 * Static method to schedule a version for publication
 */
versionSchema.statics.scheduleVersion = async function(contentId, versionNumber, scheduledDate, userId) {
  const Version = this;
  
  // Find the version to schedule
  const version = await Version.findOne({ contentId, versionNumber });
  
  if (!version) {
    throw new Error('Version not found');
  }
  
  // Schedule the version
  version.isScheduled = true;
  version.scheduledFor = scheduledDate;
  version.status = 'scheduled';
  
  await version.save();
  return version;
};

/**
 * Static method to rollback to a previous version
 */
versionSchema.statics.rollbackVersion = async function(contentId, versionNumber, userId) {
  const Version = this;
  
  // Find the version to rollback to
  const version = await Version.findOne({ contentId, versionNumber });
  
  if (!version) {
    throw new Error('Version not found');
  }
  
  // Create a new version based on the rollback
  const newVersion = await Version.createVersion(
    contentId,
    version.contentType,
    version.data,
    userId,
    null // No previous version for change calculation
  );
  
  // Mark it as a rollback
  newVersion.isRollback = true;
  newVersion.rolledBackFrom = versionNumber;
  newVersion.notes = `Rolled back from version ${versionNumber}`;
  
  await newVersion.save();
  return newVersion;
};

/**
 * Helper function to calculate changes between two objects
 */
function calculateChanges(oldData, newData) {
  const changes = [];
  
  // Find fields that were added or updated
  Object.keys(newData).forEach(key => {
    // If the field didn't exist before, it's an addition
    if (!(key in oldData)) {
      changes.push({
        field: key,
        previousValue: null,
        newValue: newData[key],
        type: 'add'
      });
    } 
    // If the field existed but has a different value, it's an update
    else if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
      changes.push({
        field: key,
        previousValue: oldData[key],
        newValue: newData[key],
        type: 'update'
      });
    }
  });
  
  // Find fields that were deleted
  Object.keys(oldData).forEach(key => {
    if (!(key in newData)) {
      changes.push({
        field: key,
        previousValue: oldData[key],
        newValue: null,
        type: 'delete'
      });
    }
  });
  
  return changes;
}

/**
 * Helper function to generate a summary of changes
 */
function generateChangeSummary(changes) {
  if (changes.length === 0) {
    return 'No changes';
  }
  
  const addCount = changes.filter(c => c.type === 'add').length;
  const updateCount = changes.filter(c => c.type === 'update').length;
  const deleteCount = changes.filter(c => c.type === 'delete').length;
  
  let summary = '';
  
  if (addCount > 0) {
    summary += `Added ${addCount} field${addCount > 1 ? 's' : ''}`;
  }
  
  if (updateCount > 0) {
    if (summary) summary += ', ';
    summary += `Updated ${updateCount} field${updateCount > 1 ? 's' : ''}`;
  }
  
  if (deleteCount > 0) {
    if (summary) summary += ', ';
    summary += `Deleted ${deleteCount} field${deleteCount > 1 ? 's' : ''}`;
  }
  
  return summary;
}

const Version = mongoose.model('Version', versionSchema);

module.exports = Version;
