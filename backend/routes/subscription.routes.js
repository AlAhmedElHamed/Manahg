const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscription.controller');
const authenticate = require('../middleware/auth'); // Import directly, not destructured
const { authorize } = require('../middleware/authorize') // Import as part of an object; // Import directly, not destructured
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/subscriptions/current
 * @desc    Get current user's subscription
 * @access  Private
 */
router.get('/current', authenticate, subscriptionController.getCurrentSubscription);

/**
 * @route   GET /api/subscriptions/history
 * @desc    Get user's subscription history
 * @access  Private
 */
router.get('/history', authenticate, subscriptionController.getSubscriptionHistory);

/**
 * @route   POST /api/subscriptions
 * @desc    Create a new subscription
 * @access  Private
 */
router.post('/', authenticate, subscriptionController.createSubscription);

/**
 * @route   PUT /api/subscriptions/cancel
 * @desc    Cancel a subscription
 * @access  Private
 */
router.put('/cancel', authenticate, subscriptionController.cancelSubscription);

/**
 * @route   PUT /api/subscriptions/change
 * @desc    Change subscription tier
 * @access  Private
 */
router.put('/change', authenticate, subscriptionController.changeSubscriptionTier);

/**
 * @route   GET /api/subscriptions/feature/:featureName
 * @desc    Check if user can access a feature
 * @access  Private
 */
router.get('/feature/:featureName', authenticate, subscriptionController.checkFeatureAccess);

module.exports = router;

