const MarketplaceItem = require('../models/marketplaceItem.model');
const MarketplaceCategory = require('../models/marketplaceCategory.model');
const MarketplaceReview = require('../models/marketplaceReview.model');
const MarketplaceVendor = require('../models/marketplaceVendor.model');
const Certificate = require('../models/certificate.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');

/**
 * Unified Marketplace Service
 * 
 * Handles all marketplace operations including listings, search, categories, and vendor management
 */
class MarketplaceService {
  
  /**
   * Create a new marketplace listing
   * @param {Object} itemData - The item data
   * @param {String} userId - The vendor user ID
   * @returns {Object} Created marketplace item
   */
  async createListing(itemData, userId) {
    try {
      // Verify vendor exists and can list items
      const vendor = await MarketplaceVendor.findOne({ user: userId });
      if (!vendor) {
        throw new Error('Vendor profile not found. Please create a vendor profile first.');
      }
      
      if (!vendor.canListItems()) {
        throw new Error('Vendor account is not eligible to list items.');
      }
      
      // Verify category exists
      const category = await MarketplaceCategory.findById(itemData.categoryId);
      if (!category) {
        throw new Error('Invalid category specified.');
      }
      
      // Check if item type is allowed in this category
      if (!category.canAddItemType(itemData.itemType)) {
        throw new Error(`Item type '${itemData.itemType}' is not allowed in this category.`);
      }
      
      // Verify the referenced item exists
      await this._verifyItemReference(itemData.itemType, itemData.itemReference);
      
      // Create marketplace item
      const marketplaceItem = new MarketplaceItem({
        ...itemData,
        category: category.name,
        subcategory: category.parent ? category.name : itemData.subcategory,
        vendor: {
          id: userId,
          name: vendor.profile.displayName,
          verified: vendor.verification.status === 'verified',
          rating: vendor.stats.averageRating
        },
        status: category.moderationRequired ? 'pending_review' : 'approved'
      });
      
      const savedItem = await marketplaceItem.save();
      
      // Update vendor stats
      await vendor.updateStats();
      
      // Update category item count
      await category.incrementItemCount();
      
      return savedItem;
    } catch (error) {
      throw new Error(`Failed to create listing: ${error.message}`);
    }
  }
  
  /**
   * Update an existing marketplace listing
   * @param {String} itemId - The marketplace item ID
   * @param {Object} updateData - The update data
   * @param {String} userId - The vendor user ID
   * @returns {Object} Updated marketplace item
   */
  async updateListing(itemId, updateData, userId) {
    try {
      const item = await MarketplaceItem.findById(itemId);
      if (!item) {
        throw new Error('Marketplace item not found.');
      }
      
      // Verify ownership
      if (!item.vendor.id.equals(userId)) {
        throw new Error('You can only update your own listings.');
      }
      
      // If category is being changed, verify new category
      if (updateData.categoryId && updateData.categoryId !== item.category) {
        const newCategory = await MarketplaceCategory.findById(updateData.categoryId);
        if (!newCategory) {
          throw new Error('Invalid category specified.');
        }
        
        if (!newCategory.canAddItemType(item.itemType)) {
          throw new Error(`Item type '${item.itemType}' is not allowed in the new category.`);
        }
        
        updateData.category = newCategory.name;
        updateData.subcategory = newCategory.parent ? newCategory.name : updateData.subcategory;
      }
      
      // Update the item
      Object.assign(item, updateData);
      
      // If significant changes, require re-moderation
      const significantFields = ['title', 'description', 'pricing', 'category'];
      const hasSignificantChanges = significantFields.some(field => updateData[field]);
      
      if (hasSignificantChanges && item.status === 'approved') {
        item.status = 'pending_review';
      }
      
      const updatedItem = await item.save();
      
      return updatedItem;
    } catch (error) {
      throw new Error(`Failed to update listing: ${error.message}`);
    }
  }
  
