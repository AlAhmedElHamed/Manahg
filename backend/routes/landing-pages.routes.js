const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const LandingPage = require('../models/LandingPage');

// @route   GET api/landing-pages
// @desc    Get all landing pages for the current user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    console.log('Fetching landing pages for user:', req.user._id);
    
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
    
    // Find landing pages with pagination
    const landingPages = await LandingPage.find({ user: req.user._id })
      .sort(sort)
      .skip(skip)
      .limit(limit);
    
    // Count total landing pages for pagination info
    const total = await LandingPage.countDocuments({ user: req.user._id });
    
    res.json({
      landingPages,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching landing pages:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/landing-pages
// @desc    Create a new landing page
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, slug, template, content, settings } = req.body;
    
    // Check if slug already exists
    const existingLandingPage = await LandingPage.findOne({ slug });
    if (existingLandingPage) {
      return res.status(400).json({ message: 'Slug already in use' });
    }
    
    // Create new landing page
    const newLandingPage = new LandingPage({
      user: req.user._id,
      title,
      slug,
      template,
      content,
      settings
    });
    
    const landingPage = await newLandingPage.save();
    res.json(landingPage);
  } catch (err) {
    console.error('Error creating landing page:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/landing-pages/:id
// @desc    Get landing page by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const landingPage = await LandingPage.findById(req.params.id);
    
    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }
    
    // Make sure user owns the landing page
    if (landingPage.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(landingPage);
  } catch (err) {
    console.error('Error fetching landing page:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Landing page not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/landing-pages/:id
// @desc    Update a landing page
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const landingPage = await LandingPage.findById(req.params.id);
    
    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }
    
    // Make sure user owns the landing page
    if (landingPage.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Update landing page fields
    const { title, slug, template, content, settings, published } = req.body;
    
    // Check if new slug already exists (if changed)
    if (slug && slug !== landingPage.slug) {
      const existingLandingPage = await LandingPage.findOne({ slug });
      if (existingLandingPage) {
        return res.status(400).json({ message: 'Slug already in use' });
      }
    }
    
    // Update fields if provided
    if (title) landingPage.title = title;
    if (slug) landingPage.slug = slug;
    if (template) landingPage.template = template;
    if (content) landingPage.content = { ...landingPage.content, ...content };
    if (settings) landingPage.settings = { ...landingPage.settings, ...settings };
    if (published !== undefined) landingPage.published = published;
    
    // Update the updatedAt timestamp
    landingPage.updatedAt = Date.now();
    
    await landingPage.save();
    res.json(landingPage);
  } catch (err) {
    console.error('Error updating landing page:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Landing page not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/landing-pages/:id
// @desc    Delete a landing page
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const landingPage = await LandingPage.findById(req.params.id);
    
    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }
    
    // Make sure user owns the landing page
    if (landingPage.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await landingPage.remove();
    res.json({ message: 'Landing page removed' });
  } catch (err) {
    console.error('Error deleting landing page:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Landing page not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
