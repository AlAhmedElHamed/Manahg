const express = require('express');
const router = express.Router();
const bundleController = require('../controllers/bundle.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/bundles
 * @desc    Get all bundles with filtering options
 * @access  Public/Private (depends on status filter)
 */
router.get('/', bundleController.getBundles);

/**
 * @route   GET /api/bundles/:idOrSlug
 * @desc    Get bundle by ID or slug
 * @access  Public
 */
router.get('/:idOrSlug', bundleController.getBundle);

/**
 * @route   POST /api/bundles
 * @desc    Create a new bundle
 * @access  Private
 */
router.post('/', authenticate, bundleController.createBundle);

/**
 * @route   PUT /api/bundles/:id
 * @desc    Update a bundle
 * @access  Private
 */
router.put('/:id', authenticate, bundleController.updateBundle);

/**
 * @route   DELETE /api/bundles/:id
 * @desc    Delete a bundle
 * @access  Private
 */
router.delete('/:id', authenticate, bundleController.deleteBundle);

/**
 * @route   POST /api/bundles/:id/courses
 * @desc    Add a course to a bundle
 * @access  Private
 */
router.post('/:id/courses', authenticate, bundleController.addCourseToBundle);

/**
 * @route   DELETE /api/bundles/:id/courses/:courseId
 * @desc    Remove a course from a bundle
 * @access  Private
 */
router.delete('/:id/courses/:courseId', authenticate, bundleController.removeCourseFromBundle);

/**
 * @route   POST /api/bundles/:id/products
 * @desc    Add a product to a bundle
 * @access  Private
 */
router.post('/:id/products', authenticate, bundleController.addProductToBundle);

/**
 * @route   DELETE /api/bundles/:id/products/:productIndex
 * @desc    Remove a product from a bundle
 * @access  Private
 */
router.delete('/:id/products/:productIndex', authenticate, bundleController.removeProductFromBundle);

/**
 * @route   PUT /api/bundles/:id/pricing
 * @desc    Update bundle pricing
 * @access  Private
 */
router.put('/:id/pricing', authenticate, bundleController.updateBundlePricing);

/**
 * @route   PUT /api/bundles/:id/status
 * @desc    Update bundle status
 * @access  Private
 */
router.put('/:id/status', authenticate, bundleController.updateBundleStatus);

module.exports = router;

