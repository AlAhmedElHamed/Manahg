const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offer.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/offers
 * @desc    Get all offers with filtering options
 * @access  Public/Private (depends on status filter)
 */
router.get('/', offerController.getOffers);

/**
 * @route   GET /api/offers/:idOrCode
 * @desc    Get offer by ID or code
 * @access  Public
 */
router.get('/:idOrCode', offerController.getOffer);

/**
 * @route   POST /api/offers
 * @desc    Create a new offer
 * @access  Private
 */
router.post('/', authenticate, offerController.createOffer);

/**
 * @route   PUT /api/offers/:id
 * @desc    Update an offer
 * @access  Private
 */
router.put('/:id', authenticate, offerController.updateOffer);

/**
 * @route   DELETE /api/offers/:id
 * @desc    Delete an offer
 * @access  Private
 */
router.delete('/:id', authenticate, offerController.deleteOffer);

/**
 * @route   GET /api/offers/validate/:code
 * @desc    Validate an offer code
 * @access  Public
 */
router.post('/validate/:code', offerController.validateOffer);

/**
 * @route   POST /api/offers/apply/:code
 * @desc    Apply an offer (record usage)
 * @access  Private
 */
router.post('/apply/:code', authenticate, offerController.applyOffer);

/**
 * @route   PUT /api/offers/:id/status
 * @desc    Update offer status
 * @access  Private
 */
router.put('/:id/status', authenticate, offerController.updateOfferStatus);

module.exports = router;

