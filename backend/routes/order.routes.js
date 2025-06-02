const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/orders
 * @desc    Get all orders with filtering options
 * @access  Private
 */
router.get('/', authenticate, orderController.getOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Private
 */
router.get('/:id', authenticate, orderController.getOrder);

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Private
 */
router.post('/', authenticate, orderController.createOrder);

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status
 * @access  Private
 */
router.put('/:id/status', authenticate, orderController.updateOrderStatus);

/**
 * @route   PUT /api/orders/:id/payment-status
 * @desc    Update payment status
 * @access  Private
 */
router.put('/:id/payment-status', authenticate, orderController.updatePaymentStatus);

/**
 * @route   POST /api/orders/:id/payment
 * @desc    Process payment for an order
 * @access  Private
 */
router.post('/:id/payment', authenticate, orderController.processPayment);

/**
 * @route   PUT /api/orders/:id/fulfillment-status
 * @desc    Update fulfillment status
 * @access  Private
 */
router.put('/:id/fulfillment-status', authenticate, orderController.updateFulfillmentStatus);

/**
 * @route   POST /api/orders/:id/refund
 * @desc    Process refund for an order
 * @access  Private
 */
router.post('/:id/refund', authenticate, orderController.processRefund);

/**
 * @route   POST /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private
 */
router.post('/:id/cancel', authenticate, orderController.cancelOrder);

/**
 * @route   POST /api/orders/:id/note
 * @desc    Add note to an order
 * @access  Private
 */
router.post('/:id/note', authenticate, orderController.addNote);

/**
 * @route   GET /api/orders/stats
 * @desc    Get order statistics
 * @access  Private
 */
router.get('/stats', authenticate, orderController.getOrderStats);

module.exports = router;

