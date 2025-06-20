const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Marketplace Category Schema
 * 
 * Supports hierarchical category structure for organizing marketplace items
 */
const marketplaceCategorySchema = new Schema({
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  
  // Hierarchy
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'MarketplaceCategory',
    default: null
  },
  level: {
    type: Number,
    default: 0,
    min: 0,
    max: 3 // Maximum 4 levels (0, 1, 2, 3)
  },
  path: {
    type: String,
    required: true,
    unique: true
  },
  
  // Display Properties
  icon: {
    type: String,
    default: 'folder'
  },
  color: {
    type: String,
    default: '#6B7280'
  },
  image: String,
  
  // SEO and URL
  slug: {
    type: String,
    required: true,
    unique: true
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  
  // Status and Visibility
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  },
  
  // Ordering and Display
  sortOrder: {
    type: Number,
    default: 0
  },
  showInNavigation: {
    type: Boolean,
    default: true
  },
  
  // Statistics
  itemCount: {
    type: Number,
    default: 0
  },
  totalItemCount: {
    type: Number,
    default: 0 // Includes items in subcategories
  },
  
  // Configuration
  allowedItemTypes: [{
    type: String,
    enum: ['certificate', 'course', 'template', 'integration', 'theme', 'service', 'learning_path', 'media_asset', 'branding_kit']
  }],
  
  // Moderation
  moderationRequired: {
    type: Boolean,
    default: true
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

// Indexes
marketplaceCategorySchema.index({ parent: 1, sortOrder: 1 });
marketplaceCategorySchema.index({ level: 1, status: 1 });
marketplaceCategorySchema.index({ path: 1 });
marketplaceCategorySchema.index({ slug: 1 });
marketplaceCategorySchema.index({ featured: 1, sortOrder: 1 });

// Pre-save middleware
marketplaceCategorySchema.pre('save', async function(next) {
  this.updatedAt = Date.now();
  
  // Generate slug if not provided
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 50);
  }
  
  // Set level and path based on parent
  if (this.parent) {
    const parent = await this.constructor.findById(this.parent);
    if (parent) {
      this.level = parent.level + 1;
      this.path = `${parent.path}/${this.slug}`;
    }
  } else {
    this.level = 0;
    this.path = this.slug;
  }
  
  next();
});

// Post-save middleware to update parent item counts
marketplaceCategorySchema.post('save', async function() {
  if (this.parent) {
    await this.constructor.updateItemCounts(this.parent);
  }
});

// Virtual for full name (includes parent names)
marketplaceCategorySchema.virtual('fullName').get(function() {
  return this.path.split('/').join(' > ');
});

// Virtual for breadcrumbs
marketplaceCategorySchema.virtual('breadcrumbs').get(function() {
  return this.path.split('/').map((slug, index, array) => ({
    name: slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    slug: array.slice(0, index + 1).join('/'),
    isLast: index === array.length - 1
  }));
});

// Static methods
marketplaceCategorySchema.statics.findRootCategories = function() {
  return this.find({ parent: null, status: 'active' })
    .sort({ featured: -1, sortOrder: 1, name: 1 });
};

marketplaceCategorySchema.statics.findByParent = function(parentId) {
  return this.find({ parent: parentId, status: 'active' })
    .sort({ sortOrder: 1, name: 1 });
};

marketplaceCategorySchema.statics.findByPath = function(path) {
  return this.findOne({ path, status: 'active' });
};

marketplaceCategorySchema.statics.findWithChildren = function(categoryId) {
  return this.aggregate([
    { $match: { _id: mongoose.Types.ObjectId(categoryId) } },
    {
      $graphLookup: {
        from: 'marketplacecategories',
        startWith: '$_id',
        connectFromField: '_id',
        connectToField: 'parent',
        as: 'children',
        maxDepth: 3
      }
    }
  ]);
};

marketplaceCategorySchema.statics.buildCategoryTree = function() {
  return this.aggregate([
    { $match: { status: 'active' } },
    { $sort: { level: 1, sortOrder: 1, name: 1 } },
    {
      $group: {
        _id: '$parent',
        categories: {
          $push: {
            _id: '$_id',
            name: '$name',
            slug: '$slug',
            icon: '$icon',
            color: '$color',
            level: '$level',
            itemCount: '$itemCount',
            featured: '$featured'
          }
        }
      }
    }
  ]);
};

marketplaceCategorySchema.statics.updateItemCounts = async function(categoryId) {
  const MarketplaceItem = mongoose.model('MarketplaceItem');
  
  // Count direct items in this category
  const directCount = await MarketplaceItem.countDocuments({
    'category._id': categoryId,
    status: 'approved',
    visibility: 'public'
  });
  
  // Get all subcategories
  const subcategories = await this.find({ parent: categoryId });
  
  // Count items in subcategories recursively
  let totalCount = directCount;
  for (const subcat of subcategories) {
    const subcatCount = await this.updateItemCounts(subcat._id);
    totalCount += subcatCount;
  }
  
  // Update the category
  await this.findByIdAndUpdate(categoryId, {
    itemCount: directCount,
    totalItemCount: totalCount
  });
  
  return totalCount;
};

// Instance methods
marketplaceCategorySchema.methods.getAncestors = async function() {
  const ancestors = [];
  let current = this;
  
  while (current.parent) {
    current = await this.constructor.findById(current.parent);
    if (current) {
      ancestors.unshift(current);
    } else {
      break;
    }
  }
  
  return ancestors;
};

marketplaceCategorySchema.methods.getDescendants = async function() {
  const result = await this.constructor.findWithChildren(this._id);
  return result[0]?.children || [];
};

marketplaceCategorySchema.methods.canAddItemType = function(itemType) {
  return this.allowedItemTypes.length === 0 || this.allowedItemTypes.includes(itemType);
};

marketplaceCategorySchema.methods.incrementItemCount = function() {
  this.itemCount += 1;
  this.totalItemCount += 1;
  return this.save();
};

marketplaceCategorySchema.methods.decrementItemCount = function() {
  this.itemCount = Math.max(0, this.itemCount - 1);
  this.totalItemCount = Math.max(0, this.totalItemCount - 1);
  return this.save();
};

module.exports = mongoose.model('MarketplaceCategory', marketplaceCategorySchema);