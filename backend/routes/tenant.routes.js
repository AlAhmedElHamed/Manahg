const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const tenantController = require('../controllers/tenant.controller');
const { roleBasedAccess } = require('../middleware');

// Middleware to ensure only superadmins can access tenant management
const superadminOnly = roleBasedAccess.restrictToRoles(['superadmin']);

// Get all tenants with pagination and filtering
router.get('/', superadminOnly, tenantController.getAllTenants);

// Get tenant by ID
router.get('/:id', superadminOnly, tenantController.getTenantById);

// Create new tenant
router.post('/', 
  superadminOnly,
  [
    check('name').notEmpty().withMessage('Tenant name is required'),
    check('domain').notEmpty().withMessage('Domain is required'),
    check('contactEmail').isEmail().withMessage('Valid contact email is required')
  ],
  tenantController.createTenant
);

// Update tenant
router.put('/:id', 
  superadminOnly,
  [
    check('name').optional().notEmpty().withMessage('Tenant name cannot be empty'),
    check('domain').optional().notEmpty().withMessage('Domain cannot be empty'),
    check('contactEmail').optional().isEmail().withMessage('Valid contact email is required')
  ],
  tenantController.updateTenant
);

// Delete tenant
router.delete('/:id', superadminOnly, tenantController.deleteTenant);

// Get tenant dashboard overview
router.get('/:id/dashboard', superadminOnly, tenantController.getTenantDashboard);

// Update tenant status
router.patch('/:id/status', 
  superadminOnly,
  [
    check('status').isIn(['active', 'inactive', 'pending', 'suspended']).withMessage('Invalid status value')
  ],
  tenantController.updateTenantStatus
);

// Update tenant subscription
router.patch('/:id/subscription', 
  superadminOnly,
  [
    check('plan').optional().isIn(['free', 'basic', 'premium', 'enterprise']).withMessage('Invalid plan value')
  ],
  tenantController.updateTenantSubscription
);

// Get tenant statistics
router.get('/:id/stats', superadminOnly, tenantController.getTenantStats);

// Get tenant form data (for creating or editing)
router.get('/form-data/:id?', superadminOnly, tenantController.getTenantFormData);

// Check domain availability
router.get('/check-domain', superadminOnly, tenantController.checkDomainAvailability);

// Validate tenant before delete
router.get('/:id/validate-delete', superadminOnly, tenantController.validateTenantDelete);

// Get tenant theme settings
router.get('/:id/theme', superadminOnly, tenantController.getTenantTheme);

// Update tenant theme
router.put('/:id/theme', 
  superadminOnly,
  [
    check('primaryColor').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).withMessage('Invalid primary color format'),
    check('secondaryColor').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).withMessage('Invalid secondary color format')
  ],
  tenantController.updateTenantTheme
);

module.exports = router;
