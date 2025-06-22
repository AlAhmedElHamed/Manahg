const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const adminEcommerceController = require('../controllers/adminEcommerce.controller');
const { authenticateToken, adminOnly } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const rateLimit = require('express-rate-limit');

// Rate limiting for admin e-commerce operations
const adminEcommerceRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many admin e-commerce requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting and authentication to all routes
router.use(adminEcommerceRateLimit);
router.use(authenticateToken);
router.use(adminOnly);

/**
 * @route GET /api/admin/ecommerce/inventory
 * @desc Get inventory management data
 * @access Admin
 */
router.get('/inventory',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('category').optional().isLength({ min: 1, max: 50 }).withMessage('Category must be between 1 and 50 characters'),
    query('status').optional().isIn(['in_stock', 'low_stock', 'out_of_stock', 'discontinued']).withMessage('Invalid inventory status'),
    query('sortBy').optional().isIn(['name', 'sku', 'quantity', 'price', 'createdAt', 'updatedAt']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters'),
    query('lowStockThreshold').optional().isInt({ min: 0 }).withMessage('Low stock threshold must be a non-negative integer')
  ],
  validateRequest,
  adminEcommerceController.getInventoryManagement
);

/**
 * @route PUT /api/admin/ecommerce/inventory/:productId
 * @desc Update product inventory
 * @access Admin
 */
router.put('/inventory/:productId',
  [
    param('productId').isMongoId().withMessage('Invalid product ID format'),
    body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('sku').optional().isLength({ min: 1, max: 50 }).withMessage('SKU must be between 1 and 50 characters'),
    body('status').optional().isIn(['in_stock', 'low_stock', 'out_of_stock', 'discontinued']).withMessage('Invalid inventory status'),
    body('lowStockThreshold').optional().isInt({ min: 0 }).withMessage('Low stock threshold must be a non-negative integer'),
    body('notes').optional().isLength({ max: 500 }).withMessage('Notes must not exceed 500 characters'),
    body('adjustmentReason').optional().isIn(['restock', 'sale', 'damage', 'theft', 'correction', 'return']).withMessage('Invalid adjustment reason')
  ],
  validateRequest,
  adminEcommerceController.updateInventory
);

/**
 * @route GET /api/admin/ecommerce/fulfillment
 * @desc Get order fulfillment data
 * @access Admin
 */
router.get('/fulfillment',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']).withMessage('Invalid fulfillment status'),
    query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority level'),
    query('shippingMethod').optional().isLength({ min: 1, max: 50 }).withMessage('Shipping method must be between 1 and 50 characters'),
    query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO 8601 date'),
    query('sortBy').optional().isIn(['orderDate', 'status', 'priority', 'customerName', 'total']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminEcommerceController.getOrderFulfillment
);

/**
 * @route PUT /api/admin/ecommerce/fulfillment/:orderId
 * @desc Update order fulfillment
 * @access Admin
 */
router.put('/fulfillment/:orderId',
  [
    param('orderId').isMongoId().withMessage('Invalid order ID format'),
    body('status').optional().isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']).withMessage('Invalid fulfillment status'),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority level'),
    body('shippingMethod').optional().isLength({ min: 1, max: 50 }).withMessage('Shipping method must be between 1 and 50 characters'),
    body('trackingNumber').optional().isLength({ min: 1, max: 100 }).withMessage('Tracking number must be between 1 and 100 characters'),
    body('carrier').optional().isLength({ min: 1, max: 50 }).withMessage('Carrier must be between 1 and 50 characters'),
    body('estimatedDelivery').optional().isISO8601().withMessage('Estimated delivery must be a valid ISO 8601 date'),
    body('notes').optional().isLength({ max: 500 }).withMessage('Notes must not exceed 500 characters'),
    body('notifyCustomer').optional().isBoolean().withMessage('notifyCustomer must be a boolean')
  ],
  validateRequest,
  adminEcommerceController.updateOrderFulfillment
);

/**
 * @route GET /api/admin/ecommerce/refunds
 * @desc Get refund management data
 * @access Admin
 */
