const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolio.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

// Routes that require authentication
router.use(authenticate);

// Create or update portfolio
router.post('/', portfolioController.uploadPortfolioFiles, portfolioController.createOrUpdatePortfolio);

// Add portfolio item
router.post('/items', portfolioController.uploadPortfolioFiles, portfolioController.addPortfolioItem);

// Update portfolio item
router.put('/items/:itemId', portfolioController.uploadPortfolioFiles, portfolioController.updatePortfolioItem);

// Delete portfolio item
router.delete('/items/:itemId', portfolioController.deletePortfolioItem);

// Get user's own portfolio
router.get('/my-portfolio', portfolioController.getMyPortfolio);

// Public routes (still need authentication to check permissions)
// Get featured portfolios
router.get('/featured', portfolioController.getFeaturedPortfolios);

// Get portfolios by course
router.get('/course/:courseId', portfolioController.getPortfoliosByCourse);

// Get a public portfolio by ID or custom URL
router.get('/:identifier', portfolioController.getPortfolio);

module.exports = router;

