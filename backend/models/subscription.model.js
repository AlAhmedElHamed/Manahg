const mongoose = require('mongoose');

/**
 * Subscription Model
 * Tracks user subscriptions to different tiers
 */
const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubscriptionTier',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'canceled', 'expired', 'past_due', 'trialing', 'unpaid'],
    default: 'active'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'paypal', 'bank_transfer', 'fawry', 'paymob', 'other'],
    required: true
  },
  paymentMethodDetails: {
    type: Object
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'annual'],
    default: 'monthly'
  },
  price: {
    type: Number,
    required: true
  },
  coupon: {
    code: { type: String },
    discountType: { type: String, enum: ['percentage', 'fixed'] },
    discountValue: { type: Number },
    originalPrice: { type: Number },
    discountedPrice: { type: Number }
  },
  currency: {
    type: String,
    default: 'USD'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  currentPeriodStart: {
    type: Date,
    default: Date.now
  },
  currentPeriodEnd: {
    type: Date,
    required: true
  },
  cancelAtPeriodEnd: {
    type: Boolean,
    default: false
  },
  canceledAt: {
    type: Date
  },
  cancelReason: {
    type: String
  },
  endedAt: {
    type: Date
  },
  trialStart: {
    type: Date
  },
  trialEnd: {
    type: Date
  },
  lastPaymentDate: {
    type: Date
  },
  nextPaymentDate: {
    type: Date
  },
  paymentIntentId: {
    type: String
  },
  subscriptionId: {
    type: String
  },
  customerId: {
    type: String
  },
  invoiceId: {
    type: String
  },
  metadata: {
    type: Object,
    default: {}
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

// Pre-save hook to update the updatedAt field
subscriptionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check if subscription is active
subscriptionSchema.methods.isActive = function() {
  return this.status === 'active' || this.status === 'trialing';
};

// Method to check if subscription is in trial period
subscriptionSchema.methods.isInTrial = function() {
  if (!this.trialEnd) return false;
  return this.status === 'trialing' && new Date() < this.trialEnd;
};

// Method to check if subscription is about to expire
subscriptionSchema.methods.isAboutToExpire = function(daysThreshold = 7) {
  if (this.status !== 'active') return false;
  const now = new Date();
  const daysUntilExpiration = Math.floor((this.currentPeriodEnd - now) / (1000 * 60 * 60 * 24));
  return daysUntilExpiration <= daysThreshold;
};

module.exports = mongoose.model('Subscription', subscriptionSchema);
