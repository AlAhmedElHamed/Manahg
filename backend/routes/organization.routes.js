const express = require('express');
const router = express.Router();
const organizationController = require('../controllers/organization.controller');
const auth = require('../middleware/auth');
const { checkPermission } = require('../middleware/permissions');

/**
 * @route   GET /api/organizations
 * @desc    Get all organizations for a user
 * @access  Private
 */
router.get('/', auth, organizationController.getOrganizations);

/**
 * @route   GET /api/organizations/:idOrSlug
 * @desc    Get an organization by ID or slug
 * @access  Private
 */
router.get('/:idOrSlug', auth, organizationController.getOrganization);

/**
 * @route   POST /api/organizations
 * @desc    Create a new organization
 * @access  Private
 */
router.post('/', auth, organizationController.createOrganization);

/**
 * @route   PUT /api/organizations/:id
 * @desc    Update an organization
 * @access  Private (Owner/Admin)
 */
router.put('/:id', auth, organizationController.updateOrganization);

/**
 * @route   PUT /api/organizations/:id/branding
 * @desc    Update organization branding
 * @access  Private (Owner/Admin)
 */
router.put('/:id/branding', auth, organizationController.updateBranding);

/**
 * @route   POST /api/organizations/:id/domains
 * @desc    Add a domain to an organization
 * @access  Private (Owner/Admin)
 */
router.post('/:id/domains', auth, organizationController.addDomain);

/**
 * @route   POST /api/organizations/:id/domains/:domainId/verify
 * @desc    Verify a domain
 * @access  Private (Owner/Admin)
 */
router.post('/:id/domains/:domainId/verify', auth, organizationController.verifyDomain);

/**
 * @route   PUT /api/organizations/:id/settings
 * @desc    Update organization settings
 * @access  Private (Owner/Admin)
 */
router.put('/:id/settings', auth, organizationController.updateSettings);

/**
 * @route   PUT /api/organizations/:id/localization
 * @desc    Update organization localization
 * @access  Private (Owner/Admin)
 */
router.put('/:id/localization', auth, organizationController.updateLocalization);

/**
 * @route   PUT /api/organizations/:id/email-settings
 * @desc    Update organization email settings
 * @access  Private (Owner/Admin)
 */
router.put('/:id/email-settings', auth, organizationController.updateEmailSettings);

/**
 * @route   POST /api/organizations/:id/members
 * @desc    Add a member to an organization
 * @access  Private (Owner/Admin)
 */
router.post('/:id/members', auth, organizationController.addMember);

/**
 * @route   PUT /api/organizations/:id/members/:memberId/role
 * @desc    Update a member's role
 * @access  Private (Owner/Admin)
 */
router.put('/:id/members/:memberId/role', auth, organizationController.updateMemberRole);

/**
 * @route   DELETE /api/organizations/:id/members/:memberId
 * @desc    Remove a member from an organization
 * @access  Private (Owner/Admin)
 */
router.delete('/:id/members/:memberId', auth, organizationController.removeMember);

/**
 * @route   POST /api/organizations/:id/members/:memberId/promote
 * @desc    Promote a member to admin
 * @access  Private (Owner only)
 */
router.post('/:id/members/:memberId/promote', auth, organizationController.promoteMemberToAdmin);

/**
 * @route   POST /api/organizations/:id/admins/:adminId/demote
 * @desc    Demote an admin to regular member
 * @access  Private (Owner only)
 */
router.post('/:id/admins/:adminId/demote', auth, organizationController.demoteAdminToMember);

/**
 * @route   POST /api/organizations/:id/transfer-ownership
 * @desc    Transfer organization ownership
 * @access  Private (Owner only)
 */
router.post('/:id/transfer-ownership', auth, organizationController.transferOwnership);

module.exports = router;
