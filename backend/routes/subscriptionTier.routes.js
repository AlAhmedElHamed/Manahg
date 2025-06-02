const express = require('express');
// Create a fresh router instance from express
const router = express.Router();
const subscriptionTierController = require('../controllers/subscriptionTier.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * @route   GET /api/subscription-tiers
 * @desc    Get all subscription tiers
 * @access  Public
 */
// Ensure the handler is a function
const getAllTiersHandler = subscriptionTierController.getAllTiers;
router.get('/', getAllTiersHandler);

/**
 * @route   GET /api/subscription-tiers/compare
 * @desc    Compare subscription tiers
 * @access  Public
 */
// Ensure the handler is a function
const compareTiersHandler = subscriptionTierController.compareTiers;
router.get('/compare', compareTiersHandler);

/**
 * @route   GET /api/subscription-tiers/:id
 * @desc    Get a specific subscription tier by ID
 * @access  Public
 */
// Ensure the handler is a function
const getTierByIdHandler = subscriptionTierController.getTierById;
router.get('/:id', getTierByIdHandler);

/**
 * @route   POST /api/subscription-tiers
 * @desc    Create a new subscription tier
 * @access  Admin only
 */
// Ensure the handler is a function
const createTierHandler = subscriptionTierController.createTier;
router.post('/', authenticate, createTierHandler);

/**
 * @route   PUT /api/subscription-tiers/:id
 * @desc    Update a subscription tier
 * @access  Admin only
 */
// Ensure the handler is a function
const updateTierHandler = subscriptionTierController.updateTier;
router.put('/:id', authenticate, updateTierHandler);

/**
 * @route   DELETE /api/subscription-tiers/:id
 * @desc    Delete a subscription tier
 * @access  Admin only
 */
// Ensure the handler is a function
const deleteTierHandler = subscriptionTierController.deleteTier;
router.delete('/:id', authenticate, deleteTierHandler);

module.exports = router;

