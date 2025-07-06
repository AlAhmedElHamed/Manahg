const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const salesInsightsController = require('../controllers/salesInsights.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can access sales insights
const authorizedRolesOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin']);

// Get sales insights with filtering and pagination
router.get('/', authorizedRolesOnly, salesInsightsController.getSalesInsights);

// Get sales insights summary
router.get('/summary', authorizedRolesOnly, salesInsightsController.getSalesSummary);

// Create sales insights record (admin only)
router.post('/', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  [
    check('schoolId').notEmpty().withMessage('School ID is required'),
    check('date').isISO8601().withMessage('Valid date is required'),
    check('period').isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Valid period is required'),
    check('metrics').notEmpty().withMessage('Metrics are required')
  ],
  salesInsightsController.createSalesInsights
);

// Update sales insights record (admin only)
router.put('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  [
    check('schoolId').optional().notEmpty().withMessage('School ID cannot be empty'),
    check('date').optional().isISO8601().withMessage('Valid date is required'),
    check('period').optional().isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Valid period is required')
  ],
  salesInsightsController.updateSalesInsights
);

// Delete sales insights record (admin only)
router.delete('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  salesInsightsController.deleteSalesInsights
);

// Get sales trends
router.get('/trends', authorizedRolesOnly, salesInsightsController.getSalesTrends);

module.exports = router;
