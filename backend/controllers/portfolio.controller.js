const Portfolio = require('../models/portfolio.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up multer storage for portfolio media uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/portfolios');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedFileTypes = /jpeg|jpg|png|gif|pdf|doc|docx|ppt|pptx|mp4|webm|mp3/;
    const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedFileTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, documents, presentations, and media files are allowed.'));
    }
  }
}).fields([
  { name: 'profileImage', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 },
  { name: 'mediaFile', maxCount: 1 },
  { name: 'thumbnailFile', maxCount: 1 }
]);

// Helper function to get file URL
const getFileUrl = (req, filename) => {
  if (!filename) return null;
  return `${req.protocol}://${req.get('host')}/uploads/portfolios/${filename}`;
};

/**
 * Create or update a user's portfolio
 */
exports.createOrUpdatePortfolio = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Check if portfolio already exists
    let portfolio = await Portfolio.findOne({ userId });
    
    if (portfolio) {
      // Update existing portfolio
      portfolio.title = req.body.title || portfolio.title;
      portfolio.bio = req.body.bio || portfolio.bio;
      portfolio.skills = req.body.skills || portfolio.skills;
      portfolio.contactEmail = req.body.contactEmail || portfolio.contactEmail;
      portfolio.isPublic = req.body.isPublic !== undefined ? req.body.isPublic : portfolio.isPublic;
      
      // Handle social links
      if (req.body.socialLinks) {
        portfolio.socialLinks = {
          ...portfolio.socialLinks,
          ...req.body.socialLinks
        };
      }
      
      // Handle custom URL
      if (req.body.customUrl) {
        // Check if custom URL is already taken by another user
        const existingPortfolio = await Portfolio.findOne({ 
          customUrl: req.body.customUrl,
          userId: { $ne: userId }
        });
        
        if (existingPortfolio) {
          return res.status(400).json({ message: 'Custom URL is already taken' });
        }
        
        portfolio.customUrl = req.body.customUrl;
      }
      
      // Handle file uploads
      if (req.files) {
        if (req.files.profileImage) {
          portfolio.profileImage = getFileUrl(req, req.files.profileImage[0].filename);
        }
        
        if (req.files.coverImage) {
          portfolio.coverImage = getFileUrl(req, req.files.coverImage[0].filename);
        }
      }
      
      await portfolio.save();
      res.status(200).json(portfolio);
    } else {
      // Create new portfolio
      const newPortfolio = new Portfolio({
        userId,
        title: req.body.title || 'My Portfolio',
        bio: req.body.bio || '',
        skills: req.body.skills || [],
        contactEmail: req.body.contactEmail || '',
        isPublic: req.body.isPublic !== undefined ? req.body.isPublic : true,
        socialLinks: req.body.socialLinks || {}
      });
      
      // Handle custom URL
      if (req.body.customUrl) {
        // Check if custom URL is already taken
        const existingPortfolio = await Portfolio.findOne({ customUrl: req.body.customUrl });
        
        if (existingPortfolio) {
          return res.status(400).json({ message: 'Custom URL is already taken' });
        }
        
        newPortfolio.customUrl = req.body.customUrl;
      }
      
      // Handle file uploads
      if (req.files) {
        if (req.files.profileImage) {
          newPortfolio.profileImage = getFileUrl(req, req.files.profileImage[0].filename);
        }
        
        if (req.files.coverImage) {
          newPortfolio.coverImage = getFileUrl(req, req.files.coverImage[0].filename);
        }
      }
      
      await newPortfolio.save();
      res.status(201).json(newPortfolio);
    }
  } catch (error) {
    console.error('Error creating/updating portfolio:', error);
    res.status(500).json({ message: 'Failed to create/update portfolio', error: error.message });
  }
};

/**
 * Add an item to a portfolio
 */
exports.addPortfolioItem = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Find user's portfolio
    let portfolio = await Portfolio.findOne({ userId });
    
    if (!portfolio) {
      // Create portfolio if it doesn't exist
      portfolio = new Portfolio({
        userId,
        title: 'My Portfolio',
        items: []
      });
    }
    
    // Create new portfolio item
    const newItem = {
      title: req.body.title,
      description: req.body.description,
      type: req.body.type || 'project',
      mediaType: req.body.mediaType,
      tags: req.body.tags || [],
      skills: req.body.skills || [],
      featured: req.body.featured || false,
      visibility: req.body.visibility || 'public',
      courseId: req.body.courseId
    };
    
    // Handle media URL based on type
    if (req.body.mediaType === 'link' || req.body.mediaType === 'embed') {
      newItem.mediaUrl = req.body.mediaUrl;
    } else if (req.files && req.files.mediaFile) {
      newItem.mediaUrl = getFileUrl(req, req.files.mediaFile[0].filename);
    } else {
      return res.status(400).json({ message: 'Media file or URL is required' });
    }
    
    // Handle thumbnail
    if (req.files && req.files.thumbnailFile) {
      newItem.thumbnailUrl = getFileUrl(req, req.files.thumbnailFile[0].filename);
    } else if (req.body.thumbnailUrl) {
      newItem.thumbnailUrl = req.body.thumbnailUrl;
    }
    
    // Add item to portfolio
    portfolio.items.push(newItem);
    await portfolio.save();
    
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error adding portfolio item:', error);
    res.status(500).json({ message: 'Failed to add portfolio item', error: error.message });
  }
};

