const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const financialInsightsController = require('../controllers/financialInsights.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only authorized roles can access financial insights
const authorizedRolesOnly = roleBasedAccess.restrictToRoles(['superadmin', 'admin', 'schoolAdmin']);

/**
 * @route   GET /api/financial-insights
 * @desc    Get financial insights with filtering and pagination
 * @access  Private (Admin, SchoolAdmin)
 */
router.get('/', authorizedRolesOnly, financialInsightsController.getFinancialInsights);

/**
 * @route   GET /api/financial-insights/summary
 * @desc    Get financial summary
 * @access  Private (Admin, SchoolAdmin)
 */
router.get('/summary', authorizedRolesOnly, financialInsightsController.getFinancialSummary);

/**
 * @route   GET /api/financial-insights/trends
 * @desc    Get financial trends
 * @access  Private (Admin, SchoolAdmin)
 */
router.get('/trends', authorizedRolesOnly, financialInsightsController.getFinancialTrends);

/**
 * @route   POST /api/financial-insights
 * @desc    Create financial insights record
 * @access  Private (Admin only)
 */
router.post('/', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  [
    check('schoolId').notEmpty().withMessage('School ID is required'),
    check('date').isISO8601().withMessage('Valid date is required'),
    check('period').isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).withMessage('Valid period is required'),
    check('metrics').notEmpty().withMessage('Metrics are required')
  ],
  financialInsightsController.createFinancialInsights
);

/**
 * @route   PUT /api/financial-insights/:id
 * @desc    Update financial insights record
 * @access  Private (Admin only)
 */
router.put('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  financialInsightsController.updateFinancialInsights
);

/**
 * @route   DELETE /api/financial-insights/:id
 * @desc    Delete financial insights record
 * @access  Private (Admin only)
 */
router.delete('/:id', 
  roleBasedAccess.restrictToRoles(['superadmin', 'admin']),
  financialInsightsController.deleteFinancialInsights
);

/**
 * @route   GET /api/financial-insights/:schoolId/projections
 * @desc    Generate financial projections
 * @access  Private (Admin, SchoolAdmin)
 */
router.get('/:schoolId/projections', 
  authorizedRolesOnly,
  financialInsightsController.generateFinancialProjections
);

module.exports = router;
