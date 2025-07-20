const mongoose = require('mongoose');

/**
 * Audit Log Model
 * Tracks changes to user roles and permissions
 */
const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: [
      'role_change',
      'permission_add',
      'permission_remove',
      'custom_permission_add',
      'custom_permission_remove'
    ],
    required: true
  },
  details: {
    previousRole: String,
    newRole: String,
    permission: String,
    description: String
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ user: 1, timestamp: -1 });
auditLogSchema.index({ targetUser: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

// Check if model already exists to prevent overwrite errors
module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
