const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  },
  quizAttemptId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QuizAttempt'
  },
  certificateId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  recipientName: {
    type: String,
    required: true
  },
  issuerName: {
    type: String,
    required: true
  },
  issuerTitle: {
    type: String
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  message: {
    type: String
  },
  templateUsed: {
    type: String,
    enum: ['default', 'professional', 'academic', 'creative', 'custom'],
    default: 'default'
  },
  certificateUrl: {
    type: String,
    required: true
  },
  pdfUrl: {
    type: String
  },
  imageUrl: {
    type: String
  },
  verificationUrl: {
    type: String
  },
  blockchainVerified: {
    type: Boolean,
    default: false
  },
  blockchainData: {
    transactionId: String,
    blockNumber: Number,
    timestamp: Date,
    network: {
      type: String,
      enum: ['ethereum', 'polygon', 'binance', 'solana', 'custom'],
      default: 'ethereum'
    },
    contractAddress: String,
    tokenId: String,
    ipfsHash: String
  },
  metadata: {
    type: Object
  },
  status: {
    type: String,
    enum: ['active', 'revoked', 'expired'],
    default: 'active'
  },
  marketplace: {
    listed: {
      type: Boolean,
      default: false
    },
    price: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR', 'GBP', 'ETH', 'MATIC', 'BNB'],
      default: 'USD'
    },
    listedDate: Date,
    transferable: {
      type: Boolean,
      default: true
    },
    visibility: {
      type: String,
      enum: ['public', 'private', 'unlisted'],
      default: 'public'
    },
    tags: [String],
    description: String,
    salesCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    },
    transferHistory: [{
      fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      price: Number,
      currency: String,
      transactionId: String,
      date: {
        type: Date,
        default: Date.now
      }
    }]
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

// Update the updatedAt field on save
certificateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Generate a unique certificate ID
certificateSchema.pre('save', function(next) {
  if (!this.certificateId) {
    // Generate a unique certificate ID with format: CF-YYYYMMDD-XXXXXX
    const date = new Date();
    const dateStr = date.getFullYear().toString() +
                   (date.getMonth() + 1).toString().padStart(2, '0') +
                   date.getDate().toString().padStart(2, '0');
    
    // Generate a random 6-digit alphanumeric string
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let randomStr = '';
    for (let i = 0; i < 6; i++) {
      randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    this.certificateId = `CF-${dateStr}-${randomStr}`;
  }
  next();
});

module.exports = mongoose.model('Certificate', certificateSchema);
