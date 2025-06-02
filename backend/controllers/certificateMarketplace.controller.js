const certificateMarketplaceService = require('../services/certificateMarketplace.service');
const Certificate = require('../models/certificate.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');

/**
 * Certificate Marketplace Controller
 * 
 * Handles marketplace operations for certificates
 */

/**
 * List a certificate on the marketplace
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.listCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const listingData = req.body;
    
    // Find certificate to verify ownership
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is authorized (owner of the certificate or admin)
    const isOwner = certificate.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to list this certificate' });
    }
    
    // List certificate on marketplace
    const updatedCertificate = await certificateMarketplaceService.listCertificate(certificateId, listingData);
    
    return res.status(200).json(updatedCertificate);
  } catch (error) {
    console.error('Error listing certificate on marketplace:', error);
    return res.status(500).json({ message: error.message || 'Failed to list certificate on marketplace' });
  }
};

/**
 * Unlist a certificate from the marketplace
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.unlistCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    // Find certificate to verify ownership
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is authorized (owner of the certificate or admin)
    const isOwner = certificate.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to unlist this certificate' });
    }
    
    // Unlist certificate from marketplace
    const updatedCertificate = await certificateMarketplaceService.unlistCertificate(certificateId);
    
    return res.status(200).json(updatedCertificate);
  } catch (error) {
    console.error('Error unlisting certificate from marketplace:', error);
    return res.status(500).json({ message: error.message || 'Failed to unlist certificate from marketplace' });
  }
};

/**
 * Search certificates in the marketplace
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.searchMarketplace = async (req, res) => {
  try {
    const { 
      query, tags, issuer, minPrice, maxPrice, currency,
      page = 1, limit = 20, sortBy = 'marketplace.listedDate', sortOrder = -1
    } = req.query;
    
    // Parse numeric values
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    const parsedSortOrder = parseInt(sortOrder);
    const parsedMinPrice = minPrice ? parseFloat(minPrice) : undefined;
    const parsedMaxPrice = maxPrice ? parseFloat(maxPrice) : undefined;
    
    // Parse tags if provided as comma-separated string
    const parsedTags = tags ? (typeof tags === 'string' ? tags.split(',') : tags) : undefined;
    
    // Create filters object
    const filters = {
      query,
      tags: parsedTags,
      issuer,
      minPrice: parsedMinPrice,
      maxPrice: parsedMaxPrice,
      currency
    };
    
    // Search marketplace
    const results = await certificateMarketplaceService.searchMarketplace(
      filters, parsedPage, parsedLimit, sortBy, parsedSortOrder
    );
    
    return res.status(200).json(results);
  } catch (error) {
    console.error('Error searching marketplace:', error);
    return res.status(500).json({ message: error.message || 'Failed to search marketplace' });
  }
};

/**
 * Get marketplace listing details for a certificate
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getMarketplaceListing = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    // Get marketplace listing
    const certificate = await certificateMarketplaceService.getMarketplaceListing(certificateId);
    
    return res.status(200).json(certificate);
  } catch (error) {
    console.error('Error getting marketplace listing:', error);
    return res.status(500).json({ message: error.message || 'Failed to get marketplace listing' });
  }
};

/**
 * Transfer certificate ownership
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.transferCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const { toUserId, price, currency } = req.body;
    
    // Find certificate to verify ownership
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is authorized (owner of the certificate or admin)
    const isOwner = certificate.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to transfer this certificate' });
    }
    
    // Transfer certificate
    const updatedCertificate = await certificateMarketplaceService.transferCertificate(
      certificateId, 
      req.user._id.toString(), 
      toUserId, 
      { price, currency }
    );
    
    return res.status(200).json(updatedCertificate);
  } catch (error) {
    console.error('Error transferring certificate:', error);
    return res.status(500).json({ message: error.message || 'Failed to transfer certificate' });
  }
};

/**
 * Get popular marketplace listings
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getPopularListings = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const parsedLimit = parseInt(limit);
    
    // Get popular listings
    const listings = await certificateMarketplaceService.getPopularListings(parsedLimit);
    
    return res.status(200).json(listings);
  } catch (error) {
    console.error('Error getting popular listings:', error);
    return res.status(500).json({ message: error.message || 'Failed to get popular listings' });
  }
};

/**
 * Get recent marketplace listings
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getRecentListings = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const parsedLimit = parseInt(limit);
    
    // Get recent listings
    const listings = await certificateMarketplaceService.getRecentListings(parsedLimit);
    
    return res.status(200).json(listings);
  } catch (error) {
    console.error('Error getting recent listings:', error);
    return res.status(500).json({ message: error.message || 'Failed to get recent listings' });
  }
};

/**
 * Get user's marketplace listings
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserListings = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user is authorized (self or admin)
    const isSelf = userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view these listings' });
    }
    
    // Get user's listings
    const listings = await certificateMarketplaceService.getUserListings(userId);
    
    return res.status(200).json(listings);
  } catch (error) {
    console.error('Error getting user listings:', error);
    return res.status(500).json({ message: error.message || 'Failed to get user listings' });
  }
};

/**
 * Get marketplace statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getMarketplaceStats = async (req, res) => {
  try {
    // Get marketplace stats
    const stats = await certificateMarketplaceService.getMarketplaceStats();
    
    return res.status(200).json(stats);
  } catch (error) {
    console.error('Error getting marketplace stats:', error);
    return res.status(500).json({ message: error.message || 'Failed to get marketplace stats' });
  }
};
