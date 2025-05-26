const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const { PERMISSIONS } = require('./user.model');

/**
 * Schema for custom roles
 */
const roleSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  // Owner of this role (organization or user)
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Whether this is a system role that cannot be modified
  isSystem: {
    type: Boolean,
    default: false
  },
  // Permissions assigned to this role
  permissions: [{
    type: String,
    enum: Object.values(PERMISSIONS)
  }],
  // Role hierarchy level (higher number = more privileges)
  level: {
    type: Number,
    default: 1,
    min: 1,
    max: 100
  },
  // Whether this role can manage other roles with lower levels
  canManageRoles: {
    type: Boolean,
    default: false
  },
  // Whether this role can assign permissions it doesn't have
  canEscalatePermissions: {
    type: Boolean,
    default: false
  },
  // Scope of the role (global, organization, team, etc.)
  scope: {
    type: String,
    enum: ['global', 'organization', 'team', 'course'],
    default: 'organization'
  },
  // Metadata for additional role properties
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
roleSchema.index({ owner: 1, name: 1 }, { unique: true });
roleSchema.index({ isSystem: 1 });
roleSchema.index({ level: 1 });

// Pre-save hook to update timestamps
roleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check if role has a specific permission
roleSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission);
};

// Method to check if role has any of the specified permissions
roleSchema.methods.hasAnyPermission = function(permissions) {
  return permissions.some(permission => this.permissions.includes(permission));
};

// Method to check if role has all of the specified permissions
roleSchema.methods.hasAllPermissions = function(permissions) {
  return permissions.every(permission => this.permissions.includes(permission));
};

// Method to check if this role can manage another role
roleSchema.methods.canManage = function(otherRole) {
  if (!this.canManageRoles) return false;
  return this.level > otherRole.level;
};

const Role = mongoose.model('Role', roleSchema);

module.exports = Role;
