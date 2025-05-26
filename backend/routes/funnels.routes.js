const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const Funnel = require('../models/Funnel');

// @route   GET api/funnels
// @desc    Get all funnels for the current user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    console.log('Fetching funnels for user:', req.user._id);
    
    // Get query parameters for pagination and sorting
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    
    // Create sort object
    const sort = {};
    sort[sortBy] = sortOrder;
    
    // Calculate skip value for pagination
    const skip = (page - 1) * limit;
    
    // Find funnels with pagination
    const funnels = await Funnel.find({ user: req.user._id })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('product', 'title price')
      .populate('steps.page', 'title slug');
    
    // Count total funnels for pagination info
    const total = await Funnel.countDocuments({ user: req.user._id });
    
    res.json({
      funnels,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching funnels:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/funnels
// @desc    Create a new funnel
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, steps, product } = req.body;
    
    // Create new funnel
    const newFunnel = new Funnel({
      user: req.user._id,
      name,
      description,
      steps: steps || [],
      product
    });
    
    const funnel = await newFunnel.save();
    res.json(funnel);
  } catch (err) {
    console.error('Error creating funnel:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/funnels/:id
// @desc    Get funnel by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id)
      .populate('product', 'title price description')
      .populate('steps.page', 'title slug content');
    
    if (!funnel) {
      return res.status(404).json({ message: 'Funnel not found' });
    }
    
    // Make sure user owns the funnel
    if (funnel.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(funnel);
  } catch (err) {
    console.error('Error fetching funnel:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Funnel not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/funnels/:id
// @desc    Update a funnel
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id);
    
    if (!funnel) {
      return res.status(404).json({ message: 'Funnel not found' });
    }
    
    // Make sure user owns the funnel
    if (funnel.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Update funnel fields
    const { name, description, steps, product, isActive } = req.body;
    
    // Update fields if provided
    if (name) funnel.name = name;
    if (description !== undefined) funnel.description = description;
    if (steps) funnel.steps = steps;
    if (product) funnel.product = product;
    if (isActive !== undefined) funnel.isActive = isActive;
    
    // Update the updatedAt timestamp
    funnel.updatedAt = Date.now();
    
    await funnel.save();
    res.json(funnel);
  } catch (err) {
    console.error('Error updating funnel:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Funnel not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/funnels/:id
// @desc    Delete a funnel
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const funnel = await Funnel.findById(req.params.id);
    
    if (!funnel) {
      return res.status(404).json({ message: 'Funnel not found' });
    }
    
    // Make sure user owns the funnel
    if (funnel.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await funnel.remove();
    res.json({ message: 'Funnel removed' });
  } catch (err) {
    console.error('Error deleting funnel:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Funnel not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
