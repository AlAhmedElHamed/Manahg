const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for invoices
 */
const invoiceSchema = new Schema({
  invoiceNumber: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // For school/organization billing
  school: {
    type: Schema.Types.ObjectId,
    ref: 'School'
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'paid', 'overdue', 'cancelled', 'refunded', 'partially_refunded'],
    default: 'draft'
  },
  amount: {
    type: Number,
    required: true
  },
  tax: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD',
    required: true
  },
  paymentMethod: {
    type: Schema.Types.ObjectId,
    ref: 'PaymentMethod'
  },
  paymentTransaction: {
    type: Schema.Types.ObjectId,
    ref: 'PaymentTransaction'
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
    name: {
      type: String,
      required: true
    },
    description: String,
    quantity: {
      type: Number,
      default: 1
    },
    unitPrice: {
      type: Number,
      required: true
    },
    discount: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    totalPrice: {
      type: Number,
      required: true
    }
  }],
  billingAddress: {
    name: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    postal_code: String,
    country: String
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  paidDate: {
    type: Date
  },
  notes: String,
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Communication tracking
  sentToCustomer: {
    type: Boolean,
    default: false
  },
  sentDate: Date,
  remindersSent: [{
    date: Date,
    method: {
      type: String,
      enum: ['email', 'sms', 'notification'],
      default: 'email'
    }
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

// Create index for faster queries
invoiceSchema.index({ user: 1, status: 1 });
// Removed duplicate invoiceNumber index (already indexed with unique: true in schema)
invoiceSchema.index({ issueDate: -1 });
invoiceSchema.index({ dueDate: 1, status: 1 });

/**
 * Pre-save hook to generate invoice number if not provided
 */
invoiceSchema.pre('save', async function(next) {
  if (this.isNew && !this.invoiceNumber) {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    
    // Find the latest invoice to determine next number
    const latestInvoice = await this.constructor.findOne({})
      .sort({ createdAt: -1 })
      .select('invoiceNumber');
    
    let nextNumber = 1;
    if (latestInvoice && latestInvoice.invoiceNumber) {
      // Extract number from invoice number format (e.g., INV-2025-0001)
      const match = latestInvoice.invoiceNumber.match(/INV-\d{4}-(\d+)/);
      if (match && match[1]) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    
    // Format: INV-YYYY-XXXX
    this.invoiceNumber = `INV-${year}-${String(nextNumber).padStart(4, '0')}`;
  }
  
  // Calculate total amount
  if (this.isModified('amount') || this.isModified('tax') || this.isModified('discount')) {
    this.totalAmount = this.amount + this.tax - this.discount;
  }
  
  // Update timestamp
  this.updatedAt = Date.now();
  
  next();
});

const Invoice = mongoose.model('Invoice', invoiceSchema);

/**
 * Schema for receipt
 */
const receiptSchema = new Schema({
  receiptNumber: {
    type: String,
    required: true,
    unique: true
  },
  invoice: {
    type: Schema.Types.ObjectId,
    ref: 'Invoice'
  },
  transaction: {
    type: Schema.Types.ObjectId,
    ref: 'PaymentTransaction'
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String
  },
  paymentDate: {
    type: Date,
    default: Date.now
  },
  items: [{
    name: String,
    description: String,
    quantity: Number,
    price: Number
  }],
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

receiptSchema.pre('save', async function(next) {
  if (this.isNew && !this.receiptNumber) {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    
    // Find the latest receipt to determine next number
    const latestReceipt = await this.constructor.findOne({})
      .sort({ createdAt: -1 })
      .select('receiptNumber');
    
    let nextNumber = 1;
    if (latestReceipt && latestReceipt.receiptNumber) {
      // Extract number from receipt number format (e.g., REC-2025-0001)
      const match = latestReceipt.receiptNumber.match(/REC-\d{4}-(\d+)/);
      if (match && match[1]) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    
    // Format: REC-YYYY-XXXX
    this.receiptNumber = `REC-${year}-${String(nextNumber).padStart(4, '0')}`;
  }
  
  next();
});

const Receipt = mongoose.model('Receipt', receiptSchema);

module.exports = {
  Invoice,
  Receipt
};
