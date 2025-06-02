// Minimal implementation to test if we can get the routes working
const express = require('express');
const router = express.Router();
const controller = require('../controllers/subscriptionTier.controller');
const authenticate = require('../middleware/auth'); // Import directly, not destructured

// Simple GET route
router.get('/', (req, res) => {
  controller.getAllTiers(req, res);
});

// Simple POST route with middleware
router.post('/', authenticate, (req, res) => {
  controller.createTier(req, res);
});

// Simple GET route with parameter
router.get('/:id', (req, res) => {
  controller.getTierById(req, res);
});

// Simple PUT route with middleware and parameter
router.put('/:id', authenticate, (req, res) => {
  controller.updateTier(req, res);
});

// Simple DELETE route with middleware and parameter
router.delete('/:id', authenticate, (req, res) => {
  controller.deleteTier(req, res);
});

// Simple GET route for comparing tiers
router.get('/compare', (req, res) => {
  controller.compareTiers(req, res);
});

module.exports = router;
