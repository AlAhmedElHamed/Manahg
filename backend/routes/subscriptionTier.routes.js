const express = require('express');
const router = express.Router();
const subscriptionTierController = require('../controllers/subscriptionTier.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/subscription-tiers
 * @desc    Get all subscription tiers
 * @access  Public
 */
router.get('/', subscriptionTierController.getAllTiers);

/**
 * @route   GET /api/subscription-tiers/compare
 * @desc    Compare subscription tiers
 * @access  Public
 */
router.get('/compare', subscriptionTierController.compareTiers);

/**
 * @route   GET /api/subscription-tiers/:id
 * @desc    Get a specific subscription tier by ID
 * @access  Public
 */
router.get('/:id', subscriptionTierController.getTierById);

/**
 * @route   POST /api/subscription-tiers
 * @desc    Create a new subscription tier
 * @access  Admin only
 */
router.post(
  '/',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  subscriptionTierController.createTier
);

/**
 * @route   PUT /api/subscription-tiers/:id
 * @desc    Update a subscription tier
 * @access  Admin only
 */
router.put(
  '/:id',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  subscriptionTierController.updateTier
);

/**
 * @route   DELETE /api/subscription-tiers/:id
 * @desc    Delete a subscription tier
 * @access  Admin only
 */
router.delete(
  '/:id',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  subscriptionTierController.deleteTier
);

module.exports = router;
