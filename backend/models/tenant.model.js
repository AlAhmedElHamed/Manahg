const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  domain: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'suspended'],
    default: 'pending'
  },
  plan: {
    type: String,
    enum: ['free', 'basic', 'premium', 'enterprise'],
    default: 'free'
  },
  subscriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  contactEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  contactPhone: {
    type: String,
    trim: true
  },
  adminUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  logo: {
    type: String,
    trim: true
  },
  theme: {
    primaryColor: { type: String, default: '#3f51b5' },
    secondaryColor: { type: String, default: '#f50057' },
    logoUrl: { type: String }
  },
  settings: {
    allowUserRegistration: { type: Boolean, default: true },
    maxUsers: { type: Number, default: 10 },
    maxCourses: { type: Number, default: 5 },
    maxStorageGB: { type: Number, default: 5 },
    customDomain: { type: Boolean, default: false }
  },
  billingInfo: {
    address: { type: String },
    city: { type: String },
    state: { type: String },
    zipCode: { type: String },
    country: { type: String },
    taxId: { type: String }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Add indexes for better query performance
tenantSchema.index({ domain: 1 });
tenantSchema.index({ status: 1 });
tenantSchema.index({ plan: 1 });

// Pre-save middleware to update the updatedAt field
tenantSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for tenant URL
tenantSchema.virtual('url').get(function() {
  return `https://${this.domain}`;
});

// Method to get tenant statistics
tenantSchema.methods.getStats = async function() {
  // This would be implemented to fetch related statistics
  // Such as user count, course count, etc.
  return {
    userCount: 0, // Placeholder, would be actual count
    courseCount: 0, // Placeholder, would be actual count
    storageUsed: 0 // Placeholder, would be actual usage
  };
};

const Tenant = mongoose.model('Tenant', tenantSchema);

module.exports = Tenant;
