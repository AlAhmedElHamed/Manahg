/**
 * Teacher Invitation Routes
 * Handles routes for teacher invitations
 */

const express = require('express');
const router = express.Router();
const teacherInvitationController = require('../controllers/teacherInvitation.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { checkPermission } = require('../middleware/permissions');

// School-specific invitation routes
router.post(
  '/schools/:schoolId/invitations',
  authenticate,
  checkPermission(['manage:school:teachers']),
  teacherInvitationController.createInvitation
);

router.get(
  '/schools/:schoolId/invitations',
  authenticate,
  checkPermission(['manage:school:teachers']),
  teacherInvitationController.getInvitations
);

router.delete(
  '/schools/:schoolId/invitations/:invitationId',
  authenticate,
  checkPermission(['manage:school:teachers']),
  teacherInvitationController.cancelInvitation
);

// Public invitation routes
router.get(
  '/invitations/teacher/:token',
  teacherInvitationController.getInvitationByToken
);

// Protected invitation routes
router.post(
  '/invitations/teacher/:token/accept',
  authenticate,
  teacherInvitationController.acceptInvitation
);

// Public invitation decline route
router.post(
  '/invitations/teacher/:token/decline',
  teacherInvitationController.declineInvitation
);

module.exports = router;

