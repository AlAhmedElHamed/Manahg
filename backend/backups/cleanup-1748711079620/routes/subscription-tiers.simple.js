const express = require('express');
const router = express.Router();
const subscriptionTierController = require('../controllers/subscriptionTier.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

// Public routes
router.get('/', subscriptionTierController.getAllTiers);
router.get('/compare', subscriptionTierController.compareTiers);
router.get('/:id', subscriptionTierController.getTierById);

// Protected routes
router.post('/', authenticate, (req, res) => {
  subscriptionTierController.createTier(req, res);
});

router.put('/:id', authenticate, (req, res) => {
  subscriptionTierController.updateTier(req, res);
});

router.delete('/:id', authenticate, (req, res) => {
  subscriptionTierController.deleteTier(req, res);
});

module.exports = router;

