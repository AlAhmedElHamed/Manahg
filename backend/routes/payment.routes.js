const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/payment-methods
 * @desc    Get all payment methods for the current user
 * @access  Private
 */
router.get('/methods', authenticate, paymentController.getPaymentMethods);

/**
 * @route   GET /api/payment-methods/:id
 * @desc    Get a specific payment method
 * @access  Private
 */
router.get('/methods/:id', authenticate, paymentController.getPaymentMethod);

/**
 * @route   POST /api/payment-methods
 * @desc    Add a new payment method
 * @access  Private
 */
router.post('/methods', authenticate, paymentController.addPaymentMethod);

/**
 * @route   PUT /api/payment-methods/:id
 * @desc    Update a payment method
 * @access  Private
 */
router.put('/methods/:id', authenticate, paymentController.updatePaymentMethod);

/**
 * @route   DELETE /api/payment-methods/:id
 * @desc    Delete a payment method
 * @access  Private
 */
router.delete('/methods/:id', authenticate, paymentController.deletePaymentMethod);

/**
 * @route   PUT /api/payment-methods/:id/default
 * @desc    Set a payment method as default
 * @access  Private
 */
router.put('/methods/:id/default', authenticate, paymentController.setDefaultPaymentMethod);

/**
 * @route   POST /api/payment/process
 * @desc    Process a payment
 * @access  Private
 */
router.post('/process', authenticate, paymentController.processPayment);

/**
 * @route   GET /api/payment/history
 * @desc    Get payment history for the current user
 * @access  Private
 */
router.get('/history', authenticate, paymentController.getPaymentHistory);

/**
 * @route   GET /api/payment/transactions/:id
 * @desc    Get a specific transaction
 * @access  Private
 */
router.get('/transactions/:id', authenticate, paymentController.getTransaction);

module.exports = router;

