const express = require('express');
const router = express.Router();
const teamController = require('../controllers/team.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/teams
 * @desc    Get all teams for a user
 * @access  Private
 */
router.get('/', authenticate, teamController.getTeams);

/**
 * @route   GET /api/teams/:id
 * @desc    Get a team by ID
 * @access  Private
 */
router.get('/:id', authenticate, teamController.getTeam);

/**
 * @route   POST /api/teams
 * @desc    Create a new team
 * @access  Private
 */
router.post('/', authenticate, teamController.createTeam);

/**
 * @route   PUT /api/teams/:id
 * @desc    Update a team
 * @access  Private
 */
router.put('/:id', authenticate, teamController.updateTeam);

/**
 * @route   POST /api/teams/:id/invite
 * @desc    Invite a user to a team
 * @access  Private
 */
router.post('/:id/invite', authenticate, teamController.inviteTeamMember);

/**
 * @route   POST /api/teams/invitations/:token
 * @desc    Accept a team invitation
 * @access  Private
 */
router.post('/invitations/:token', authenticate, teamController.acceptInvitation);

/**
 * @route   DELETE /api/teams/:id/members/:memberId
 * @desc    Remove a member from a team
 * @access  Private
 */
router.delete('/:id/members/:memberId', authenticate, teamController.removeMember);

/**
 * @route   PUT /api/teams/:id/members/:memberId/role
 * @desc    Update a team member's role
 * @access  Private
 */
router.put('/:id/members/:memberId/role', authenticate, teamController.updateMemberRole);

module.exports = router;

