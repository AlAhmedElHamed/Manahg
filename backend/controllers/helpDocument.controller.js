const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const HelpDocument = require('../models/helpDocument.model');
const slugify = require('slugify');

// Get all help documents with filtering, pagination and search
exports.getHelpDocuments = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract query parameters
    const { 
      category, 
      tag, 
      status = 'published',
      visibility,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1, 
      limit = 10,
      featured = false
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Filter by status (default to published)
    filter.status = status;
    
    // Filter by category if provided
    if (category) {
      filter.category = category;
    }
    
    // Filter by tag if provided
    if (tag) {
      filter.tags = tag;
    }
    
    // Filter by visibility based on user role
    if (visibility) {
      filter.visibility = visibility;
    } else {
      // Apply visibility restrictions based on user role
      if (req.user.role === 'student') {
        filter.visibility = 'public';
      } else if (req.user.role === 'instructor') {
        filter.visibility = { $in: ['public', 'instructor_only'] };
      } else if (req.user.role === 'schoolAdmin') {
        filter.visibility = { $in: ['public', 'instructor_only', 'school_admin_only'] };
      }
      // superadmin and admin can see all documents
    }
    
    // Filter by featured status
    if (featured === 'true') {
      filter.featuredOrder = { $gt: 0 };
    }
    
    // Apply text search if provided
    let searchQuery = {};
    if (search) {
      searchQuery = { $text: { $search: search } };
    }

    // Set up pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Set up sorting
    const sort = {};
    
    // Special case for featured sorting
    if (featured === 'true') {
      sort.featuredOrder = 1; // Sort featured documents by their order
    } else {
      // Normal sorting
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    }

    // Execute query with pagination
    let query = HelpDocument.find({ ...filter, ...searchQuery });
    
    // If searching, sort by text score first
    if (search) {
      query = query.sort({ score: { $meta: 'textScore' } });
    } else {
      query = query.sort(sort);
    }
    
    const documents = await query
      .skip(skip)
      .limit(parseInt(limit))
      .populate('author', 'firstName lastName')
      .populate('relatedDocuments', 'title slug category');

    // Get total count for pagination
    const totalDocuments = await HelpDocument.countDocuments({ ...filter, ...searchQuery });

    res.status(200).json({
      documents,
      pagination: {
        total: totalDocuments,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalDocuments / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching help documents:', error);
    res.status(500).json({ message: 'Error fetching help documents', error: error.message });
  }
};

// Get help document by ID or slug
exports.getHelpDocument = async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    let document;

    // Check if the parameter is an ObjectId or a slug
    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      document = await HelpDocument.findById(idOrSlug)
        .populate('author', 'firstName lastName')
        .populate('relatedDocuments', 'title slug category');
    } else {
      document = await HelpDocument.findOne({ slug: idOrSlug })
        .populate('author', 'firstName lastName')
        .populate('relatedDocuments', 'title slug category');
    }

    if (!document) {
      return res.status(404).json({ message: 'Help document not found' });
    }

    // Check visibility permissions
    if (document.visibility !== 'public') {
      if (document.visibility === 'admin_only' && 
          req.user.role !== 'superadmin' && 
          req.user.role !== 'admin') {
        return res.status(403).json({ message: 'You do not have permission to view this document' });
      }
      
      if (document.visibility === 'school_admin_only' && 
          req.user.role !== 'superadmin' && 
          req.user.role !== 'admin' && 
          req.user.role !== 'schoolAdmin') {
        return res.status(403).json({ message: 'You do not have permission to view this document' });
      }
      
      if (document.visibility === 'instructor_only' && 
          req.user.role !== 'superadmin' && 
          req.user.role !== 'admin' && 
          req.user.role !== 'schoolAdmin' && 
          req.user.role !== 'instructor') {
        return res.status(403).json({ message: 'You do not have permission to view this document' });
      }
    }

    // Increment view count
    await HelpDocument.incrementViewCount(document._id);

    // Find related documents
    const relatedDocuments = await HelpDocument.findRelated(document._id);

    res.status(200).json({
      document,
      relatedDocuments
    });
  } catch (error) {
    console.error('Error fetching help document:', error);
    res.status(500).json({ message: 'Error fetching help document', error: error.message });
  }
};

