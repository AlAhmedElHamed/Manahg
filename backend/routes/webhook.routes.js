const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhook.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/webhooks
 * @desc    Get all webhooks for a user
 * @access  Private
 */
router.get('/', auth, webhookController.getWebhooks);

/**
 * @route   GET /api/webhooks/:id
 * @desc    Get a webhook by ID
 * @access  Private
 */
router.get('/:id', auth, webhookController.getWebhook);

/**
 * @route   POST /api/webhooks
 * @desc    Create a new webhook
 * @access  Private
 */
router.post('/', auth, webhookController.createWebhook);

/**
 * @route   PUT /api/webhooks/:id
 * @desc    Update a webhook
 * @access  Private
 */
router.put('/:id', auth, webhookController.updateWebhook);

/**
 * @route   DELETE /api/webhooks/:id
 * @desc    Delete a webhook
 * @access  Private
 */
router.delete('/:id', auth, webhookController.deleteWebhook);

/**
 * @route   POST /api/webhooks/:id/regenerate-secret
 * @desc    Regenerate webhook secret
 * @access  Private
 */
router.post('/:id/regenerate-secret', auth, webhookController.regenerateSecret);

/**
 * @route   POST /api/webhooks/:id/test
 * @desc    Test a webhook
 * @access  Private
 */
router.post('/:id/test', auth, webhookController.testWebhook);

/**
 * @route   GET /api/webhooks/:id/deliveries
 * @desc    Get webhook delivery history
 * @access  Private
 */
router.get('/:id/deliveries', auth, webhookController.getWebhookDeliveries);

/**
 * @route   POST /api/webhooks/stripe
 * @desc    Handle Stripe webhook events
 * @access  Public (called by Stripe)
 */
router.post('/stripe', express.raw({ type: 'application/json' }), webhookController.handleStripeWebhook);

/**
 * @route   POST /api/webhooks/paypal
 * @desc    Handle PayPal webhook events
 * @access  Public (called by PayPal)
 */
router.post('/paypal', webhookController.handlePayPalWebhook);

/**
 * @route   GET /api/webhooks/payment/status
 * @desc    Get payment webhook status and statistics
 * @access  Private
 */
router.get('/payment/status', auth, webhookController.getPaymentWebhookStatus);

module.exports = router;
