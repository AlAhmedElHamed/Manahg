const express = require('express');
const router = express.Router();
const affiliateController = require('../controllers/affiliate.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/affiliates
 * @desc    Get all affiliates (for program owner)
 * @access  Private
 */
router.get('/', authenticate, affiliateController.getAffiliates);

/**
 * @route   GET /api/affiliates/:id
 * @desc    Get affiliate by ID
 * @access  Private
 */
router.get('/:id', authenticate, affiliateController.getAffiliate);

/**
 * @route   POST /api/affiliates
 * @desc    Apply to become an affiliate
 * @access  Private
 */
router.post('/', authenticate, affiliateController.applyForAffiliate);

/**
 * @route   PUT /api/affiliates/:id/status
 * @desc    Update affiliate status (approve, reject, suspend)
 * @access  Private
 */
router.put('/:id/status', authenticate, affiliateController.updateAffiliateStatus);

/**
 * @route   PUT /api/affiliates/:id
 * @desc    Update affiliate details
 * @access  Private
 */
router.put('/:id', authenticate, affiliateController.updateAffiliate);

/**
 * @route   POST /api/affiliates/:id/links
 * @desc    Create affiliate link
 * @access  Private
 */
router.post('/:id/links', authenticate, affiliateController.createAffiliateLink);

/**
 * @route   GET /api/affiliates/:id/links
 * @desc    Get affiliate links
 * @access  Private
 */
router.get('/:id/links', authenticate, affiliateController.getAffiliateLinks);

/**
 * @route   GET /api/affiliates/:id/commissions
 * @desc    Get affiliate commissions
 * @access  Private
 */
router.get('/:id/commissions', authenticate, affiliateController.getCommissions);

/**
 * @route   GET /api/affiliates/track/:code
 * @desc    Track affiliate link click
 * @access  Public
 */
router.post('/track/:code', affiliateController.trackClick);

module.exports = router;

