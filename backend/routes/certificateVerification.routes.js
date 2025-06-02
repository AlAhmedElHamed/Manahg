const express = require('express');
const router = express.Router();
const certificateVerificationController = require('../controllers/certificateVerification.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

/**
 * Certificate Verification Routes
 * 
 * Routes for blockchain verification of certificates
 */

// Public route to verify a certificate
router.get('/certificates/:certificateId/verify', certificateVerificationController.verifyCertificate);

// Register a certificate on the blockchain (requires authentication)
router.post('/certificates/:certificateId/blockchain', authenticate, certificateVerificationController.registerCertificateOnBlockchain);

// Revoke a certificate (requires authentication)
router.post('/certificates/:certificateId/revoke', authenticate, certificateVerificationController.revokeCertificate);

// Batch register certificates on blockchain (admin only)
router.post('/certificates/blockchain/batch', authenticate, certificateVerificationController.batchRegisterCertificates);

// Get blockchain verification status of a certificate (requires authentication)
router.get('/certificates/:certificateId/blockchain-status', authenticate, certificateVerificationController.getBlockchainStatus);

module.exports = router;

