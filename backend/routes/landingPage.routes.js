const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const LandingPage = require('../models/landingPage.model');
const Template = require('../models/template.model');
const slugify = require('slugify');

// Helper function to generate a unique slug
const generateUniqueSlug = async (baseSlug) => {
  let slug = baseSlug;
  let count = 1;
  let exists = true;
  
  while (exists) {
    const existingPage = await LandingPage.findOne({ slug });
    if (!existingPage) {
      exists = false;
    } else {
      slug = `${baseSlug}-${count}`;
      count++;
    }
  }
  
  return slug;
};

// Get all landing pages for the authenticated user
router.get('/', auth, async (req, res) => {
  try {
    const { 
      search, 
      isPublished,
      courseId,
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = 1, 
      limit = 20 
    } = req.query;

    // Build query
    const query = { owner: req.user._id };

    // Filter by publication status
    if (isPublished !== undefined) {
      query['settings.isPublished'] = isPublished === 'true';
    }

    // Filter by course
    if (courseId) {
      query.course = courseId;
    }

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } }
      ];
    }

    // Determine sort options
    const sortOptions = {};
    if (sortBy === 'title') {
      sortOptions.title = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'visits') {
      sortOptions['analytics.visits'] = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'publishedAt') {
      sortOptions.publishedAt = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get total count
    const total = await LandingPage.countDocuments(query);

    // Get landing pages
    const landingPages = await LandingPage.find(query)
      .populate('template', 'name category thumbnail')
      .populate('course', 'title')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-content.html -content.css -content.js'); // Exclude large fields for listing

    res.json({
      landingPages,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get landing pages error:', error);
    res.status(500).json({ message: error.message || 'Failed to get landing pages' });
  }
});

// Get landing page by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid landing page ID' });
    }

    const landingPage = await LandingPage.findById(id)
      .populate('template')
      .populate('course', 'title description price currency thumbnail');

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Check if user is authorized to view this landing page
    if (landingPage.owner.toString() !== req.user._id.toString() && 
        !landingPage.collaborators.some(c => c.user.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to access this landing page' });
    }

    res.json(landingPage);
  } catch (error) {
    console.error('Get landing page error:', error);
    res.status(500).json({ message: error.message || 'Failed to get landing page' });
  }
});

// Create a new landing page
router.post('/', auth, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      templateId, 
      courseId,
      customDomain,
      seo
    } = req.body;

    // Validate required fields
    if (!title || !templateId) {
      return res.status(400).json({ message: 'Title and template ID are required' });
    }

    // Validate template ID
    if (!mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({ message: 'Invalid template ID' });
    }

    // Check if template exists
    const template = await Template.findById(templateId);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    // Generate slug from title
    const baseSlug = slugify(title, { lower: true, strict: true });
    const slug = await generateUniqueSlug(baseSlug);

    // Create new landing page
    const newLandingPage = new LandingPage({
      title,
      slug,
      description: description || '',
      template: templateId,
      content: {
        html: template.html,
        css: template.css,
        js: template.js || ''
      },
      customDomain: customDomain || '',
      seo: seo || {
        metaTitle: title,
        metaDescription: description || '',
        keywords: []
      },
      owner: req.user._id
    });

    // Add course if provided
    if (courseId) {
      if (!mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({ message: 'Invalid course ID' });
      }
      newLandingPage.course = courseId;
    }

    await newLandingPage.save();

    // Increment template usage count
    template.usageCount += 1;
    await template.save();

    res.status(201).json({
      message: 'Landing page created successfully',
      landingPage: newLandingPage
    });
  } catch (error) {
    console.error('Create landing page error:', error);
    res.status(500).json({ message: error.message || 'Failed to create landing page' });
  }
});

