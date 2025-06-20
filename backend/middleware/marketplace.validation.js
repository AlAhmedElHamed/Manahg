const { body, param, query, validationResult } = require('express-validator');
const MarketplaceCategory = require('../models/marketplaceCategory.model');
const MarketplaceItem = require('../models/marketplaceItem.model');

/**
 * Marketplace Validation Middleware
 * 
 * Provides validation rules and custom validators for marketplace operations
 */

class MarketplaceValidation {
  
  /**
   * Handle validation errors
   */
  static handleValidationErrors(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
  
  /**
   * Validation rules for creating marketplace listings
   */
  static createListingValidation() {
    return [
      body('title')
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters')
        .trim(),
      
      body('description')
        .notEmpty()
        .withMessage('Description is required')
        .isLength({ min: 10, max: 5000 })
        .withMessage('Description must be between 10 and 5000 characters')
        .trim(),
      
      body('shortDescription')
        .optional()
        .isLength({ max: 300 })
        .withMessage('Short description must be less than 300 characters')
        .trim(),
      
      body('category')
        .notEmpty()
        .withMessage('Category is required')
        .custom(async (value) => {
          const category = await MarketplaceCategory.findOne({ 
            name: value, 
            status: 'active' 
          });
          if (!category) {
            throw new Error('Invalid category');
          }
          return true;
        }),
      
      body('subcategory')
        .optional()
        .isString()
        .trim(),
      
      body('itemType')
        .isIn(['certificate', 'integration', 'course', 'template', 'theme', 'service'])
        .withMessage('Invalid item type'),
      
      body('itemReference.id')
        .optional()
        .isMongoId()
        .withMessage('Invalid item reference ID'),
      
      body('itemReference.model')
        .optional()
        .isIn(['Certificate', 'Integration', 'Course', 'Template', 'Theme'])
        .withMessage('Invalid item reference model'),
      
      body('pricing.type')
        .isIn(['free', 'one_time', 'subscription', 'negotiable'])
        .withMessage('Invalid pricing type'),
      
      body('pricing.amount')
        .if(body('pricing.type').not().equals('free'))
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
      
      body('pricing.currency')
        .if(body('pricing.type').not().equals('free'))
        .isIn(['USD', 'EUR', 'GBP', 'CAD', 'AUD'])
        .withMessage('Invalid currency'),
      
      body('pricing.subscriptionPeriod')
        .if(body('pricing.type').equals('subscription'))
        .isIn(['monthly', 'yearly'])
        .withMessage('Invalid subscription period'),
      
      body('tags')
        .optional()
        .isArray({ min: 0, max: 10 })
        .withMessage('Tags must be an array with maximum 10 items'),
      
      body('tags.*')
        .optional()
        .isString()
        .isLength({ min: 2, max: 30 })
        .withMessage('Each tag must be between 2 and 30 characters')
        .trim(),
      
      body('media.images')
        .optional()
        .isArray({ max: 10 })
        .withMessage('Maximum 10 images allowed'),
      
      body('media.images.*.url')
        .optional()
        .isURL()
        .withMessage('Invalid image URL'),
      
      body('media.videos')
        .optional()
        .isArray({ max: 3 })
        .withMessage('Maximum 3 videos allowed'),
      
      body('media.videos.*.url')
        .optional()
        .isURL()
        .withMessage('Invalid video URL'),
      
      body('media.documents')
        .optional()
        .isArray({ max: 5 })
        .withMessage('Maximum 5 documents allowed'),
      
      body('requirements.technical')
        .optional()
        .isArray()
        .withMessage('Technical requirements must be an array'),
      
      body('requirements.skills')
        .optional()
        .isArray()
        .withMessage('Skill requirements must be an array'),
      
      body('requirements.minimumLevel')
        .optional()
        .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
        .withMessage('Invalid minimum level'),
      
      body('support.documentation')
        .optional()
        .isURL()
        .withMessage('Documentation must be a valid URL'),
      
      body('support.email')
        .optional()
        .isEmail()
        .withMessage('Support email must be valid'),
      
      body('support.responseTime')
        .optional()
        .isIn(['24h', '48h', '72h', '1week'])
        .withMessage('Invalid response time'),
      
      body('seo.metaTitle')
        .optional()
        .isLength({ max: 60 })
        .withMessage('Meta title must be less than 60 characters'),
      
      body('seo.metaDescription')
        .optional()
        .isLength({ max: 160 })
        .withMessage('Meta description must be less than 160 characters'),
      
      body('seo.keywords')
        .optional()
        .isArray({ max: 20 })
        .withMessage('Maximum 20 SEO keywords allowed'),
      
      this.handleValidationErrors
    ];
  }
  
  /**
   * Validation rules for updating marketplace listings
   */
  static updateListingValidation() {
    return [
      param('itemId')
        .isMongoId()
        .withMessage('Invalid item ID'),
      
      body('title')
        .optional()
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters')
        .trim(),
      
      body('description')
        .optional()
        .isLength({ min: 10, max: 5000 })
        .withMessage('Description must be between 10 and 5000 characters')
        .trim(),
      
      body('category')
        .optional()
        .custom(async (value) => {
          if (value) {
            const category = await MarketplaceCategory.findOne({ 
              name: value, 
              status: 'active' 
            });
            if (!category) {
              throw new Error('Invalid category');
            }
          }
          return true;
        }),
      
      body('pricing.type')
        .optional()
        .isIn(['free', 'one_time', 'subscription', 'negotiable'])
        .withMessage('Invalid pricing type'),
      
      body('pricing.amount')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
      
      body('tags')
        .optional()
        .isArray({ max: 10 })
        .withMessage('Maximum 10 tags allowed'),
      
      body('tags.*')
        .optional()
        .isString()
        .isLength({ min: 2, max: 30 })
        .withMessage('Each tag must be between 2 and 30 characters')
        .trim(),
      
      this.handleValidationErrors
    ];
  }
  
  /**
   * Validation rules for submitting reviews
   */
  static submitReviewValidation() {
    return [
      param('itemId')
        .isMongoId()
        .withMessage('Invalid item ID')
        .custom(async (value) => {
          const item = await MarketplaceItem.findById(value);
          if (!item) {
            throw new Error('Item not found');
          }
          return true;
        }),
      
      body('rating')
        .isFloat({ min: 1, max: 5 })
        .withMessage('Rating must be between 1 and 5'),
      
      body('title')
        .notEmpty()
        .withMessage('Review title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Review title must be between 3 and 200 characters')
        .trim(),
      
      body('content')
        .notEmpty()
        .withMessage('Review content is required')
        .isLength({ min: 10, max: 2000 })
        .withMessage('Review content must be between 10 and 2000 characters')
        .trim(),
      
      body('detailedRatings')
        .optional()
        .isObject()
        .withMessage('Detailed ratings must be an object'),
      
      body('detailedRatings.quality')
        .optional()
        .isFloat({ min: 1, max: 5 })
        .withMessage('Quality rating must be between 1 and 5'),
      
      body('detailedRatings.value')
        .optional()
        .isFloat({ min: 1, max: 5 })
        .withMessage('Value rating must be between 1 and 5'),
      
      body('detailedRatings.support')
        .optional()
        .isFloat({ min: 1, max: 5 })
        .withMessage('Support rating must be between 1 and 5'),
      
      body('detailedRatings.usability')
        .optional()
        .isFloat({ min: 1, max: 5 })
        .withMessage('Usability rating must be between 1 and 5'),
      
      this.handleValidationErrors
    ];
  }
  
  /**
   * Validation rules for vendor profile updates
   */
  static vendorProfileValidation() {
    return [
      body('companyName')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Company name must be between 2 and 100 characters')
        .trim(),
      
      body('description')
        .optional()
        .isLength({ min: 10, max: 1000 })
        .withMessage('Description must be between 10 and 1000 characters')
        .trim(),
      
      body('website')
        .optional()
        .isURL()
        .withMessage('Website must be a valid URL'),
      
      body('businessInfo.type')
        .optional()
        .isIn(['individual', 'company', 'organization'])
        .withMessage('Invalid business type'),
      
      body('businessInfo.registrationNumber')
        .optional()
        .isString()
        .trim(),
      
      body('businessInfo.taxId')
        .optional()
        .isString()
        .trim(),
      
      body('businessInfo.address.street')
        .optional()
        .isString()
        .isLength({ max: 200 })
        .withMessage('Street address must be less than 200 characters')
        .trim(),
      
      body('businessInfo.address.city')
        .optional()
        .isString()
        .isLength({ max: 100 })
        .withMessage('City must be less than 100 characters')
        .trim(),
      
      body('businessInfo.address.state')
        .optional()
        .isString()
        .isLength({ max: 100 })
        .withMessage('State must be less than 100 characters')
        .trim(),
      
      body('businessInfo.address.country')
        .optional()
        .isString()
        .isLength({ max: 100 })
        .withMessage('Country must be less than 100 characters')
        .trim(),
      
      body('businessInfo.address.zipCode')
        .optional()
        .isString()
        .isLength({ max: 20 })
        .withMessage('Zip code must be less than 20 characters')
        .trim(),
      
      body('socialLinks.website')
        .optional()
        .isURL()
        .withMessage('Website must be a valid URL'),
      
      body('socialLinks.twitter')
        .optional()
        .isURL()
        .withMessage('Twitter must be a valid URL'),
      
      body('socialLinks.linkedin')
        .optional()
        .isURL()
        .withMessage('LinkedIn must be a valid URL'),
      
      body('socialLinks.github')
        .optional()
        .isURL()
        .withMessage('GitHub must be a valid URL'),
      
      body('socialLinks.facebook')
        .optional()
        .isURL()
        .withMessage('Facebook must be a valid URL'),
      
      body('socialLinks.instagram')
        .optional()
        .isURL()
        .withMessage('Instagram must be a valid URL'),
      
      this.handleValidationErrors
    ];
  }
  
  /**
   * Validation rules for search queries
   */
  static searchValidation() {
    return [
      query('q')
        .optional()
        .isString()
        .isLength({ max: 200 })
        .withMessage('Search query must be less than 200 characters')
        .trim(),
      
      query('category')
        .optional()
        .isString()
        .trim(),
      
      query('subcategory')
        .optional()
        .isString()
        .trim(),
      
      query('type')
        .optional()
        .isIn(['certificate', 'integration', 'course', 'template', 'theme', 'service'])
        .withMessage('Invalid item type'),
      
      query('price_min')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Minimum price must be a positive number'),
      
      query('price_max')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Maximum price must be a positive number')
        .custom((value, { req }) => {
          if (req.query.price_min && parseFloat(value) < parseFloat(req.query.price_min)) {
            throw new Error('Maximum price must be greater than minimum price');
          }
          return true;
        }),
      
      query('rating')
        .optional()
        .isFloat({ min: 0, max: 5 })
        .withMessage('Rating must be between 0 and 5'),
      
      query('verified')
        .optional()
        .isBoolean()
        .withMessage('Verified must be a boolean'),
      
      query('featured')
        .optional()
        .isBoolean()
        .withMessage('Featured must be a boolean'),
      
      query('trending')
        .optional()
        .isBoolean()
        .withMessage('Trending must be a boolean'),
      
      query('sort')
        .optional()
        .isIn(['relevance', 'price_low', 'price_high', 'rating', 'newest', 'oldest', 'popular'])
        .withMessage('Invalid sort option'),
      
      query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
      
      query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Limit must be between 1 and 50'),
      
      this.handleValidationErrors
    ];
  }
  
  /**
   * Validation rules for MongoDB ObjectId parameters
   */
  static mongoIdValidation(paramName = 'id') {
    return [
      param(paramName)
        .isMongoId()
        .withMessage(`Invalid ${paramName}`),
      
      this.handleValidationErrors
    ];
  }
  
  /**
   * Custom validator to check if user owns the item
   */
  static async checkItemOwnership(req, res, next) {
    try {
      const { itemId } = req.params;
      const userId = req.user.id;
      
      const item = await MarketplaceItem.findById(itemId);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }
      
      if (item.vendor.id.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to modify this item'
        });
      }
      
      req.item = item;
      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error checking item ownership',
        error: error.message
      });
    }
  }
  
  /**
   * Custom validator to check if user can review the item
   */
  static async checkReviewEligibility(req, res, next) {
    try {
      const { itemId } = req.params;
      const userId = req.user.id;
      
      const item = await MarketplaceItem.findById(itemId);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }
      
      // Check if user is trying to review their own item
      if (item.vendor.id.toString() === userId.toString()) {
        return res.status(400).json({
          success: false,
          message: 'You cannot review your own item'
        });
      }
      
      // Check if user already reviewed this item
      const existingReview = await require('../models/marketplaceReview.model').findOne({
        item: itemId,
        reviewer: userId
      });
      
      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this item'
        });
      }
      
      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error checking review eligibility',
        error: error.message
      });
    }
  }
}

module.exports = MarketplaceValidation;