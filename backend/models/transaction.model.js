/**
 * Transaction Model for Manahg
 * 
 * Represents financial transactions in the platform, including certificate purchases,
 * course enrollments, and other monetary exchanges between users.
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TransactionSchema = new Schema({
  // Transaction reference number
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Type of transaction (certificate_purchase, course_enrollment, withdrawal, etc.)
  type: {
    type: String,
    required: true,
    enum: ['certificate_purchase', 'course_enrollment', 'marketplace_sale', 'payout', 'refund', 'other']
  },
  
  // User who initiated the transaction
  fromUserId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // User who received the transaction (if applicable)
  toUserId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Related item (course, certificate, etc.)
  itemId: {
    type: Schema.Types.ObjectId,
    refPath: 'itemType'
  },
  
  // Type of related item (Course, Certificate, etc.)
  itemType: {
    type: String,
    enum: ['Course', 'Certificate', 'Subscription', 'Other']
  },
  
  // Transaction amount
  amount: {
    type: Number,
    required: true
  },
  
  // Currency code (USD, EUR, etc.)
  currency: {
    type: String,
    required: true,
    default: 'USD'
  },
  
  // Payment method (credit_card, paypal, crypto, etc.)
  paymentMethod: {
    type: String,
    required: true
  },
  
  // Payment processor reference ID
  paymentProcessorId: {
    type: String
  },
  
  // Transaction status
  status: {
    type: String,
    required: true,
    enum: ['pending', 'completed', 'failed', 'refunded', 'disputed'],
    default: 'pending'
  },
  
  // Transaction metadata (JSON object with additional details)
  metadata: {
    type: Object,
    default: {}
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // For recurring transactions, reference to parent transaction
  parentTransactionId: {
    type: Schema.Types.ObjectId,
    ref: 'Transaction'
  },
  
  // Notes about the transaction
  notes: {
    type: String
  },
  
  // Invoice reference if applicable
  invoiceId: {
    type: Schema.Types.ObjectId,
    ref: 'Invoice'
  }
});

// Update the updatedAt field before saving
TransactionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Generate transaction ID before saving if not provided
TransactionSchema.pre('save', function(next) {
  if (!this.transactionId) {
    // Generate a unique transaction ID with prefix TXN followed by timestamp and random string
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.transactionId = `TXN-${timestamp}-${randomStr}`;
  }
  next();
});

// Create indexes
TransactionSchema.index({ transactionId: 1 });
TransactionSchema.index({ fromUserId: 1 });
TransactionSchema.index({ toUserId: 1 });
TransactionSchema.index({ status: 1 });
TransactionSchema.index({ createdAt: -1 });

const Transaction = mongoose.model('Transaction', TransactionSchema);

module.exports = Transaction;
