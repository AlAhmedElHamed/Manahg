const express = require('express');
const router = express.Router();
const batchCertificateController = require('../controllers/batchCertificate.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    // Only accept CSV files
    if (path.extname(file.originalname).toLowerCase() === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

/**
 * Batch Certificate Routes
 * 
 * Routes for batch certificate generation and management
 */

/**
 * @route   GET /api/batch-certificate
 * @desc    Get batch certificate overview
 * @access  Private
 */
router.get('/', authenticate, (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Batch Certificate API',
    endpoints: [
      '/courses/:courseId/certificates/batch',
      '/certificates/batch/:batchId/status',
      '/certificates/batch/:batchId/verify',
      '/certificates/batch/:batchId'
    ],
    batchCertificateEnabled: true,
    version: '1.0.0'
  });
});

// Generate certificates in batch from CSV file (authenticated)
router.post('/courses/:courseId/certificates/batch', 
  authenticate, 
  upload.single('csvFile'), 
  batchCertificateController.generateBatchCertificates
);

// Get batch certificate generation status (authenticated)
router.get('/certificates/batch/:batchId/status', 
  authenticate, 
  batchCertificateController.getBatchStatus
);

// Verify batch certificates on blockchain (authenticated)
router.post('/certificates/batch/:batchId/verify', 
  authenticate, 
  batchCertificateController.verifyBatchOnBlockchain
);

// Get certificates in a batch (authenticated)
router.get('/certificates/batch/:batchId', 
  authenticate, 
  batchCertificateController.getBatchCertificates
);

// Delete a batch of certificates (authenticated)
router.delete('/certificates/batch/:batchId', 
  authenticate, 
  batchCertificateController.deleteBatch
);

module.exports = router;

