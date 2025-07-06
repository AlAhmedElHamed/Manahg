const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const revenueInsightsController = require('../controllers/revenueInsights.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can access revenue insights
const authorizedRolesOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin']);

// Get revenue insights with filtering and pagination
router.get('/', authorizedRolesOnly, revenueInsightsController.getRevenueInsights);

// Get revenue insights summary
router.get('/summary', authorizedRolesOnly, revenueInsightsController.getRevenueSummary);

// Create revenue insights record (admin only)
router.post('/', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  [
    check('schoolId').notEmpty().withMessage('School ID is required'),
    check('date').isISO8601().withMessage('Valid date is required'),
    check('period').isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Valid period is required'),
    check('metrics').notEmpty().withMessage('Metrics are required')
  ],
  revenueInsightsController.createRevenueInsights
);

// Update revenue insights record (admin only)
router.put('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  [
    check('schoolId').optional().notEmpty().withMessage('School ID cannot be empty'),
    check('date').optional().isISO8601().withMessage('Valid date is required'),
    check('period').optional().isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Valid period is required')
  ],
  revenueInsightsController.updateRevenueInsights
);

// Delete revenue insights record (admin only)
router.delete('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  revenueInsightsController.deleteRevenueInsights
);

// Get revenue trends
router.get('/trends', authorizedRolesOnly, revenueInsightsController.getRevenueTrends);

// Get MRR analysis
router.get('/mrr-analysis', authorizedRolesOnly, revenueInsightsController.getMRRAnalysis);

module.exports = router;
