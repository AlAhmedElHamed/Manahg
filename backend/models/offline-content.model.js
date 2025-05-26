const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Offline Content Schema
 * 
 * Tracks content that has been packaged for offline access, including
 * download status, expiration, and access control.
 */
const OfflineContentSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  contentType: {
    type: String,
    enum: ['course', 'module', 'lesson'],
    required: true
  },
  contentId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  contentVersion: {
    type: String,
    required: true
  },
  packageSize: {
    type: Number, // Size in bytes
    required: true
  },
  downloadStatus: {
    type: String,
    enum: ['pending', 'downloading', 'completed', 'failed', 'expired'],
    default: 'pending'
  },
  downloadProgress: {
    type: Number, // Percentage (0-100)
    default: 0
  },
  downloadedAt: {
    type: Date
  },
  lastAccessedAt: {
    type: Date
  },
  expiresAt: {
    type: Date
  },
  packagePath: {
    type: String
  },
  encryptionKey: {
    type: String
  },
  contentManifest: {
    type: Object // JSON manifest of included content
  },
  syncStatus: {
    lastSyncedAt: Date,
    pendingSync: {
      type: Boolean,
      default: false
    },
    syncData: Object // Data waiting to be synced
  }
}, { timestamps: true });

// Index for efficient queries
OfflineContentSchema.index({ user: 1, course: 1 });
OfflineContentSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-deletion

/**
 * Check if the offline content has expired
 */
OfflineContentSchema.methods.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

/**
 * Update the last accessed timestamp
 */
OfflineContentSchema.methods.updateLastAccessed = async function() {
  this.lastAccessedAt = new Date();
  return this.save();
};

/**
 * Mark content as requiring synchronization
 */
OfflineContentSchema.methods.markForSync = async function(syncData) {
  this.syncStatus.pendingSync = true;
  this.syncStatus.syncData = syncData;
  return this.save();
};

/**
 * Complete synchronization
 */
OfflineContentSchema.methods.completeSynchronization = async function() {
  this.syncStatus.pendingSync = false;
  this.syncStatus.lastSyncedAt = new Date();
  this.syncStatus.syncData = null;
  return this.save();
};

const OfflineContent = mongoose.model('OfflineContent', OfflineContentSchema);

module.exports = OfflineContent;
