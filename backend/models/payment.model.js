const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for payment methods
 */
const paymentMethodSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['card', 'paypal', 'bank_transfer', 'crypto', 'fawry', 'paymob', 'other'],
    required: true
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  // Card specific details
  card: {
    brand: String,
    last4: String,
    expMonth: Number,
    expYear: Number,
    cardholderName: String,
    fingerprint: String // For duplicate detection
  },
  // PayPal specific details
  paypal: {
    email: String
  },
  // Bank transfer specific details
  bankTransfer: {
    accountName: String,
    accountNumber: String,
    routingNumber: String,
    bankName: String,
    swift: String
  },
  // Crypto specific details
  crypto: {
    walletType: String,
    walletAddress: String
  },
  // Fawry specific details
  fawry: {
    customerMobile: String,
    customerEmail: String,
    customerName: String
  },
  // Paymob specific details
  paymob: {
    customerEmail: String,
    customerPhone: String,
    customerName: String,
    integrationId: String
  },
  // External payment gateway reference
  gatewayId: String,
  gatewayPaymentMethodId: String,
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  deletedAt: {
    type: Date,
    default: null
  }
});

// Create a compound index to ensure only one default method per user
paymentMethodSchema.index({ user: 1, isDefault: 1 }, { 
  unique: true, 
  partialFilterExpression: { isDefault: true, deletedAt: null } 
});

/**
 * Schema for payment transactions
 */
const paymentTransactionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    required: true,
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: Schema.Types.ObjectId,
    ref: 'PaymentMethod'
  },
  paymentGateway: {
    type: String,
    enum: ['stripe', 'paypal', 'fawry', 'paymob'],
    default: 'fawry'
  },
  paymentType: {
    type: String,
    enum: ['one_time', 'subscription', 'installment'],
    required: true
  },
  description: {
    type: String
  },
  items: [{
    type: {
      type: String,
      enum: ['course', 'subscription', 'product', 'service'],
      required: true
    },
    itemId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    name: String,
    description: String,
    quantity: {
      type: Number,
      default: 1
    },
    unitPrice: Number,
    totalPrice: Number
  }],
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  gatewayTransactionId: String,
  gatewayResponse: Schema.Types.Mixed,
  refundedAmount: {
    type: Number,
    default: 0
  },
  refunds: [{
    amount: Number,
    reason: String,
    status: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    gatewayRefundId: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const PaymentMethod = mongoose.model('PaymentMethod', paymentMethodSchema);
const PaymentTransaction = mongoose.model('PaymentTransaction', paymentTransactionSchema);

module.exports = {
  PaymentMethod,
  PaymentTransaction
};
