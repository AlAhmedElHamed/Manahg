const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for audit logs
 */
const auditLogSchema = new Schema({
  // User who performed the action
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Action performed
  action: {
    type: String,
    required: true,
    enum: [
      'create', 'update', 'delete', 'view', 
      'login', 'logout', 'failed_login',
      'permission_change', 'role_change',
      'invite', 'approve', 'reject', 'revoke',
      'export', 'import', 'backup', 'restore',
      'payment', 'refund', 'subscription_change',
      'settings_change', 'api_key_generate', 'api_key_revoke',
      'system_update', 'custom'
    ]
  },
  // Resource type affected
  resourceType: {
    type: String,
    required: true,
    enum: [
      'user', 'role', 'team', 'course', 'lesson',
      'product', 'order', 'payment', 'subscription',
      'media', 'content', 'funnel', 'page',
      'setting', 'integration', 'webhook',
      'affiliate', 'contact', 'message',
      'forum_topic', 'forum_post', 'api_key',
      'system', 'other'
    ]
  },
  // Resource ID affected
  resourceId: {
    type: Schema.Types.Mixed
  },
  // Description of the action
  description: {
    type: String,
    required: true
  },
  // Previous state of the resource
  previousState: {
    type: Schema.Types.Mixed
  },
  // New state of the resource
  newState: {
    type: Schema.Types.Mixed
  },
  // Changes made (diff between previous and new states)
  changes: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // IP address of the user
  ipAddress: {
    type: String
  },
  // User agent of the client
  userAgent: {
    type: String
  },
  // Success or failure status
  status: {
    type: String,
    enum: ['success', 'failure', 'warning'],
    default: 'success'
  },
  // Error message if status is failure
  errorMessage: {
    type: String
  },
  // Timestamp
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 31536000 // Auto-delete after 1 year (configurable)
  },
  // Additional metadata
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  }
});

// Create indexes for better query performance
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1 });
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ status: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
