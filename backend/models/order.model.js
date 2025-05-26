const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for order items
 */
const orderItemSchema = new Schema({
  // Item type (course, bundle, subscription, product)
  type: {
    type: String,
    enum: ['course', 'bundle', 'subscription', 'product'],
    required: true
  },
  // Reference to the item
  itemId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  // Item name
  name: {
    type: String,
    required: true
  },
  // Item description
  description: String,
  // Item price at time of purchase
  price: {
    type: Number,
    required: true
  },
  // Quantity
  quantity: {
    type: Number,
    default: 1,
    min: 1
  },
  // Subtotal for this item (price * quantity)
  subtotal: {
    type: Number,
    required: true
  },
  // Discount applied to this item
  discount: {
    type: Number,
    default: 0
  },
  // Tax applied to this item
  tax: {
    type: Number,
    default: 0
  },
  // Total for this item (subtotal - discount + tax)
  total: {
    type: Number,
    required: true
  },
  // Item metadata
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  }
});

/**
 * Schema for orders
 */
const orderSchema = new Schema({
  // Order number (auto-generated)
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  // User who placed the order
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Order status
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded', 'cancelled'],
    default: 'pending'
  },
  // Payment status
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  // Fulfillment status
  fulfillmentStatus: {
    type: String,
    enum: ['unfulfilled', 'partially_fulfilled', 'fulfilled', 'cancelled'],
    default: 'unfulfilled'
  },
  // Currency
  currency: {
    type: String,
    default: 'USD'
  },
  // Order items
  items: [orderItemSchema],
  // Order subtotal (sum of all item subtotals)
  subtotal: {
    type: Number,
    required: true
  },
  // Total discount
  discount: {
    type: Number,
    default: 0
  },
  // Discount details
  discountDetails: {
    code: String,
    type: {
      type: String,
      enum: ['percentage', 'fixed_amount', 'free_item']
    },
    value: Number,
    description: String
  },
  // Total tax
  tax: {
    type: Number,
    default: 0
  },
  // Tax details
  taxDetails: {
    rate: Number,
    country: String,
    state: String,
    taxId: String
  },
  // Shipping cost
  shipping: {
    type: Number,
    default: 0
  },
  // Order total (subtotal - discount + tax + shipping)
  total: {
    type: Number,
    required: true
  },
  // Payment details
  payment: {
    method: {
      type: String,
      enum: ['credit_card', 'paypal', 'bank_transfer', 'crypto', 'other'],
      required: true
    },
    paymentMethodId: {
      type: Schema.Types.ObjectId,
      ref: 'PaymentMethod'
    },
    transactionId: {
      type: Schema.Types.ObjectId,
      ref: 'PaymentTransaction'
    },
    gatewayTransactionId: String,
    paidAt: Date
  },
  // Billing address
  billingAddress: {
    name: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    phone: String,
    email: String
  },
  // Customer notes
  customerNotes: String,
  // Internal notes
  internalNotes: String,
  // Refund details
  refunds: [{
    amount: {
      type: Number,
      required: true
    },
    reason: String,
    transactionId: String,
    refundedAt: {
      type: Date,
      default: Date.now
    },
    refundedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  // Fulfillment details
  fulfillments: [{
    items: [{
      itemId: {
        type: Schema.Types.ObjectId,
        required: true
      },
      type: {
        type: String,
        required: true
      },
      name: String,
      quantity: Number
    }],
    status: {
      type: String,
      enum: ['pending', 'success', 'failed'],
      default: 'pending'
    },
    fulfillmentMethod: {
      type: String,
      enum: ['automatic', 'manual'],
      default: 'automatic'
    },
    metadata: {
      type: Map,
      of: Schema.Types.Mixed
    },
    fulfilledAt: {
      type: Date,
      default: Date.now
    },
    fulfilledBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  // Order metadata
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // IP address
  ipAddress: String,
  // User agent
  userAgent: String,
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

// Pre-save hook to generate order number if not provided
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const currentDate = new Date();
    const year = currentDate.getFullYear().toString().substr(-2);
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    
    // Find the latest order to determine next number
    const latestOrder = await this.constructor.findOne({})
      .sort({ createdAt: -1 })
      .select('orderNumber');
    
    let nextNumber = 1;
    if (latestOrder && latestOrder.orderNumber) {
      // Extract number from order number format (e.g., ORD-230526-0001)
      const match = latestOrder.orderNumber.match(/ORD-\d{6}-(\d+)/);
      if (match && match[1]) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    
    // Format: ORD-YYMMDD-XXXX
    this.orderNumber = `ORD-${year}${month}${day}-${String(nextNumber).padStart(4, '0')}`;
  }
  
  // Update timestamp
  this.updatedAt = Date.now();
  
  next();
});

// Calculate totals before saving
orderSchema.pre('save', function(next) {
  // Calculate item totals
  this.items.forEach(item => {
    item.subtotal = item.price * item.quantity;
    item.total = item.subtotal - item.discount + item.tax;
  });
  
  // Calculate order subtotal
  this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  
  // Calculate order total
  this.total = this.subtotal - this.discount + this.tax + this.shipping;
  
  next();
});

// Create indexes for better query performance
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ fulfillmentStatus: 1 });
orderSchema.index({ 'payment.transactionId': 1 });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
