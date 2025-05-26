const express = require('express');
const router = express.Router();
const UserIdentity = require('../models/userIdentity.model');
const AuditLog = require('../models/audit.model');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

/**
 * @route   GET /api/identities
 * @desc    Get all identities for the current user
 * @access  Private
 */
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get all identities for the user
    const identities = await UserIdentity.find({ user: userId })
      .populate('ssoProvider', 'name type')
      .sort({ isPrimary: -1, createdAt: -1 });
    
    // Remove sensitive information
    const sanitizedIdentities = identities.map(identity => {
      const sanitized = identity.toObject();
      delete sanitized.credentials;
      return sanitized;
    });
    
    res.status(200).json(sanitizedIdentities);
  } catch (error) {
    console.error('Error fetching identities:', error);
    res.status(500).json({ message: 'Error fetching identities', error: error.message });
  }
});

/**
 * @route   GET /api/identities/:id
 * @desc    Get a specific identity
 * @access  Private
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid identity ID' });
    }
    
    // Find the identity
    const identity = await UserIdentity.findById(id)
      .populate('ssoProvider', 'name type');
    
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    
    // Check if the identity belongs to the user
    if (identity.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to access this identity' });
    }
    
    // Remove sensitive information
    const sanitizedIdentity = identity.toObject();
    delete sanitizedIdentity.credentials;
    
    res.status(200).json(sanitizedIdentity);
  } catch (error) {
    console.error('Error fetching identity:', error);
    res.status(500).json({ message: 'Error fetching identity', error: error.message });
  }
});

/**
 * @route   DELETE /api/identities/:id
 * @desc    Delete an identity
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid identity ID' });
    }
    
    // Find the identity
    const identity = await UserIdentity.findById(id);
    
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    
    // Check if the identity belongs to the user
    if (identity.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this identity' });
    }
    
    // Check if it's the primary identity
    if (identity.isPrimary) {
      return res.status(400).json({ message: 'Cannot delete the primary identity' });
    }
    
    // Check if it's the only identity
    const identityCount = await UserIdentity.countDocuments({ user: userId });
    if (identityCount <= 1) {
      return res.status(400).json({ message: 'Cannot delete the only identity' });
    }
    
    // Delete the identity
    await UserIdentity.deleteOne({ _id: id });
    
    // Log the action
    await AuditLog.create({
      action: 'delete',
      status: 'success',
      user: userId,
      resourceType: 'identity',
      resourceId: id,
      description: 'User deleted identity',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      createdAt: new Date()
    });
    
    res.status(200).json({ message: 'Identity deleted successfully' });
  } catch (error) {
    console.error('Error deleting identity:', error);
    res.status(500).json({ message: 'Error deleting identity', error: error.message });
  }
});

/**
 * @route   POST /api/identities/:id/set-primary
 * @desc    Set an identity as primary
 * @access  Private
 */
router.post('/:id/set-primary', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid identity ID' });
    }
    
    // Find the identity
    const identity = await UserIdentity.findById(id);
    
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    
    // Check if the identity belongs to the user
    if (identity.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to modify this identity' });
    }
    
    // Check if it's already the primary identity
    if (identity.isPrimary) {
      return res.status(400).json({ message: 'This identity is already set as primary' });
    }
    
    // Set as primary
    await identity.setAsPrimary();
    
    // Log the action
    await AuditLog.create({
      action: 'update',
      status: 'success',
      user: userId,
      resourceType: 'identity',
      resourceId: id,
      description: 'User set identity as primary',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      createdAt: new Date()
    });
    
    res.status(200).json({ message: 'Identity set as primary successfully' });
  } catch (error) {
    console.error('Error setting primary identity:', error);
    res.status(500).json({ message: 'Error setting primary identity', error: error.message });
  }
});

module.exports = router;