// Create help document
exports.createHelpDocument = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      slug,
      content,
      category,
      tags,
      visibility,
      relatedDocuments,
      attachments,
      status,
      featuredOrder
    } = req.body;

    // Generate slug if not provided
    const documentSlug = slug || slugify(title, { lower: true, strict: true });

    // Check if slug already exists
    const existingDocument = await HelpDocument.findOne({ slug: documentSlug });
    if (existingDocument) {
      return res.status(409).json({ message: 'A document with this slug already exists' });
    }

    // Create new document
    const newDocument = new HelpDocument({
      title,
      slug: documentSlug,
      content,
      category,
      tags,
      visibility,
      author: req.user._id,
      relatedDocuments,
      attachments,
      status,
      featuredOrder: featuredOrder || 0
    });

    // Set published date if status is published
    if (status === 'published') {
      newDocument.publishedAt = new Date();
    }

    await newDocument.save();

    res.status(201).json(newDocument);
  } catch (error) {
    console.error('Error creating help document:', error);
    res.status(500).json({ message: 'Error creating help document', error: error.message });
  }
};

// Update help document
exports.updateHelpDocument = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    // Find the document
    const document = await HelpDocument.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Help document not found' });
    }

    // Check if slug is being updated and if it already exists
    if (updateData.slug && updateData.slug !== document.slug) {
      const existingDocument = await HelpDocument.findOne({ slug: updateData.slug });
      if (existingDocument) {
        return res.status(409).json({ message: 'A document with this slug already exists' });
      }
    }

    // Set published date if status is changing to published
    if (updateData.status === 'published' && document.status !== 'published') {
      updateData.publishedAt = new Date();
    }

    // Set last reviewed date
    updateData.lastReviewedAt = new Date();

    // Update the document
    const updatedDocument = await HelpDocument.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedDocument);
  } catch (error) {
    console.error('Error updating help document:', error);
    res.status(500).json({ message: 'Error updating help document', error: error.message });
  }
};

// Delete help document
exports.deleteHelpDocument = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    // Find the document
    const document = await HelpDocument.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Help document not found' });
    }

    await HelpDocument.findByIdAndDelete(id);
    res.status(200).json({ message: 'Help document deleted successfully' });
  } catch (error) {
    console.error('Error deleting help document:', error);
    res.status(500).json({ message: 'Error deleting help document', error: error.message });
  }
};

// Mark document as helpful
exports.markDocumentHelpful = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    // Find the document
    const document = await HelpDocument.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Help document not found' });
    }

    // Increment helpful count
    await HelpDocument.markHelpful(id);

    res.status(200).json({ message: 'Document marked as helpful' });
  } catch (error) {
    console.error('Error marking document as helpful:', error);
    res.status(500).json({ message: 'Error marking document as helpful', error: error.message });
  }
};

// Mark document as not helpful
exports.markDocumentNotHelpful = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    // Find the document
    const document = await HelpDocument.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Help document not found' });
    }

    // Increment not helpful count
    await HelpDocument.markNotHelpful(id);

    res.status(200).json({ message: 'Document marked as not helpful' });
  } catch (error) {
    console.error('Error marking document as not helpful:', error);
    res.status(500).json({ message: 'Error marking document as not helpful', error: error.message });
  }
};