/**
 * Update a portfolio item
 */
exports.updatePortfolioItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const itemId = req.params.itemId;
    
    // Find user's portfolio
    const portfolio = await Portfolio.findOne({ userId });
    
    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found' });
    }
    
    // Find the item in the portfolio
    const itemIndex = portfolio.items.findIndex(item => item._id.toString() === itemId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Portfolio item not found' });
    }
    
    // Update item fields
    const item = portfolio.items[itemIndex];
    
    item.title = req.body.title || item.title;
    item.description = req.body.description || item.description;
    item.type = req.body.type || item.type;
    item.tags = req.body.tags || item.tags;
    item.skills = req.body.skills || item.skills;
    item.featured = req.body.featured !== undefined ? req.body.featured : item.featured;
    item.visibility = req.body.visibility || item.visibility;
    item.courseId = req.body.courseId || item.courseId;
    
    // Handle media URL if provided
    if (req.body.mediaType) {
      item.mediaType = req.body.mediaType;
      
      if (req.body.mediaType === 'link' || req.body.mediaType === 'embed') {
        if (req.body.mediaUrl) {
          item.mediaUrl = req.body.mediaUrl;
        }
      } else if (req.files && req.files.mediaFile) {
        item.mediaUrl = getFileUrl(req, req.files.mediaFile[0].filename);
      }
    }
    
    // Handle thumbnail if provided
    if (req.files && req.files.thumbnailFile) {
      item.thumbnailUrl = getFileUrl(req, req.files.thumbnailFile[0].filename);
    } else if (req.body.thumbnailUrl) {
      item.thumbnailUrl = req.body.thumbnailUrl;
    }
    
    // Save updated portfolio
    await portfolio.save();
    
    res.status(200).json(item);
  } catch (error) {
    console.error('Error updating portfolio item:', error);
    res.status(500).json({ message: 'Failed to update portfolio item', error: error.message });
  }
};

/**
 * Delete a portfolio item
 */
exports.deletePortfolioItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const itemId = req.params.itemId;
    
    // Find user's portfolio
    const portfolio = await Portfolio.findOne({ userId });
    
    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found' });
    }
    
    // Find the item in the portfolio
    const itemIndex = portfolio.items.findIndex(item => item._id.toString() === itemId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Portfolio item not found' });
    }
    
    // Remove item from portfolio
    portfolio.items.splice(itemIndex, 1);
    await portfolio.save();
    
    res.status(200).json({ message: 'Portfolio item deleted successfully' });
  } catch (error) {
    console.error('Error deleting portfolio item:', error);
    res.status(500).json({ message: 'Failed to delete portfolio item', error: error.message });
  }
};

/**
 * Get user's own portfolio
 */
exports.getMyPortfolio = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Find user's portfolio
    const portfolio = await Portfolio.findOne({ userId })
      .populate('userId', 'name email avatar')
      .populate('items.courseId', 'title slug');
    
    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found' });
    }
    
    res.status(200).json(portfolio);
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ message: 'Failed to fetch portfolio', error: error.message });
  }
};

/**
 * Get a public portfolio by ID or custom URL
 */
exports.getPortfolio = async (req, res) => {
  try {
    const portfolioIdentifier = req.params.identifier;
    let portfolio;
    
    // Check if identifier is a valid ObjectId
    if (mongoose.Types.ObjectId.isValid(portfolioIdentifier)) {
      portfolio = await Portfolio.findOne({ 
        _id: portfolioIdentifier,
        isPublic: true
      })
      .populate('userId', 'name email avatar')
      .populate('items.courseId', 'title slug');
    } else {
      // Try to find by custom URL
      portfolio = await Portfolio.findOne({ 
        customUrl: portfolioIdentifier,
        isPublic: true
      })
      .populate('userId', 'name email avatar')
      .populate('items.courseId', 'title slug');
    }
    
    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found or is private' });
    }
    
    // Increment view count
    portfolio.viewCount += 1;
    await portfolio.save();
    
    res.status(200).json(portfolio);
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ message: 'Failed to fetch portfolio', error: error.message });
  }
};

/**
 * Get featured portfolios
 */
exports.getFeaturedPortfolios = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Find public portfolios with featured items
    const portfolios = await Portfolio.find({ 
      isPublic: true,
      'items.featured': true
    })
    .populate('userId', 'name email avatar')
    .limit(limit);
    
    res.status(200).json(portfolios);
  } catch (error) {
    console.error('Error fetching featured portfolios:', error);
    res.status(500).json({ message: 'Failed to fetch featured portfolios', error: error.message });
  }
};

/**
 * Get portfolios by course
 */
exports.getPortfoliosByCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    
    // Find public portfolios with items from the specified course
    const portfolios = await Portfolio.find({ 
      isPublic: true,
      'items.courseId': courseId
    })
    .populate('userId', 'name email avatar')
    .populate('items.courseId', 'title slug');
    
    res.status(200).json(portfolios);
  } catch (error) {
    console.error('Error fetching course portfolios:', error);
    res.status(500).json({ message: 'Failed to fetch course portfolios', error: error.message });
  }
};

// Export multer upload for use in routes
exports.uploadPortfolioFiles = upload;
