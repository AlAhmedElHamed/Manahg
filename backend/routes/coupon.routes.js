const express = require('express');
const router = express.Router();
const couponController = require('../controllers/coupon.controller');
const authenticate = require('../middleware/auth'); // Import directly, not destructured
const { authorize } = require('../middleware/authorize'); // Import as part of an object
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/coupons
 * @desc    Get all coupons
 * @access  Admin only
 */
router.get(
  '/',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  couponController.getAllCoupons
);

/**
 * @route   GET /api/coupons/:id
 * @desc    Get a specific coupon by ID
 * @access  Admin only
 */
router.get(
  '/:id',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  couponController.getCouponById
);

/**
 * @route   POST /api/coupons
 * @desc    Create a new coupon
 * @access  Admin only
 */
router.post(
  '/',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  couponController.createCoupon
);

/**
 * @route   PUT /api/coupons/:id
 * @desc    Update a coupon
 * @access  Admin only
 */
router.put(
  '/:id',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  couponController.updateCoupon
);

/**
 * @route   DELETE /api/coupons/:id
 * @desc    Delete a coupon
 * @access  Admin only
 */
router.delete(
  '/:id',
  authenticate,
  authorize(PERMISSIONS.MANAGE_SUBSCRIPTIONS),
  couponController.deleteCoupon
);

/**
 * @route   POST /api/coupons/validate
 * @desc    Validate a coupon code
 * @access  Private
 */
router.post(
  '/validate',
  authenticate,
  couponController.validateCoupon
);

/**
 * @route   POST /api/coupons/apply
 * @desc    Apply a coupon to a price
 * @access  Private
 */
router.post(
  '/apply',
  authenticate,
  couponController.applyCoupon
);

/**
 * @route   POST /api/coupons/redeem
 * @desc    Redeem a coupon
 * @access  Private
 */
router.post(
  '/redeem',
  authenticate,
  couponController.redeemCoupon
);

module.exports = router;
