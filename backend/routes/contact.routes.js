const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contact.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/contacts
 * @desc    Get all contacts with filtering options
 * @access  Private
 */
router.get('/', authenticate, contactController.getContacts);

/**
 * @route   GET /api/contacts/:id
 * @desc    Get contact by ID
 * @access  Private
 */
router.get('/:id', authenticate, contactController.getContact);

/**
 * @route   POST /api/contacts
 * @desc    Create a new contact
 * @access  Private
 */
router.post('/', authenticate, contactController.createContact);

/**
 * @route   PUT /api/contacts/:id
 * @desc    Update a contact
 * @access  Private
 */
router.put('/:id', authenticate, contactController.updateContact);

/**
 * @route   DELETE /api/contacts/:id
 * @desc    Delete a contact
 * @access  Private
 */
router.delete('/:id', authenticate, contactController.deleteContact);

/**
 * @route   POST /api/contacts/:id/tags
 * @desc    Add a tag to a contact
 * @access  Private
 */
router.post('/:id/tags', authenticate, contactController.addTag);

/**
 * @route   DELETE /api/contacts/:id/tags/:tagId
 * @desc    Remove a tag from a contact
 * @access  Private
 */
router.delete('/:id/tags/:tagId', authenticate, contactController.removeTag);

/**
 * @route   POST /api/contacts/:id/notes
 * @desc    Add a note to a contact
 * @access  Private
 */
router.post('/:id/notes', authenticate, contactController.addNote);

/**
 * @route   POST /api/contacts/:id/activities
 * @desc    Record an activity for a contact
 * @access  Private
 */
router.post('/:id/activities', authenticate, contactController.recordActivity);

/**
 * @route   GET /api/contacts/:id/activities
 * @desc    Get activities for a contact
 * @access  Private
 */
router.get('/:id/activities', authenticate, contactController.getActivities);

/**
 * @route   GET /api/contacts/tags
 * @desc    Get all tags
 * @access  Private
 */
router.get('/tags', authenticate, contactController.getTags);

/**
 * @route   POST /api/contacts/tags
 * @desc    Create a new tag
 * @access  Private
 */
router.post('/tags', authenticate, contactController.createTag);

/**
 * @route   PUT /api/contacts/tags/:id
 * @desc    Update a tag
 * @access  Private
 */
router.put('/tags/:id', authenticate, contactController.updateTag);

/**
 * @route   DELETE /api/contacts/tags/:id
 * @desc    Delete a tag
 * @access  Private
 */
router.delete('/tags/:id', authenticate, contactController.deleteTag);

/**
 * @route   GET /api/contacts/segments
 * @desc    Get all segments
 * @access  Private
 */
router.get('/segments', authenticate, contactController.getSegments);

/**
 * @route   POST /api/contacts/segments
 * @desc    Create a new segment
 * @access  Private
 */
router.post('/segments', authenticate, contactController.createSegment);

module.exports = router;

