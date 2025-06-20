const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Marketplace Review Schema
 * 
 * Handles reviews and ratings for marketplace items
 */
const marketplaceReviewSchema = new Schema({
  // Item being reviewed
  item: {
    type: Schema.Types.ObjectId,
    ref: 'MarketplaceItem',
    required: true
  },
  
  // Reviewer information
  reviewer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Review content
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  
  // Detailed ratings (optional)
  detailedRatings: {
    quality: {
      type: Number,
      min: 1,
      max: 5
    },
    easeOfUse: {
      type: Number,
      min: 1,
      max: 5
    },
    support: {
      type: Number,
      min: 1,
      max: 5
    },
    valueForMoney: {
      type: Number,
      min: 1,
      max: 5
    },
    documentation: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  
  // Review metadata
  verified: {
    type: Boolean,
    default: false // True if reviewer actually purchased/used the item
  },
  purchaseDate: Date,
  usageDuration: {
    type: String,
    enum: ['less_than_week', 'week_to_month', 'month_to_6months', 'more_than_6months']
  },
  
  // Helpfulness tracking
  helpfulVotes: {
    type: Number,
    default: 0
  },
  totalVotes: {
    type: Number,
    default: 0
  },
  votedBy: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    helpful: Boolean,
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Status and moderation
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged', 'hidden'],
    default: 'pending'
  },
  moderatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatedAt: Date,
  moderationNotes: String,
  
  // Flags and reports
  flags: [{
    reason: {
      type: String,
      enum: ['spam', 'inappropriate', 'fake', 'offensive', 'irrelevant', 'other']
    },
    description: String,
    reportedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Vendor response
  vendorResponse: {
    content: String,
    respondedAt: Date,
    respondedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Review updates
  edited: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    previousRating: Number,
    previousTitle: String,
    previousContent: String,
    editedAt: {
      type: Date,
      default: Date.now
    },
    reason: String
  }],
  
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

// Indexes
marketplaceReviewSchema.index({ item: 1, status: 1 });
marketplaceReviewSchema.index({ reviewer: 1 });
marketplaceReviewSchema.index({ rating: 1 });
marketplaceReviewSchema.index({ verified: 1 });
marketplaceReviewSchema.index({ createdAt: -1 });
marketplaceReviewSchema.index({ helpfulVotes: -1 });
marketplaceReviewSchema.index({ item: 1, reviewer: 1 }, { unique: true }); // One review per user per item

// Pre-save middleware
marketplaceReviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Post-save middleware to update item ratings
marketplaceReviewSchema.post('save', async function() {
  if (this.status === 'approved') {
    await this.constructor.updateItemRating(this.item);
  }
});

// Post-remove middleware to update item ratings
marketplaceReviewSchema.post('remove', async function() {
  await this.constructor.updateItemRating(this.item);
});

// Virtual for helpfulness percentage
marketplaceReviewSchema.virtual('helpfulnessPercentage').get(function() {
  return this.totalVotes > 0 ? Math.round((this.helpfulVotes / this.totalVotes) * 100) : 0;
});

// Virtual for average detailed rating
marketplaceReviewSchema.virtual('averageDetailedRating').get(function() {
  if (!this.detailedRatings) return null;
  
  const ratings = Object.values(this.detailedRatings).filter(r => r != null);
  if (ratings.length === 0) return null;
  
  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
});

// Static methods
marketplaceReviewSchema.statics.findByItem = function(itemId, options = {}) {
  const {
    status = 'approved',
    sortBy = 'helpful', // 'helpful', 'newest', 'oldest', 'rating_high', 'rating_low'
    limit = 20,
    skip = 0
  } = options;
  
  let sortQuery = {};
  switch (sortBy) {
    case 'helpful':
      sortQuery = { helpfulVotes: -1, createdAt: -1 };
      break;
    case 'newest':
      sortQuery = { createdAt: -1 };
      break;
    case 'oldest':
      sortQuery = { createdAt: 1 };
      break;
    case 'rating_high':
      sortQuery = { rating: -1, createdAt: -1 };
      break;
    case 'rating_low':
      sortQuery = { rating: 1, createdAt: -1 };
      break;
    default:
      sortQuery = { helpfulVotes: -1, createdAt: -1 };
  }
  
  return this.find({ item: itemId, status })
    .populate('reviewer', 'name avatar verified')
    .sort(sortQuery)
    .limit(limit)
    .skip(skip);
};

marketplaceReviewSchema.statics.getItemRatingStats = async function(itemId) {
  const stats = await this.aggregate([
    { $match: { item: mongoose.Types.ObjectId(itemId), status: 'approved' } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    },
    {
      $project: {
        _id: 0,
        averageRating: { $round: ['$averageRating', 1] },
        totalReviews: 1,
        ratingDistribution: {
          1: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 1] }
              }
            }
          },
          2: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 2] }
              }
            }
          },
          3: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 3] }
              }
            }
          },
          4: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 4] }
              }
            }
          },
          5: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 5] }
              }
            }
          }
        }
      }
    }
  ]);
  
  return stats[0] || {
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  };
};

