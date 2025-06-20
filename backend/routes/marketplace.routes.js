const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplace.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth'); // Assuming auth middleware exists
const upload = require('../middleware/upload'); // Assuming upload middleware exists

/**
 * Marketplace Routes
 * 
 * Defines all marketplace-related API endpoints
 */

// Public routes (no authentication required)

/**
 * @route   GET /api/marketplace
 * @desc    Get marketplace home page data
 * @access  Public
 */
router.get('/', marketplaceController.getMarketplaceHome);

/**
 * @route   GET /api/marketplace/search
 * @desc    Search marketplace items
 * @access  Public
 */
router.get('/search', [
  query('q').optional().isString().trim(),
  query('category').optional().isString().trim(),
  query('type').optional().isIn(['certificate', 'integration', 'course', 'template', 'theme', 'service']),
  query('price_min').optional().isFloat({ min: 0 }),
  query('price_max').optional().isFloat({ min: 0 }),
  query('rating').optional().isFloat({ min: 0, max: 5 }),
  query('verified').optional().isBoolean(),
  query('featured').optional().isBoolean(),
  query('trending').optional().isBoolean(),
  query('sort').optional().isIn(['relevance', 'price_low', 'price_high', 'rating', 'newest', 'oldest', 'popular']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], marketplaceController.searchItems);

/**
 * @route   GET /api/marketplace/categories
 * @desc    Get marketplace categories
 * @access  Public
 */
router.get('/categories', [
  query('include_stats').optional().isBoolean()
], marketplaceController.getCategories);

/**
 * @route   GET /api/marketplace/categories/:categorySlug
 * @desc    Get items by category
 * @access  Public
 */
router.get('/categories/:categorySlug', [
  param('categorySlug').isString().trim(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('sort').optional().isIn(['rating', 'price_low', 'price_high', 'newest', 'popular'])
], marketplaceController.getItemsByCategory);

/**
 * @route   GET /api/marketplace/items/:itemId
 * @desc    Get marketplace item details
 * @access  Public
 */
router.get('/items/:itemId', [
  param('itemId').isMongoId().withMessage('Invalid item ID')
], marketplaceController.getItemDetails);

/**
 * @route   GET /api/marketplace/items/:itemId/reviews
 * @desc    Get item reviews
 * @access  Public
 */
router.get('/items/:itemId/reviews', [
  param('itemId').isMongoId().withMessage('Invalid item ID'),
  query('sort').optional().isIn(['helpful', 'newest', 'oldest', 'rating_high', 'rating_low']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], marketplaceController.getItemReviews);

// Protected routes (authentication required)

/**
 * @route   POST /api/marketplace/items
 * @desc    Create a new marketplace listing
 * @access  Private
 */
router.post('/items', auth, [
  body('title').notEmpty().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  body('description').notEmpty().isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('category').notEmpty().isString().withMessage('Category is required'),
  body('itemType').isIn(['certificate', 'integration', 'course', 'template', 'theme', 'service']).withMessage('Invalid item type'),
  body('pricing.type').isIn(['free', 'one_time', 'subscription', 'negotiable']).withMessage('Invalid pricing type'),
  body('pricing.amount').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('pricing.currency').optional().isIn(['USD', 'EUR', 'GBP']).withMessage('Invalid currency'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('tags.*').optional().isString().trim().withMessage('Each tag must be a string'),
  body('media.images').optional().isArray().withMessage('Images must be an array'),
  body('media.videos').optional().isArray().withMessage('Videos must be an array'),
  body('requirements.technical').optional().isArray().withMessage('Technical requirements must be an array'),
  body('requirements.skills').optional().isArray().withMessage('Skill requirements must be an array')
], marketplaceController.createListing);

/**
 * @route   PUT /api/marketplace/items/:itemId
 * @desc    Update a marketplace listing
 * @access  Private
 */
router.put('/items/:itemId', auth, [
  param('itemId').isMongoId().withMessage('Invalid item ID'),
  body('title').optional().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  body('description').optional().isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('category').optional().isString().withMessage('Category must be a string'),
  body('pricing.type').optional().isIn(['free', 'one_time', 'subscription', 'negotiable']).withMessage('Invalid pricing type'),
  body('pricing.amount').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('tags.*').optional().isString().trim().withMessage('Each tag must be a string')
], marketplaceController.updateListing);

/**
 * @route   DELETE /api/marketplace/items/:itemId
 * @desc    Delete a marketplace listing
 * @access  Private
 */
router.delete('/items/:itemId', auth, [
  param('itemId').isMongoId().withMessage('Invalid item ID')
], marketplaceController.deleteListing);

/**
 * @route   POST /api/marketplace/items/:itemId/reviews
 * @desc    Submit a review for an item
 * @access  Private
 */
router.post('/items/:itemId/reviews', auth, [
  param('itemId').isMongoId().withMessage('Invalid item ID'),
  body('rating').isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title').notEmpty().isLength({ min: 3, max: 200 }).withMessage('Review title must be between 3 and 200 characters'),
  body('content').notEmpty().isLength({ min: 10, max: 2000 }).withMessage('Review content must be between 10 and 2000 characters'),
  body('detailedRatings').optional().isObject().withMessage('Detailed ratings must be an object'),
  body('detailedRatings.quality').optional().isFloat({ min: 1, max: 5 }).withMessage('Quality rating must be between 1 and 5'),
  body('detailedRatings.value').optional().isFloat({ min: 1, max: 5 }).withMessage('Value rating must be between 1 and 5'),
  body('detailedRatings.support').optional().isFloat({ min: 1, max: 5 }).withMessage('Support rating must be between 1 and 5'),
  body('detailedRatings.usability').optional().isFloat({ min: 1, max: 5 }).withMessage('Usability rating must be between 1 and 5')
], marketplaceController.submitReview);

/**
 * @route   POST /api/marketplace/reviews/:reviewId/helpful
 * @desc    Mark a review as helpful or not helpful
 * @access  Private
 */
router.post('/reviews/:reviewId/helpful', auth, [
  param('reviewId').isMongoId().withMessage('Invalid review ID'),
  body('helpful').isBoolean().withMessage('Helpful must be a boolean value')
], marketplaceController.markReviewHelpful);

// Vendor routes

/**
 * @route   GET /api/marketplace/vendor/dashboard
 * @desc    Get vendor dashboard data
 * @access  Private
 */
router.get('/vendor/dashboard', auth, marketplaceController.getVendorDashboard);

/**
 * @route   GET /api/marketplace/vendor/listings
 * @desc    Get vendor's marketplace listings
 * @access  Private
 */
router.get('/vendor/listings', auth, [
  query('status').optional().isIn(['all', 'active', 'inactive', 'pending', 'rejected']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], marketplaceController.getVendorListings);

/**
 * @route   PUT /api/marketplace/vendor/profile
 * @desc    Create or update vendor profile
 * @access  Private
 */
router.put('/vendor/profile', auth, [
  body('companyName').optional().isLength({ min: 2, max: 100 }).withMessage('Company name must be between 2 and 100 characters'),
  body('description').optional().isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters'),
  body('website').optional().isURL().withMessage('Website must be a valid URL'),
  body('businessInfo.type').optional().isIn(['individual', 'company', 'organization']).withMessage('Invalid business type'),
  body('businessInfo.registrationNumber').optional().isString().trim(),
  body('businessInfo.taxId').optional().isString().trim(),
  body('businessInfo.address.street').optional().isString().trim(),
  body('businessInfo.address.city').optional().isString().trim(),
  body('businessInfo.address.state').optional().isString().trim(),
  body('businessInfo.address.country').optional().isString().trim(),
  body('businessInfo.address.zipCode').optional().isString().trim(),
  body('socialLinks.website').optional().isURL().withMessage('Website must be a valid URL'),
  body('socialLinks.twitter').optional().isURL().withMessage('Twitter must be a valid URL'),
  body('socialLinks.linkedin').optional().isURL().withMessage('LinkedIn must be a valid URL'),
  body('socialLinks.github').optional().isURL().withMessage('GitHub must be a valid URL')
], marketplaceController.updateVendorProfile);

// Admin routes (additional middleware for admin access would be needed)

/**
 * @route   POST /api/marketplace/admin/migrate-certificates
 * @desc    Migrate certificate marketplace data to unified structure
 * @access  Admin
 */
router.post('/admin/migrate-certificates', auth, /* adminAuth middleware would go here */ marketplaceController.migrateCertificateData);

// File upload routes

/**
 * @route   POST /api/marketplace/upload/images
 * @desc    Upload marketplace item images
 * @access  Private
 */
router.post('/upload/images', auth, upload.array('images', 10), (req, res) => {
  try {
    const uploadedFiles = req.files.map(file => ({
      url: file.location || `/uploads/${file.filename}`,
      filename: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));
    
    res.json({
      success: true,
      message: 'Images uploaded successfully',
      data: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Image upload failed',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/marketplace/upload/videos
 * @desc    Upload marketplace item videos
 * @access  Private
 */
router.post('/upload/videos', auth, upload.array('videos', 3), (req, res) => {
  try {
    const uploadedFiles = req.files.map(file => ({
      url: file.location || `/uploads/${file.filename}`,
      filename: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));
    
    res.json({
      success: true,
      message: 'Videos uploaded successfully',
      data: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Video upload failed',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/marketplace/upload/documents
 * @desc    Upload marketplace item documents
 * @access  Private
 */
router.post('/upload/documents', auth, upload.array('documents', 5), (req, res) => {
  try {
    const uploadedFiles = req.files.map(file => ({
      url: file.location || `/uploads/${file.filename}`,
      filename: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));
    
    res.json({
      success: true,
      message: 'Documents uploaded successfully',
      data: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Document upload failed',
      error: error.message
    });
  }
});

// Error handling middleware for this router
router.use((error, req, res, next) => {
  console.error('Marketplace route error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;