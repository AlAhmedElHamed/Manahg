const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Template = require('../models/template.model');

// Get all templates
router.get('/', auth, async (req, res) => {
  try {
    const { 
      category, 
      search, 
      tags, 
      isPublished = true,
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      page = 1, 
      limit = 20 
    } = req.query;

    // Build query
    const query = {};

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by publication status
    if (isPublished !== undefined) {
      query.isPublished = isPublished === 'true';
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by tags
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      query.tags = { $in: tagArray };
    }

    // Determine sort options
    const sortOptions = {};
    if (sortBy === 'name') {
      sortOptions.name = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'usageCount') {
      sortOptions.usageCount = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get total count
    const total = await Template.countDocuments(query);

    // Get templates
    const templates = await Template.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-html -css -js'); // Exclude large fields for listing

    res.json({
      templates,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ message: error.message || 'Failed to get templates' });
  }
});

// Get template by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid template ID' });
    }

    const template = await Template.findById(id);

    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ message: error.message || 'Failed to get template' });
  }
});

// Create a new template (admin only)
router.post('/', [auth, admin], async (req, res) => {
  try {
    const { 
      name, 
      description, 
      category, 
      tags, 
      thumbnail, 
      html, 
      css, 
      js, 
      config, 
      isResponsive, 
      isPublished,
      isDefault
    } = req.body;

    // Validate required fields
    if (!name || !description || !category || !thumbnail || !html || !css) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Create new template
    const newTemplate = new Template({
      name,
      description,
      category,
      tags: tags || [],
      thumbnail,
      html,
      css,
      js: js || '',
      config: config || {},
      isResponsive: isResponsive !== undefined ? isResponsive : true,
      isPublished: isPublished !== undefined ? isPublished : true,
      isDefault: isDefault !== undefined ? isDefault : false,
      createdBy: req.user._id
    });

    await newTemplate.save();

    res.status(201).json({
      message: 'Template created successfully',
      template: newTemplate
    });
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({ message: error.message || 'Failed to create template' });
  }
});

// Update template (admin only)
router.put('/:id', [auth, admin], async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      description, 
      category, 
      tags, 
      thumbnail, 
      html, 
      css, 
      js, 
      config, 
      isResponsive, 
      isPublished,
      isDefault
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid template ID' });
    }

    const template = await Template.findById(id);

    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    // Update fields
    if (name) template.name = name;
    if (description) template.description = description;
    if (category) template.category = category;
    if (tags) template.tags = tags;
    if (thumbnail) template.thumbnail = thumbnail;
    if (html) template.html = html;
    if (css) template.css = css;
    if (js !== undefined) template.js = js;
    if (config) template.config = config;
    if (isResponsive !== undefined) template.isResponsive = isResponsive;
    if (isPublished !== undefined) template.isPublished = isPublished;
    if (isDefault !== undefined) template.isDefault = isDefault;

    await template.save();

    res.json({
      message: 'Template updated successfully',
      template
    });
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ message: error.message || 'Failed to update template' });
  }
});

// Delete template (admin only)
router.delete('/:id', [auth, admin], async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid template ID' });
    }

    const template = await Template.findById(id);

    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    // Check if template is in use
    // This would need to check the LandingPage model to see if any pages are using this template
    // For now, we'll just delete it

    await Template.findByIdAndDelete(id);

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete template' });
  }
});

// Increment usage count
router.post('/:id/usage', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid template ID' });
    }

    const template = await Template.findById(id);

    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    // Increment usage count
    template.usageCount += 1;
    await template.save();

    res.json({
      message: 'Template usage recorded',
      usageCount: template.usageCount
    });
  } catch (error) {
    console.error('Record template usage error:', error);
    res.status(500).json({ message: error.message || 'Failed to record template usage' });
  }
});

module.exports = router;
