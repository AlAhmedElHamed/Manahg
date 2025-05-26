const express = require('express');
const router = express.Router();
const abTestingController = require('../controllers/abTesting.controller');
const { authenticateJWT } = require('../middleware/auth');

/**
 * A/B Testing Routes
 * Handles all API routes related to A/B testing
 */

// Apply authentication middleware to all routes except public ones
router.use(authenticateJWT);

// A/B Test Management Routes (authenticated)
router.post('/tests', abTestingController.createTest);
router.get('/tests', abTestingController.getTests);
router.get('/tests/:testId', abTestingController.getTest);
router.put('/tests/:testId', abTestingController.updateTest);
router.delete('/tests/:testId', abTestingController.deleteTest);
router.post('/tests/:testId/start', abTestingController.startTest);
router.post('/tests/:testId/pause', abTestingController.pauseTest);
router.post('/tests/:testId/complete', abTestingController.completeTest);
router.get('/tests/:testId/results', abTestingController.getTestResults);

// Public routes for tracking (no authentication required)
router.use('/public', express.Router()
  .post('/visit', abTestingController.recordVisit)
  .post('/conversion', abTestingController.recordConversion)
  .get('/variant/:testId/:visitorId', abTestingController.getVariantContent)
);

module.exports = router;
