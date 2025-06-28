const express = require('express');
const router = express.Router();
const earlyAccessController = require('../controllers/earlyAccessController');
const { auth } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');

// Public routes
router.post('/apply', earlyAccessController.applyForEarlyAccess);
router.get('/status/:email', earlyAccessController.checkApplicationStatus);
router.get('/verify-code/:code', earlyAccessController.verifyInvitationCode);
router.get('/status', earlyAccessController.getEarlyAccessStatus);

// Admin routes
router.get('/admin/applications', auth, adminAuth, earlyAccessController.getAllApplications);
router.get('/admin/applications/:id', auth, adminAuth, earlyAccessController.getApplicationById);
router.put('/admin/applications/:id/approve', auth, adminAuth, earlyAccessController.approveApplication);
router.put('/admin/applications/:id/reject', auth, adminAuth, earlyAccessController.rejectApplication);
router.get('/admin/codes', auth, adminAuth, earlyAccessController.getAllInvitationCodes);
router.post('/admin/generate-code', auth, adminAuth, earlyAccessController.generateInvitationCode);
router.put('/admin/toggle', auth, adminAuth, earlyAccessController.toggleEarlyAccessMode);

module.exports = router;
