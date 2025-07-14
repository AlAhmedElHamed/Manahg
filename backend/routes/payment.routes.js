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

/**
 * @route   POST /api/payment/confirm
 * @desc    Confirm a payment intent
 * @access  Private
 */
router.post('/confirm', authenticate, paymentController.confirmPayment);

/**
 * @route   POST /api/payment/refund/:transactionId
 * @desc    Process a refund for a transaction
 * @access  Private
 */
router.post('/refund/:transactionId', authenticate, paymentController.processRefund);

/**
 * @route   POST /api/payment/subscription
 * @desc    Create a subscription
 * @access  Private
 */
router.post('/subscription', authenticate, paymentController.createSubscription);

/**
 * @route   POST /api/payment/one-click
 * @desc    Process a one-click payment for returning customers
 * @access  Private
 */
router.post('/one-click', authenticate, paymentController.oneClickPayment);

/**
 * @route   GET /api/payment/one-click/eligibility
 * @desc    Check if user is eligible for one-click payments
 * @access  Private
 */
router.get('/one-click/eligibility', authenticate, paymentController.checkOneClickEligibility);

/**
 * @route   POST /api/payment/success
 * @desc    Handle payment success for funnel transactions
 * @access  Private (optional - can work with guest transactions)
 */
router.post('/success', paymentController.handlePaymentSuccess);

/**
 * @route   POST /api/payment/failure
 * @desc    Handle payment failure for funnel transactions
 * @access  Private (optional - can work with guest transactions)
 */
router.post('/failure', paymentController.handlePaymentFailure);

/**
 * @route   GET /api/payment/analytics/conversion
 * @desc    Get funnel conversion analytics
 * @access  Private
 */
router.get('/analytics/conversion', paymentController.getFunnelConversionAnalytics);

/**
 * @route   GET /api/payment/analytics/abandonment
 * @desc    Get payment abandonment analytics
 * @access  Private
 */
router.get('/analytics/abandonment', paymentController.getPaymentAbandonmentAnalytics);

/**
 * @route   GET /api/payment/analytics/payment-methods
 * @desc    Get payment method analytics
 * @access  Private
 */
router.get('/analytics/payment-methods', paymentController.getPaymentMethodAnalytics);

/**
 * @route   GET /api/payment/analytics/revenue-attribution
 * @desc    Get revenue attribution analytics
 * @access  Private
 */
router.get('/analytics/revenue-attribution', paymentController.getRevenueAttributionAnalytics);

/**
 * @route   POST /api/payment/fawry/process
 * @desc    Process a payment through Fawry gateway
 * @access  Private
 */
router.post('/fawry/process', authenticate, paymentController.processFawryPayment);

/**
 * @route   GET /api/payment/fawry/status/:referenceNumber
 * @desc    Check Fawry payment status
 * @access  Private
 */
router.get('/fawry/status/:referenceNumber', authenticate, paymentController.getFawryPaymentStatus);

/**
 * @route   POST /api/payment/fawry/webhook
 * @desc    Handle Fawry webhook notifications
 * @access  Public
 */
router.post('/fawry/webhook', paymentController.handleFawryWebhook);

/**
 * @route   POST /api/payment/paymob/process
 * @desc    Process a payment through Paymob gateway
 * @access  Private
 */
router.post('/paymob/process', authenticate, paymentController.processPaymobPayment);

/**
 * @route   GET /api/payment/paymob/status/:transactionId
 * @desc    Check Paymob payment status
 * @access  Private
 */
router.get('/paymob/status/:transactionId', authenticate, paymentController.getPaymobPaymentStatus);

/**
 * @route   POST /api/payment/paymob/webhook
 * @desc    Handle Paymob webhook notifications
 * @access  Public
 */
router.post('/paymob/webhook', paymentController.handlePaymobWebhook);

module.exports = router;