  /**
   * Delete a marketplace listing
   * @param {String} itemId - The marketplace item ID
   * @param {String} userId - The vendor user ID
   * @returns {Boolean} Success status
   */
  async deleteListing(itemId, userId) {
    try {
      const item = await MarketplaceItem.findById(itemId);
      if (!item) {
        throw new Error('Marketplace item not found.');
      }
      
      // Verify ownership
      if (!item.vendor.id.equals(userId)) {
        throw new Error('You can only delete your own listings.');
      }
      
      // Update category item count
      const category = await MarketplaceCategory.findOne({ name: item.category });
      if (category) {
        await category.decrementItemCount();
      }
      
      // Delete the item
      await MarketplaceItem.findByIdAndDelete(itemId);
      
      // Update vendor stats
      const vendor = await MarketplaceVendor.findOne({ user: userId });
      if (vendor) {
        await vendor.updateStats();
      }
      
      return true;
    } catch (error) {
      throw new Error(`Failed to delete listing: ${error.message}`);
    }
  }
  
  /**
   * Search marketplace items
   * @param {Object} searchParams - Search parameters
   * @returns {Object} Search results with pagination
   */
  async searchItems(searchParams) {
    try {
      const {
        query = '',
        category = '',
        subcategory = '',
        itemType = '',
        priceMin = 0,
        priceMax = null,
        rating = 0,
        verified = false,
        featured = false,
        trending = false,
        sortBy = 'relevance', // relevance, rating, price_low, price_high, newest, popular
        page = 1,
        limit = 20
      } = searchParams;
      
      // Build search filters
      const filters = {
        status: 'approved',
        visibility: 'public'
      };
      
      if (category) filters.category = category;
      if (subcategory) filters.subcategory = subcategory;
      if (itemType) filters.itemType = itemType;
      if (rating > 0) filters['metrics.rating'] = { $gte: rating };
      if (verified) filters['vendor.verified'] = true;
      if (featured) filters.featured = true;
      if (trending) filters.trending = true;
      
      // Price filtering
      if (priceMin > 0 || priceMax) {
        const priceFilter = {};
        if (priceMin > 0) priceFilter.$gte = priceMin;
        if (priceMax) priceFilter.$lte = priceMax;
        filters['pricing.plans.price'] = priceFilter;
      }
      
      // Build sort query
      let sortQuery = {};
      switch (sortBy) {
        case 'rating':
          sortQuery = { 'metrics.rating': -1, 'metrics.reviewsCount': -1 };
          break;
        case 'price_low':
          sortQuery = { 'pricing.plans.price': 1 };
          break;
        case 'price_high':
          sortQuery = { 'pricing.plans.price': -1 };
          break;
        case 'newest':
          sortQuery = { createdAt: -1 };
          break;
        case 'popular':
          sortQuery = { 'metrics.installs': -1, 'metrics.views': -1 };
          break;
        default: // relevance
          sortQuery = { featured: -1, 'metrics.rating': -1, 'metrics.installs': -1 };
      }
      
      // Execute search
      let searchQuery;
      if (query) {
        searchQuery = MarketplaceItem.searchItems(query, filters);
      } else {
        searchQuery = MarketplaceItem.find(filters).sort(sortQuery);
      }
      
      // Apply pagination
      const skip = (page - 1) * limit;
      const items = await searchQuery
        .skip(skip)
        .limit(limit)
        .populate('vendor.id', 'name avatar')
        .lean();
      
      // Get total count for pagination
      const totalItems = await MarketplaceItem.countDocuments(query ? { ...filters, $text: { $search: query } } : filters);
      
      return {
        items,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          hasNext: page < Math.ceil(totalItems / limit),
          hasPrev: page > 1
        },
        filters: {
          query,
          category,
          subcategory,
          itemType,
          priceRange: [priceMin, priceMax],
          rating,
          verified,
          featured,
          trending
        }
      };
    } catch (error) {
      throw new Error(`Search failed: ${error.message}`);
    }
  }
  
  /**
   * Get marketplace item details
   * @param {String} itemId - The marketplace item ID
   * @param {String} userId - Optional user ID for personalization
   * @returns {Object} Item details with related data
   */
  async getItemDetails(itemId, userId = null) {
    try {
      const item = await MarketplaceItem.findById(itemId)
        .populate('vendor.id', 'name avatar email')
        .lean();
      
      if (!item) {
        throw new Error('Marketplace item not found.');
      }
      
      // Increment view count
      await MarketplaceItem.findByIdAndUpdate(itemId, {
        $inc: { 'metrics.views': 1 },
        'metrics.lastViewedAt': new Date()
      });
      
      // Get reviews
      const reviews = await MarketplaceReview.findByItem(itemId, {
        limit: 10,
        sortBy: 'helpful'
      });
      
      // Get rating statistics
      const ratingStats = await MarketplaceReview.getItemRatingStats(itemId);
      
      // Get vendor information
      const vendor = await MarketplaceVendor.findOne({ user: item.vendor.id })
        .select('profile stats verification social')
        .lean();
      
      // Get related items
      const relatedItems = await this._getRelatedItems(item, 6);
      
      // Check if user has purchased this item
      let hasPurchased = false;
      if (userId) {
        // This would check purchase history - implementation depends on your order system
        // hasPurchased = await this._checkUserPurchase(userId, itemId);
      }
      
      return {
        item,
        reviews,
        ratingStats,
        vendor,
        relatedItems,
        hasPurchased
      };
    } catch (error) {
      throw new Error(`Failed to get item details: ${error.message}`);
    }
  }
  
  /**
   * Get marketplace categories
   * @param {Boolean} includeStats - Whether to include item counts
   * @returns {Array} Category tree
   */
  async getCategories(includeStats = false) {
    try {
      const categories = await MarketplaceCategory.find({ status: 'active' })
        .sort({ level: 1, sortOrder: 1, name: 1 })
        .lean();
      
      // Build hierarchical structure
      const categoryMap = new Map();
      const rootCategories = [];
      
      // First pass: create map of all categories
      categories.forEach(cat => {
        categoryMap.set(cat._id.toString(), { ...cat, children: [] });
      });
      
      // Second pass: build hierarchy
      categories.forEach(cat => {
        if (cat.parent) {
          const parent = categoryMap.get(cat.parent.toString());
          if (parent) {
            parent.children.push(categoryMap.get(cat._id.toString()));
          }
        } else {
          rootCategories.push(categoryMap.get(cat._id.toString()));
        }
      });
      
      return rootCategories;
    } catch (error) {
      throw new Error(`Failed to get categories: ${error.message}`);
    }
  }
  
  /**
   * Get featured marketplace items
   * @param {Number} limit - Number of items to return
   * @returns {Array} Featured items
   */
  async getFeaturedItems(limit = 10) {
    try {
      return await MarketplaceItem.findFeatured(limit);
    } catch (error) {
      throw new Error(`Failed to get featured items: ${error.message}`);
    }
  }
  
  /**
   * Get trending marketplace items
   * @param {Number} limit - Number of items to return
   * @returns {Array} Trending items
   */
  async getTrendingItems(limit = 10) {
    try {
      return await MarketplaceItem.findTrending(limit);
    } catch (error) {
      throw new Error(`Failed to get trending items: ${error.message}`);
    }
  }
  
  /**
   * Get marketplace statistics
   * @returns {Object} Marketplace statistics
   */
  async getMarketplaceStats() {
    try {
      const [itemStats, vendorStats, categoryStats] = await Promise.all([
        this._getItemStats(),
        MarketplaceVendor.getVendorStats(),
        this._getCategoryStats()
      ]);
      
      return {
        items: itemStats,
        vendors: vendorStats,
        categories: categoryStats
      };
    } catch (error) {
      throw new Error(`Failed to get marketplace stats: ${error.message}`);
    }
  }
  
  /**
   * Migrate existing certificate marketplace data
   * @returns {Object} Migration results
   */
  async migrateCertificateData() {
    try {
      // Get all certificates that are listed in marketplace
      const certificates = await Certificate.find({ 'marketplace.listed': true });
      
      let migrated = 0;
      let errors = [];
      
      for (const cert of certificates) {
        try {
          // Check if already migrated
          const existing = await MarketplaceItem.findOne({
            itemType: 'certificate',
            itemReference: cert._id
          });
          
          if (existing) {
            continue; // Skip if already migrated
          }
          
          // Get or create vendor
          let vendor = await MarketplaceVendor.findOne({ user: cert.userId });
          if (!vendor) {
            // Create basic vendor profile
            const user = await User.findById(cert.userId);
            vendor = new MarketplaceVendor({
              user: cert.userId,
              profile: {
                companyName: user.name || 'Individual',
                displayName: user.name || 'Individual',
                description: 'Migrated certificate vendor'
              },
              business: {
                type: 'individual'
              }
            });
            await vendor.save();
          }
          
          // Create marketplace item
          const marketplaceItem = new MarketplaceItem({
            title: cert.title,
            description: cert.marketplace.description || cert.message || 'Certificate listing',
            category: 'learning_content',
            subcategory: 'certificates',
            itemType: 'certificate',
            itemReference: cert._id,
            vendor: {
              id: cert.userId,
              name: vendor.profile.displayName,
              verified: vendor.verification.status === 'verified',
              rating: vendor.stats.averageRating
            },
            pricing: {
              model: cert.marketplace.price > 0 ? 'one_time' : 'free',
              plans: [{
                name: 'Standard',
                price: cert.marketplace.price || 0,
                currency: cert.marketplace.currency || 'USD',
                billingCycle: 'one_time',
                features: ['Digital Certificate', 'Blockchain Verified']
              }]
            },
            media: {
              icon: cert.imageUrl || '/default-certificate-icon.png',
              screenshots: cert.imageUrl ? [{
                url: cert.imageUrl,
                caption: 'Certificate Preview',
                order: 1
              }] : []
            },
            metrics: {
              views: cert.marketplace.viewCount || 0,
              salesCount: cert.marketplace.salesCount || 0
            },
            status: 'approved',
            visibility: cert.marketplace.visibility || 'public',
            tags: cert.marketplace.tags || ['certificate', 'blockchain'],
            listedAt: cert.marketplace.listedDate || cert.createdAt
          });
          
          await marketplaceItem.save();
          migrated++;
          
        } catch (error) {
          errors.push({
            certificateId: cert._id,
            error: error.message
          });
        }
      }
      
      return {
        totalCertificates: certificates.length,
        migrated,
        errors
      };
    } catch (error) {
      throw new Error(`Migration failed: ${error.message}`);
    }
  }
  
  // Private helper methods
  
  async _verifyItemReference(itemType, itemReference) {
    let model;
    switch (itemType) {
      case 'certificate':
        model = Certificate;
        break;
      case 'course':
        model = Course;
        break;
      // Add other item types as needed
      default:
        throw new Error(`Unsupported item type: ${itemType}`);
    }
    
    const item = await model.findById(itemReference);
    if (!item) {
      throw new Error(`Referenced ${itemType} not found.`);
    }
    
    return item;
  }
  
  async _getRelatedItems(item, limit = 6) {
    return await MarketplaceItem.find({
      _id: { $ne: item._id },
      category: item.category,
      status: 'approved',
      visibility: 'public'
    })
    .sort({ 'metrics.rating': -1, 'metrics.installs': -1 })
    .limit(limit)
    .select('title shortDescription media pricing metrics vendor')
    .lean();
  }
  
  async _getItemStats() {
    const stats = await MarketplaceItem.aggregate([
      {
        $group: {
          _id: null,
          totalItems: { $sum: 1 },
          approvedItems: {
            $sum: {
              $cond: [{ $eq: ['$status', 'approved'] }, 1, 0]
            }
          },
          featuredItems: {
            $sum: {
              $cond: ['$featured', 1, 0]
            }
          },
          totalViews: { $sum: '$metrics.views' },
          totalSales: { $sum: '$metrics.salesCount' },
          averageRating: { $avg: '$metrics.rating' }
        }
      }
    ]);
    
    return stats[0] || {
      totalItems: 0,
      approvedItems: 0,
      featuredItems: 0,
      totalViews: 0,
      totalSales: 0,
      averageRating: 0
    };
  }
  
  async _getCategoryStats() {
    const stats = await MarketplaceCategory.aggregate([
      {
        $group: {
          _id: null,
          totalCategories: { $sum: 1 },
          activeCategories: {
            $sum: {
              $cond: [{ $eq: ['$status', 'active'] }, 1, 0]
            }
          }
        }
      }
    ]);
    
    return stats[0] || {
      totalCategories: 0,
      activeCategories: 0
    };
  }
}

module.exports = new MarketplaceService();