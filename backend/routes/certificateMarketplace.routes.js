const express = require('express');
const router = express.Router();
const certificateMarketplaceController = require('../controllers/certificateMarketplace.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Certificate Marketplace Routes
 * 
 * Routes for certificate marketplace operations
 */

// List a certificate on the marketplace (authenticated)
router.post('/certificates/:certificateId/marketplace/list', authenticate, certificateMarketplaceController.listCertificate);

// Unlist a certificate from the marketplace (authenticated)
router.post('/certificates/:certificateId/marketplace/unlist', authenticate, certificateMarketplaceController.unlistCertificate);

// Search certificates in the marketplace (public)
router.get('/marketplace/certificates', certificateMarketplaceController.searchMarketplace);

// Get marketplace listing details for a certificate (public)
router.get('/marketplace/certificates/:certificateId', certificateMarketplaceController.getMarketplaceListing);

// Transfer certificate ownership (authenticated)
router.post('/certificates/:certificateId/marketplace/transfer', authenticate, certificateMarketplaceController.transferCertificate);

// Get popular marketplace listings (public)
router.get('/marketplace/popular', certificateMarketplaceController.getPopularListings);

// Get recent marketplace listings (public)
router.get('/marketplace/recent', certificateMarketplaceController.getRecentListings);

// Get user's marketplace listings (authenticated)
router.get('/marketplace/user/:userId?', authenticate, certificateMarketplaceController.getUserListings);

// Get marketplace statistics (public)
router.get('/marketplace/stats', certificateMarketplaceController.getMarketplaceStats);

module.exports = router;

