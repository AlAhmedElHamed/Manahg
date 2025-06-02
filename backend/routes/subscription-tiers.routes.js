const express = require('express');
// Import controller functions directly
const controller = require('../controllers/subscriptionTier.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

// Create a new router instance
const router = express.Router();

// Debug the controller to ensure functions exist
console.log('Controller functions:', Object.keys(controller));

// Define route handlers as arrow functions to ensure they're proper functions
const getAllTiersHandler = (req, res) => {
  controller.getAllTiers(req, res);
};

const compareTiersHandler = (req, res) => {
  controller.compareTiers(req, res);
};

const getTierByIdHandler = (req, res) => {
  controller.getTierById(req, res);
};

const createTierHandler = (req, res) => {
  controller.createTier(req, res);
};

const updateTierHandler = (req, res) => {
  controller.updateTier(req, res);
};

const deleteTierHandler = (req, res) => {
  controller.deleteTier(req, res);
};

// GET routes
router.get('/', getAllTiersHandler);
router.get('/compare', compareTiersHandler);
router.get('/:id', getTierByIdHandler);

// POST routes
router.post('/', authenticate, createTierHandler);

// PUT routes
router.put('/:id', authenticate, updateTierHandler);

// DELETE routes
router.delete('/:id', authenticate, deleteTierHandler);

module.exports = router;