router.get('/refunds',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['pending', 'approved', 'rejected', 'processed', 'completed']).withMessage('Invalid refund status'),
    query('reason').optional().isIn(['defective', 'not_as_described', 'changed_mind', 'duplicate_order', 'unauthorized', 'other']).withMessage('Invalid refund reason'),
    query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO 8601 date'),
    query('minAmount').optional().isFloat({ min: 0 }).withMessage('Minimum amount must be a non-negative number'),
    query('maxAmount').optional().isFloat({ min: 0 }).withMessage('Maximum amount must be a non-negative number'),
    query('sortBy').optional().isIn(['requestDate', 'amount', 'status', 'customerName', 'reason']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
    query('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters')
  ],
  validateRequest,
  adminEcommerceController.getRefundManagement
);

/**
 * @route POST /api/admin/ecommerce/refunds/:refundId/process
 * @desc Process refund
 * @access Admin
 */
router.post('/refunds/:refundId/process',
  [
    param('refundId').isMongoId().withMessage('Invalid refund ID format'),
    body('action').isIn(['approve', 'reject', 'partial_approve']).withMessage('Invalid refund action'),
    body('amount').optional().isFloat({ min: 0 }).withMessage('Refund amount must be a non-negative number'),
    body('reason').optional().isLength({ min: 1, max: 500 }).withMessage('Reason must be between 1 and 500 characters'),
    body('notes').optional().isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
    body('notifyCustomer').optional().isBoolean().withMessage('notifyCustomer must be a boolean'),
    body('refundMethod').optional().isIn(['original_payment', 'store_credit', 'bank_transfer', 'check']).withMessage('Invalid refund method')
  ],
  validateRequest,
  adminEcommerceController.processRefund
);

/**
 * @route GET /api/admin/ecommerce/tax-settings
 * @desc Get tax settings
 * @access Admin
 */
router.get('/tax-settings',
  [
    query('region').optional().isLength({ min: 1, max: 50 }).withMessage('Region must be between 1 and 50 characters'),
    query('category').optional().isLength({ min: 1, max: 50 }).withMessage('Category must be between 1 and 50 characters')
  ],
  validateRequest,
  adminEcommerceController.getTaxSettings
);

/**
 * @route PUT /api/admin/ecommerce/tax-settings
 * @desc Update tax settings
 * @access Admin
 */
router.put('/tax-settings',
  [
    body('globalSettings').optional().isObject().withMessage('Global settings must be an object'),
    body('globalSettings.defaultTaxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Default tax rate must be between 0 and 100'),
    body('globalSettings.taxIncluded').optional().isBoolean().withMessage('taxIncluded must be a boolean'),
    body('regionalSettings').optional().isArray().withMessage('Regional settings must be an array'),
    body('regionalSettings.*.region').optional().isLength({ min: 1, max: 50 }).withMessage('Region must be between 1 and 50 characters'),
    body('regionalSettings.*.taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100'),
    body('categorySettings').optional().isArray().withMessage('Category settings must be an array'),
    body('categorySettings.*.category').optional().isLength({ min: 1, max: 50 }).withMessage('Category must be between 1 and 50 characters'),
    body('categorySettings.*.taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100'),
    body('exemptionRules').optional().isArray().withMessage('Exemption rules must be an array')
  ],
  validateRequest,
  adminEcommerceController.updateTaxSettings
);

/**
 * @route POST /api/admin/ecommerce/tax-settings/calculate
 * @desc Calculate tax for order
 * @access Admin
 */
router.post('/tax-settings/calculate',
  [
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.productId').isMongoId().withMessage('Invalid product ID format'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
    body('items.*.price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('items.*.category').optional().isLength({ min: 1, max: 50 }).withMessage('Category must be between 1 and 50 characters'),
    body('customer').isObject().withMessage('Customer information is required'),
    body('customer.location').isObject().withMessage('Customer location is required'),
    body('customer.location.country').isLength({ min: 2, max: 2 }).withMessage('Country must be a 2-character code'),
    body('customer.location.state').optional().isLength({ min: 1, max: 50 }).withMessage('State must be between 1 and 50 characters'),
    body('customer.type').optional().isIn(['individual', 'business', 'tax_exempt']).withMessage('Invalid customer type'),
    body('shippingAddress').optional().isObject().withMessage('Shipping address must be an object')
  ],
  validateRequest,
  adminEcommerceController.calculateTax
);

// Error handling middleware
router.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      message: 'Unauthorized access to admin e-commerce resources'
    });
  }
  
  if (error.name === 'ForbiddenError') {
    return res.status(403).json({
      message: 'Insufficient permissions for admin e-commerce operations'
    });
  }
  
  console.error('Admin E-commerce Route Error:', error);
  res.status(500).json({
    message: 'Internal server error in admin e-commerce operations',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;