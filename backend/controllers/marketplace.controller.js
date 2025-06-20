const marketplaceService = require('../services/marketplace.service');
const MarketplaceItem = require('../models/marketplaceItem.model');
const MarketplaceCategory = require('../models/marketplaceCategory.model');
const MarketplaceReview = require('../models/marketplaceReview.model');
const MarketplaceVendor = require('../models/marketplaceVendor.model');
const { validationResult } = require('express-validator');

/**
 * Unified Marketplace Controller
 * 
 * Handles all marketplace-related HTTP requests
 */
class MarketplaceController {
  
  /**
   * Get marketplace home page data
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getMarketplaceHome(req, res) {
    try {
      const [featuredItems, trendingItems, categories, stats] = await Promise.all([
        marketplaceService.getFeaturedItems(8),
        marketplaceService.getTrendingItems(8),
        marketplaceService.getCategories(true),
        marketplaceService.getMarketplaceStats()
      ]);
      
      res.json({
        success: true,
        data: {
          featured: featuredItems,
          trending: trendingItems,
          categories: categories.slice(0, 6), // Show top 6 categories
          stats
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Search marketplace items
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async searchItems(req, res) {
    try {
      const searchParams = {
        query: req.query.q || '',
        category: req.query.category || '',
        subcategory: req.query.subcategory || '',
        itemType: req.query.type || '',
        priceMin: parseFloat(req.query.price_min) || 0,
        priceMax: req.query.price_max ? parseFloat(req.query.price_max) : null,
        rating: parseFloat(req.query.rating) || 0,
        verified: req.query.verified === 'true',
        featured: req.query.featured === 'true',
        trending: req.query.trending === 'true',
        sortBy: req.query.sort || 'relevance',
        page: parseInt(req.query.page) || 1,
        limit: Math.min(parseInt(req.query.limit) || 20, 50) // Max 50 items per page
      };
      
      const results = await marketplaceService.searchItems(searchParams);
      
      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Get marketplace item details
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getItemDetails(req, res) {
    try {
      const { itemId } = req.params;
      const userId = req.user?.id;
      
      const itemDetails = await marketplaceService.getItemDetails(itemId, userId);
      
      res.json({
        success: true,
        data: itemDetails
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Create a new marketplace listing
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createListing(req, res) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }
      
      const userId = req.user.id;
      const listingData = req.body;
      
      const newListing = await marketplaceService.createListing(listingData, userId);
      
      res.status(201).json({
        success: true,
        message: 'Listing created successfully',
        data: newListing
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Update a marketplace listing
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateListing(req, res) {
    try {
      const { itemId } = req.params;
      const userId = req.user.id;
      const updateData = req.body;
      
      const updatedListing = await marketplaceService.updateListing(itemId, updateData, userId);
      
      res.json({
        success: true,
        message: 'Listing updated successfully',
        data: updatedListing
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Delete a marketplace listing
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteListing(req, res) {
    try {
      const { itemId } = req.params;
      const userId = req.user.id;
      
      await marketplaceService.deleteListing(itemId, userId);
      
      res.json({
        success: true,
        message: 'Listing deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Get marketplace categories
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCategories(req, res) {
    try {
      const includeStats = req.query.include_stats === 'true';
      const categories = await marketplaceService.getCategories(includeStats);
      
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Get items by category
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getItemsByCategory(req, res) {
    try {
      const { categorySlug } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 50);
      const sortBy = req.query.sort || 'rating';
      
      // Find category by slug
      const category = await MarketplaceCategory.findOne({ 
        slug: categorySlug, 
        status: 'active' 
      });
      
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
      
      // Search items in this category
      const searchParams = {
        category: category.name,
        sortBy,
        page,
        limit
      };
      
      const results = await marketplaceService.searchItems(searchParams);
      
      res.json({
        success: true,
        data: {
          category,
          ...results
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Get vendor listings
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getVendorListings(req, res) {
    try {
      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 50);
      const status = req.query.status || 'all';
      
      const filters = { 'vendor.id': userId };
      if (status !== 'all') {
        filters.status = status;
      }
      
      const skip = (page - 1) * limit;
      
      const [items, totalItems] = await Promise.all([
        MarketplaceItem.find(filters)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        MarketplaceItem.countDocuments(filters)
      ]);
      
      res.json({
        success: true,
        data: {
          items,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalItems / limit),
            totalItems,
            hasNext: page < Math.ceil(totalItems / limit),
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Get vendor dashboard data
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getVendorDashboard(req, res) {
    try {
      const userId = req.user.id;
      
      // Get vendor profile
      const vendor = await MarketplaceVendor.findOne({ user: userId });
      if (!vendor) {
        return res.status(404).json({
          success: false,
          message: 'Vendor profile not found'
        });
      }
      
      // Get recent listings
      const recentListings = await MarketplaceItem.find({ 'vendor.id': userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title status metrics createdAt')
        .lean();
      
      // Get recent reviews
      const recentReviews = await MarketplaceReview.find({
        item: { $in: await MarketplaceItem.find({ 'vendor.id': userId }).distinct('_id') }
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('item', 'title')
        .populate('reviewer', 'name')
        .lean();
      
      // Calculate analytics
      const analytics = await this._getVendorAnalytics(userId);
      
      res.json({
        success: true,
        data: {
          vendor,
          recentListings,
          recentReviews,
          analytics
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Create or update vendor profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateVendorProfile(req, res) {
    try {
      const userId = req.user.id;
      const profileData = req.body;
      
      let vendor = await MarketplaceVendor.findOne({ user: userId });
      
      if (!vendor) {
        // Create new vendor profile
        vendor = new MarketplaceVendor({
          user: userId,
          ...profileData
        });
      } else {
        // Update existing profile
        Object.assign(vendor, profileData);
      }
      
      await vendor.save();
      
      res.json({
        success: true,
        message: 'Vendor profile updated successfully',
        data: vendor
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Submit item review
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async submitReview(req, res) {
    try {
      const { itemId } = req.params;
      const userId = req.user.id;
      const { rating, title, content, detailedRatings } = req.body;
      
      // Check if user already reviewed this item
      const existingReview = await MarketplaceReview.findOne({
        item: itemId,
        reviewer: userId
      });
      
      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this item'
        });
      }
      
      // Verify item exists
      const item = await MarketplaceItem.findById(itemId);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }
      
      // Create review
      const review = new MarketplaceReview({
        item: itemId,
        reviewer: userId,
        rating,
        title,
        content,
        detailedRatings,
        verified: false // Would be set based on purchase verification
      });
      
      await review.save();
      
      res.status(201).json({
        success: true,
        message: 'Review submitted successfully',
        data: review
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Get item reviews
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getItemReviews(req, res) {
    try {
      const { itemId } = req.params;
      const sortBy = req.query.sort || 'helpful';
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 10, 50);
      const skip = (page - 1) * limit;
      
      const [reviews, ratingStats, totalReviews] = await Promise.all([
        MarketplaceReview.findByItem(itemId, { sortBy, limit, skip }),
        MarketplaceReview.getItemRatingStats(itemId),
        MarketplaceReview.countDocuments({ item: itemId, status: 'approved' })
      ]);
      
      res.json({
        success: true,
        data: {
          reviews,
          ratingStats,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalReviews / limit),
            totalItems: totalReviews,
            hasNext: page < Math.ceil(totalReviews / limit),
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Mark review as helpful
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async markReviewHelpful(req, res) {
    try {
      const { reviewId } = req.params;
      const userId = req.user.id;
      const { helpful } = req.body;
      
      const review = await MarketplaceReview.findById(reviewId);
      if (!review) {
        return res.status(404).json({
          success: false,
          message: 'Review not found'
        });
      }
      
      await review.markHelpful(userId, helpful);
      
      res.json({
        success: true,
        message: 'Review vote recorded successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  /**
   * Migrate certificate marketplace data
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async migrateCertificateData(req, res) {
    try {
      // This should be protected and only accessible by admins
      const results = await marketplaceService.migrateCertificateData();
      
      res.json({
        success: true,
        message: 'Certificate data migration completed',
        data: results
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
  
  // Private helper methods
  
  async _getVendorAnalytics(userId) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const [totalStats, recentStats] = await Promise.all([
      MarketplaceItem.aggregate([
        { $match: { 'vendor.id': userId } },
        {
          $group: {
            _id: null,
            totalListings: { $sum: 1 },
            totalViews: { $sum: '$metrics.views' },
            totalSales: { $sum: '$metrics.salesCount' },
            totalRevenue: { $sum: '$metrics.revenue' },
            averageRating: { $avg: '$metrics.rating' }
          }
        }
      ]),
      MarketplaceItem.aggregate([
        { 
          $match: { 
            'vendor.id': userId,
            createdAt: { $gte: thirtyDaysAgo }
          }
        },
        {
          $group: {
            _id: null,
            recentListings: { $sum: 1 },
            recentViews: { $sum: '$metrics.views' },
            recentSales: { $sum: '$metrics.salesCount' }
          }
        }
      ])
    ]);
    
    return {
      total: totalStats[0] || {
        totalListings: 0,
        totalViews: 0,
        totalSales: 0,
        totalRevenue: 0,
        averageRating: 0
      },
      recent: recentStats[0] || {
        recentListings: 0,
        recentViews: 0,
        recentSales: 0
      }
    };
  }
}

module.exports = new MarketplaceController();