// Get help categories
exports.getHelpCategories = async (req, res) => {
  try {
    // Get all categories with document counts
    const categories = await HelpDocument.aggregate([
      {
        $match: { status: 'published' }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          category: '$_id',
          count: 1,
          _id: 0
        }
      },
      {
        $sort: { category: 1 }
      }
    ]);

    // Map category IDs to readable names
    const categoryMap = {
      'getting_started': 'Getting Started',
      'account_management': 'Account Management',
      'course_creation': 'Course Creation',
      'student_management': 'Student Management',
      'billing_and_payments': 'Billing and Payments',
      'analytics_and_reporting': 'Analytics and Reporting',
      'technical_support': 'Technical Support',
      'platform_features': 'Platform Features',
      'integrations': 'Integrations',
      'troubleshooting': 'Troubleshooting',
      'faq': 'Frequently Asked Questions'
    };

    const formattedCategories = categories.map(cat => ({
      id: cat.category,
      name: categoryMap[cat.category] || cat.category,
      count: cat.count
    }));

    res.status(200).json(formattedCategories);
  } catch (error) {
    console.error('Error fetching help categories:', error);
    res.status(500).json({ message: 'Error fetching help categories', error: error.message });
  }
};

// Search help documents
exports.searchHelpDocuments = async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;
    
    if (!query || query.trim().length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    // Apply visibility restrictions based on user role
    let visibilityFilter = {};
    if (req.user.role === 'student') {
      visibilityFilter = { visibility: 'public' };
    } else if (req.user.role === 'instructor') {
      visibilityFilter = { visibility: { $in: ['public', 'instructor_only'] } };
    } else if (req.user.role === 'schoolAdmin') {
      visibilityFilter = { visibility: { $in: ['public', 'instructor_only', 'school_admin_only'] } };
    }
    // superadmin and admin can see all documents

    // Perform text search
    const results = await HelpDocument.find({
      $text: { $search: query },
      status: 'published',
      ...visibilityFilter
    })
    .sort({ score: { $meta: 'textScore' } })
    .limit(parseInt(limit))
    .select('title slug category tags');

    res.status(200).json(results);
  } catch (error) {
    console.error('Error searching help documents:', error);
    res.status(500).json({ message: 'Error searching help documents', error: error.message });
  }
};

// Get featured help documents
exports.getFeaturedDocuments = async (req, res) => {
  try {
    // Apply visibility restrictions based on user role
    let visibilityFilter = {};
    if (req.user.role === 'student') {
      visibilityFilter = { visibility: 'public' };
    } else if (req.user.role === 'instructor') {
      visibilityFilter = { visibility: { $in: ['public', 'instructor_only'] } };
    } else if (req.user.role === 'schoolAdmin') {
      visibilityFilter = { visibility: { $in: ['public', 'instructor_only', 'school_admin_only'] } };
    }
    // superadmin and admin can see all documents

    // Get featured documents
    const featuredDocuments = await HelpDocument.find({
      featuredOrder: { $gt: 0 },
      status: 'published',
      ...visibilityFilter
    })
    .sort({ featuredOrder: 1 })
    .select('title slug category tags featuredOrder');

    res.status(200).json(featuredDocuments);
  } catch (error) {
    console.error('Error fetching featured documents:', error);
    res.status(500).json({ message: 'Error fetching featured documents', error: error.message });
  }
};

// Get popular help documents
exports.getPopularDocuments = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    // Apply visibility restrictions based on user role
    let visibilityFilter = {};
    if (req.user.role === 'student') {
      visibilityFilter = { visibility: 'public' };
    } else if (req.user.role === 'instructor') {
      visibilityFilter = { visibility: { $in: ['public', 'instructor_only'] } };
    } else if (req.user.role === 'schoolAdmin') {
      visibilityFilter = { visibility: { $in: ['public', 'instructor_only', 'school_admin_only'] } };
    }
    // superadmin and admin can see all documents

    // Get popular documents based on view count
    const popularDocuments = await HelpDocument.find({
      status: 'published',
      ...visibilityFilter
    })
    .sort({ viewCount: -1 })
    .limit(parseInt(limit))
    .select('title slug category tags viewCount');

    res.status(200).json(popularDocuments);
  } catch (error) {
    console.error('Error fetching popular documents:', error);
    res.status(500).json({ message: 'Error fetching popular documents', error: error.message });
  }
};