// Update landing page
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      title, 
      description, 
      content,
      customDomain,
      seo,
      settings
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid landing page ID' });
    }

    const landingPage = await LandingPage.findById(id);

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Check if user is authorized to update this landing page
    if (landingPage.owner.toString() !== req.user._id.toString() && 
        !landingPage.collaborators.some(c => c.user.toString() === req.user._id.toString() && c.role === 'editor')) {
      return res.status(403).json({ message: 'Not authorized to update this landing page' });
    }

    // Update fields
    if (title) {
      landingPage.title = title;
      
      // Update slug if title changes
      if (title !== landingPage.title) {
        const baseSlug = slugify(title, { lower: true, strict: true });
        landingPage.slug = await generateUniqueSlug(baseSlug);
      }
    }
    
    if (description !== undefined) landingPage.description = description;
    
    if (content) {
      if (content.html) landingPage.content.html = content.html;
      if (content.css) landingPage.content.css = content.css;
      if (content.js !== undefined) landingPage.content.js = content.js;
    }
    
    if (customDomain !== undefined) landingPage.customDomain = customDomain;
    
    if (seo) {
      if (seo.metaTitle !== undefined) landingPage.seo.metaTitle = seo.metaTitle;
      if (seo.metaDescription !== undefined) landingPage.seo.metaDescription = seo.metaDescription;
      if (seo.ogImage !== undefined) landingPage.seo.ogImage = seo.ogImage;
      if (seo.keywords) landingPage.seo.keywords = seo.keywords;
    }
    
    if (settings) {
      if (settings.isPublished !== undefined) landingPage.settings.isPublished = settings.isPublished;
      if (settings.password !== undefined) landingPage.settings.password = settings.password;
      if (settings.showPoweredBy !== undefined) landingPage.settings.showPoweredBy = settings.showPoweredBy;
      if (settings.redirectUrl !== undefined) landingPage.settings.redirectUrl = settings.redirectUrl;
      if (settings.customScripts) {
        if (settings.customScripts.head !== undefined) landingPage.settings.customScripts.head = settings.customScripts.head;
        if (settings.customScripts.body !== undefined) landingPage.settings.customScripts.body = settings.customScripts.body;
      }
    }

    await landingPage.save();

    res.json({
      message: 'Landing page updated successfully',
      landingPage
    });
  } catch (error) {
    console.error('Update landing page error:', error);
    res.status(500).json({ message: error.message || 'Failed to update landing page' });
  }
});

// Delete landing page
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid landing page ID' });
    }

    const landingPage = await LandingPage.findById(id);

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Check if user is authorized to delete this landing page
    if (landingPage.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this landing page' });
    }

    await LandingPage.findByIdAndDelete(id);

    res.json({ message: 'Landing page deleted successfully' });
  } catch (error) {
    console.error('Delete landing page error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete landing page' });
  }
});

// Add collaborator to landing page
router.post('/:id/collaborators', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid landing page ID' });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    if (!role || !['editor', 'viewer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be "editor" or "viewer"' });
    }

    const landingPage = await LandingPage.findById(id);

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Check if user is authorized to add collaborators
    if (landingPage.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add collaborators to this landing page' });
    }

    // Check if user is already a collaborator
    const existingCollaborator = landingPage.collaborators.find(c => c.user.toString() === userId);
    
    if (existingCollaborator) {
      // Update role if already a collaborator
      existingCollaborator.role = role;
    } else {
      // Add new collaborator
      landingPage.collaborators.push({
        user: userId,
        role
      });
    }

    await landingPage.save();

    res.json({
      message: 'Collaborator added successfully',
      collaborators: landingPage.collaborators
    });
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({ message: error.message || 'Failed to add collaborator' });
  }
});

// Remove collaborator from landing page
router.delete('/:id/collaborators/:userId', auth, async (req, res) => {
  try {
    const { id, userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid landing page ID' });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const landingPage = await LandingPage.findById(id);

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Check if user is authorized to remove collaborators
    if (landingPage.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to remove collaborators from this landing page' });
    }

    // Remove collaborator
    landingPage.collaborators = landingPage.collaborators.filter(c => c.user.toString() !== userId);

    await landingPage.save();

    res.json({
      message: 'Collaborator removed successfully',
      collaborators: landingPage.collaborators
    });
  } catch (error) {
    console.error('Remove collaborator error:', error);
    res.status(500).json({ message: error.message || 'Failed to remove collaborator' });
  }
});

// Record page visit
router.post('/:slug/visit', async (req, res) => {
  try {
    const { slug } = req.params;

    const landingPage = await LandingPage.findOne({ slug });

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Increment visit count
    landingPage.analytics.visits += 1;
    landingPage.analytics.lastVisit = Date.now();
    
    await landingPage.save();

    res.json({
      message: 'Visit recorded',
      visits: landingPage.analytics.visits
    });
  } catch (error) {
    console.error('Record visit error:', error);
    res.status(500).json({ message: error.message || 'Failed to record visit' });
  }
});

// Record conversion
router.post('/:slug/conversion', async (req, res) => {
  try {
    const { slug } = req.params;

    const landingPage = await LandingPage.findOne({ slug });

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // Increment conversion count
    landingPage.analytics.conversions += 1;
    
    await landingPage.save();

    res.json({
      message: 'Conversion recorded',
      conversions: landingPage.analytics.conversions
    });
  } catch (error) {
    console.error('Record conversion error:', error);
    res.status(500).json({ message: error.message || 'Failed to record conversion' });
  }
});

// Public route to get landing page by slug
router.get('/public/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const landingPage = await LandingPage.findOne({ 
      slug,
      'settings.isPublished': true
    }).select('title description content seo settings customDomain course');

    if (!landingPage) {
      return res.status(404).json({ message: 'Landing page not found' });
    }

    // If the page has a course, populate course details
    if (landingPage.course) {
      await landingPage.populate('course', 'title description price currency thumbnail');
    }

    res.json(landingPage);
  } catch (error) {
    console.error('Get public landing page error:', error);
    res.status(500).json({ message: error.message || 'Failed to get landing page' });
  }
});

module.exports = router;
