const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for team member roles
 */
const teamMemberSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: Schema.Types.ObjectId,
    ref: 'Role'
  },
  // Custom permissions that override role permissions
  customPermissions: {
    granted: [{
      type: String
    }],
    denied: [{
      type: String
    }]
  },
  // Member status
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'declined'],
    default: 'pending'
  },
  // Invitation details
  invitation: {
    token: String,
    expiresAt: Date,
    sentAt: Date,
    sentBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  // Access scope (what resources this member can access)
  accessScope: {
    type: String,
    enum: ['all', 'assigned', 'limited'],
    default: 'assigned'
  },
  // Specific resources this member can access
  accessibleResources: [{
    resourceType: {
      type: String,
      enum: ['course', 'product', 'funnel', 'media', 'analytics']
    },
    resourceId: Schema.Types.ObjectId
  }],
  // Timestamps
  joinedAt: {
    type: Date
  },
  lastActiveAt: {
    type: Date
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

/**
 * Schema for teams
 */
const teamSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  // Owner of the team
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Team members
  members: [teamMemberSchema],
  // Team settings
  settings: {
    // Default role for new members
    defaultRole: {
      type: Schema.Types.ObjectId,
      ref: 'Role'
    },
    // Whether members can invite others
    membersCanInvite: {
      type: Boolean,
      default: false
    },
    // Whether members can see each other
    membersVisible: {
      type: Boolean,
      default: true
    },
    // Whether to require approval for new members
    requireApproval: {
      type: Boolean,
      default: true
    }
  },
  // Team resources
  resources: {
    courses: [{
      type: Schema.Types.ObjectId,
      ref: 'Course'
    }],
    products: [{
      type: Schema.Types.ObjectId,
      ref: 'Product'
    }],
    funnels: [{
      type: Schema.Types.ObjectId,
      ref: 'Funnel'
    }]
  },
  // Team stats
  stats: {
    activeMemberCount: {
      type: Number,
      default: 0
    },
    totalMemberCount: {
      type: Number,
      default: 0
    },
    resourceCount: {
      type: Number,
      default: 0
    },
    lastActivityAt: Date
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
teamSchema.index({ owner: 1 });
teamSchema.index({ 'members.user': 1 });
teamSchema.index({ 'resources.courses': 1 });
teamSchema.index({ 'resources.products': 1 });
teamSchema.index({ 'resources.funnels': 1 });

// Pre-save hook to update timestamps and stats
teamSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Update stats
  const activeMembers = this.members.filter(member => member.status === 'active');
  this.stats.activeMemberCount = activeMembers.length;
  this.stats.totalMemberCount = this.members.length;
  
  // Count resources
  const courseCount = this.resources.courses ? this.resources.courses.length : 0;
  const productCount = this.resources.products ? this.resources.products.length : 0;
  const funnelCount = this.resources.funnels ? this.resources.funnels.length : 0;
  this.stats.resourceCount = courseCount + productCount + funnelCount;
  
  next();
});

// Method to check if a user is a member of the team
teamSchema.methods.isMember = function(userId) {
  return this.members.some(member => 
    member.user.toString() === userId.toString() && 
    member.status === 'active'
  );
};

// Method to check if a user is the owner of the team
teamSchema.methods.isOwner = function(userId) {
  return this.owner.toString() === userId.toString();
};

// Method to get a team member
teamSchema.methods.getMember = function(userId) {
  return this.members.find(member => member.user.toString() === userId.toString());
};

// Method to check if a user has a specific permission in the team
teamSchema.methods.hasPermission = async function(userId, permission) {
  const member = this.getMember(userId);
  
  // If not a member or inactive, no permissions
  if (!member || member.status !== 'active') return false;
  
  // Team owner has all permissions
  if (this.isOwner(userId)) return true;
  
  // Check custom permissions first
  if (member.customPermissions) {
    if (member.customPermissions.denied.includes(permission)) return false;
    if (member.customPermissions.granted.includes(permission)) return true;
  }
  
  // Check role permissions
  if (member.role) {
    const Role = mongoose.model('Role');
    const role = await Role.findById(member.role);
    if (role && role.hasPermission(permission)) return true;
  }
  
  return false;
};

const Team = mongoose.model('Team', teamSchema);

module.exports = Team;