marketplaceReviewSchema.statics.updateItemRating = async function(itemId) {
  const MarketplaceItem = mongoose.model('MarketplaceItem');
  const stats = await this.getItemRatingStats(itemId);
  
  await MarketplaceItem.findByIdAndUpdate(itemId, {
    'metrics.rating': stats.averageRating,
    'metrics.reviewsCount': stats.totalReviews
  });
  
  return stats;
};

marketplaceReviewSchema.statics.findPendingReviews = function(limit = 50) {
  return this.find({ status: 'pending' })
    .populate('item', 'title')
    .populate('reviewer', 'name email')
    .sort({ createdAt: 1 })
    .limit(limit);
};

// Instance methods
marketplaceReviewSchema.methods.markHelpful = function(userId, helpful = true) {
  // Remove existing vote from this user
  this.votedBy = this.votedBy.filter(vote => !vote.user.equals(userId));
  
  // Add new vote
  this.votedBy.push({
    user: userId,
    helpful: helpful,
    votedAt: new Date()
  });
  
  // Recalculate votes
  this.helpfulVotes = this.votedBy.filter(vote => vote.helpful).length;
  this.totalVotes = this.votedBy.length;
  
  return this.save();
};

marketplaceReviewSchema.methods.addVendorResponse = function(content, respondedBy) {
  this.vendorResponse = {
    content: content,
    respondedAt: new Date(),
    respondedBy: respondedBy
  };
  
  return this.save();
};

marketplaceReviewSchema.methods.updateReview = function(newRating, newTitle, newContent, reason = '') {
  // Save edit history
  this.editHistory.push({
    previousRating: this.rating,
    previousTitle: this.title,
    previousContent: this.content,
    editedAt: new Date(),
    reason: reason
  });
  
  // Update review
  this.rating = newRating;
  this.title = newTitle;
  this.content = newContent;
  this.edited = true;
  this.status = 'pending'; // Re-moderate edited reviews
  
  return this.save();
};

marketplaceReviewSchema.methods.flagReview = function(reason, description, reportedBy) {
  this.flags.push({
    reason: reason,
    description: description,
    reportedBy: reportedBy,
    reportedAt: new Date()
  });
  
  // Auto-hide if too many flags
  if (this.flags.length >= 3) {
    this.status = 'flagged';
  }
  
  return this.save();
};

marketplaceReviewSchema.methods.approve = function(moderatedBy, notes = '') {
  this.status = 'approved';
  this.moderatedBy = moderatedBy;
  this.moderatedAt = new Date();
  this.moderationNotes = notes;
  
  return this.save();
};

marketplaceReviewSchema.methods.reject = function(moderatedBy, notes = '') {
  this.status = 'rejected';
  this.moderatedBy = moderatedBy;
  this.moderatedAt = new Date();
  this.moderationNotes = notes;
  
  return this.save();
};

module.exports = mongoose.model('MarketplaceReview', marketplaceReviewSchema);