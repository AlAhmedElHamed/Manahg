const Certificate = require('../models/certificate.model');
const User = require('../models/user.model');
const Transaction = require('../models/transaction.model');
const blockchainService = require('./blockchainVerification.service');
const { createHash } = require('crypto');

/**
 * Certificate Marketplace Service
 * 
 * Handles listing, searching, and transferring certificates in the marketplace
 */

/**
 * List a certificate on the marketplace
 * @param {String} certificateId - The certificate ID
 * @param {Object} listingData - Data for marketplace listing
 * @param {Number} listingData.price - Price of the certificate
 * @param {String} listingData.currency - Currency for the price
 * @param {Boolean} listingData.transferable - Whether the certificate is transferable
 * @param {String} listingData.visibility - Visibility setting (public, private, unlisted)
 * @param {Array} listingData.tags - Tags for the certificate
 * @param {String} listingData.description - Marketplace description
 * @returns {Promise<Object>} - Updated certificate
 */
exports.listCertificate = async (certificateId, listingData) => {
  try {
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      throw new Error('Certificate not found');
    }
    
    // Verify certificate is active
    if (certificate.status !== 'active') {
      throw new Error(`Cannot list certificate with status: ${certificate.status}`);
    }
    
    // Verify certificate is blockchain verified
    if (!certificate.blockchainVerified) {
      throw new Error('Certificate must be blockchain verified before listing on marketplace');
    }
    
    // Update certificate with marketplace data
    certificate.marketplace = {
      listed: true,
      price: listingData.price,
      currency: listingData.currency || 'USD',
      listedDate: new Date(),
      transferable: listingData.transferable !== undefined ? listingData.transferable : true,
      visibility: listingData.visibility || 'public',
      tags: listingData.tags || [],
      description: listingData.description || '',
      salesCount: 0,
      viewCount: 0,
      transferHistory: []
    };
    
    await certificate.save();
    
    return certificate;
  } catch (error) {
    console.error('Error listing certificate on marketplace:', error);
    throw error;
  }
};

/**
 * Unlist a certificate from the marketplace
 * @param {String} certificateId - The certificate ID
 * @returns {Promise<Object>} - Updated certificate
 */
exports.unlistCertificate = async (certificateId) => {
  try {
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      throw new Error('Certificate not found');
    }
    
    // Update certificate marketplace status
    if (certificate.marketplace) {
      certificate.marketplace.listed = false;
    }
    
    await certificate.save();
    
    return certificate;
  } catch (error) {
    console.error('Error unlisting certificate from marketplace:', error);
    throw error;
  }
};

/**
 * Search certificates in the marketplace
 * @param {Object} filters - Search filters
 * @param {String} filters.query - Search query for title and description
 * @param {Array} filters.tags - Tags to filter by
 * @param {String} filters.issuer - Issuer name to filter by
 * @param {Number} filters.minPrice - Minimum price
 * @param {Number} filters.maxPrice - Maximum price
 * @param {String} filters.currency - Currency to filter by
 * @param {Number} page - Page number for pagination
 * @param {Number} limit - Number of results per page
 * @param {String} sortBy - Field to sort by
 * @param {Number} sortOrder - Sort order (1 for ascending, -1 for descending)
 * @returns {Promise<Object>} - Search results with pagination
 */
exports.searchMarketplace = async (filters = {}, page = 1, limit = 20, sortBy = 'marketplace.listedDate', sortOrder = -1) => {
  try {
    const query = {
      'marketplace.listed': true,
      'marketplace.visibility': 'public',
      'status': 'active'
    };
    
    // Add text search if query provided
    if (filters.query) {
      query.$or = [
        { title: { $regex: filters.query, $options: 'i' } },
        { 'marketplace.description': { $regex: filters.query, $options: 'i' } },
        { issuerName: { $regex: filters.query, $options: 'i' } }
      ];
    }
    
    // Add tag filter
    if (filters.tags && filters.tags.length > 0) {
      query['marketplace.tags'] = { $in: filters.tags };
    }
    
    // Add issuer filter
    if (filters.issuer) {
      query.issuerName = { $regex: filters.issuer, $options: 'i' };
    }
    
    // Add price range filters
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query['marketplace.price'] = {};
      
      if (filters.minPrice !== undefined) {
        query['marketplace.price'].$gte = filters.minPrice;
      }
      
      if (filters.maxPrice !== undefined) {
        query['marketplace.price'].$lte = filters.maxPrice;
      }
    }
    
    // Add currency filter
    if (filters.currency) {
      query['marketplace.currency'] = filters.currency;
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Create sort object
    const sort = {};
    sort[sortBy] = sortOrder;
    
    // Execute query with pagination
    const certificates = await Certificate.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email')
      .populate('courseId', 'title');
    
    // Get total count for pagination
    const totalCount = await Certificate.countDocuments(query);
    
    return {
      certificates,
      pagination: {
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
        hasNextPage: page < Math.ceil(totalCount / limit),
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error searching marketplace:', error);
    throw error;
  }
};

/**
 * Get marketplace listing details for a certificate
 * @param {String} certificateId - The certificate ID
 * @returns {Promise<Object>} - Certificate with marketplace details
 */
exports.getMarketplaceListing = async (certificateId) => {
  try {
    const certificate = await Certificate.findOne({ 
      certificateId,
      'marketplace.listed': true,
      status: 'active'
    })
    .populate('userId', 'name email')
    .populate('courseId', 'title');
    
    if (!certificate) {
      throw new Error('Certificate listing not found');
    }
    
    // Increment view count
    certificate.marketplace.viewCount += 1;
    await certificate.save();
    
    return certificate;
  } catch (error) {
    console.error('Error getting marketplace listing:', error);
    throw error;
  }
};

/**
 * Transfer certificate ownership
 * @param {String} certificateId - The certificate ID
 * @param {String} fromUserId - User ID of current owner
 * @param {String} toUserId - User ID of new owner
 * @param {Object} transactionData - Data about the transaction
 * @returns {Promise<Object>} - Updated certificate
 */
exports.transferCertificate = async (certificateId, fromUserId, toUserId, transactionData) => {
  try {
    // Find certificate
    const certificate = await Certificate.findOne({ 
      certificateId,
      userId: fromUserId,
      status: 'active'
    });
    
    if (!certificate) {
      throw new Error('Certificate not found or not owned by seller');
    }
    
    // Verify certificate is transferable
    if (certificate.marketplace && !certificate.marketplace.transferable) {
      throw new Error('This certificate is not transferable');
    }
    
    // Find buyer and seller
    const buyer = await User.findById(toUserId);
    const seller = await User.findById(fromUserId);
    
    if (!buyer || !seller) {
      throw new Error('Buyer or seller not found');
    }
    
    // Create transaction record
    const transaction = new Transaction({
      type: 'certificate_transfer',
      fromUserId,
      toUserId,
      amount: transactionData.price,
      currency: transactionData.currency,
      status: 'completed',
      metadata: {
        certificateId,
        certificateTitle: certificate.title
      }
    });
    
    await transaction.save();
    
    // Update certificate ownership
    certificate.userId = toUserId;
    certificate.recipientName = buyer.name;
    
    // Update marketplace data
    if (!certificate.marketplace) {
      certificate.marketplace = {
        listed: false,
        transferHistory: []
      };
    } else {
      certificate.marketplace.listed = false;
      certificate.marketplace.salesCount += 1;
      
      if (!certificate.marketplace.transferHistory) {
        certificate.marketplace.transferHistory = [];
      }
    }
    
    // Add transfer to history
    certificate.marketplace.transferHistory.push({
      fromUserId,
      toUserId,
      price: transactionData.price,
      currency: transactionData.currency,
      transactionId: transaction._id,
      date: new Date()
    });
    
    await certificate.save();
    
    // If blockchain verified, update on blockchain
    if (certificate.blockchainVerified) {
      try {
        await blockchainService.updateCertificateOwnership(certificateId, buyer.walletAddress);
      } catch (blockchainError) {
        console.error('Error updating certificate ownership on blockchain:', blockchainError);
        // Continue with the transfer even if blockchain update fails
      }
    }
    
    return certificate;
  } catch (error) {
    console.error('Error transferring certificate:', error);
    throw error;
  }
};

/**
 * Get popular marketplace listings
 * @param {Number} limit - Number of results to return
 * @returns {Promise<Array>} - Popular certificates
 */
exports.getPopularListings = async (limit = 10) => {
  try {
    return await Certificate.find({
      'marketplace.listed': true,
      'marketplace.visibility': 'public',
      'status': 'active'
    })
    .sort({ 'marketplace.viewCount': -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .populate('courseId', 'title');
  } catch (error) {
    console.error('Error getting popular listings:', error);
    throw error;
  }
};

/**
 * Get recent marketplace listings
 * @param {Number} limit - Number of results to return
 * @returns {Promise<Array>} - Recent certificates
 */
exports.getRecentListings = async (limit = 10) => {
  try {
    return await Certificate.find({
      'marketplace.listed': true,
      'marketplace.visibility': 'public',
      'status': 'active'
    })
    .sort({ 'marketplace.listedDate': -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .populate('courseId', 'title');
  } catch (error) {
    console.error('Error getting recent listings:', error);
    throw error;
  }
};

/**
 * Get user's marketplace listings
 * @param {String} userId - User ID
 * @returns {Promise<Array>} - User's certificates
 */
exports.getUserListings = async (userId) => {
  try {
    return await Certificate.find({
      userId,
      'marketplace.listed': true,
      'status': 'active'
    })
    .sort({ 'marketplace.listedDate': -1 })
    .populate('courseId', 'title');
  } catch (error) {
    console.error('Error getting user listings:', error);
    throw error;
  }
};

/**
 * Get marketplace statistics
 * @returns {Promise<Object>} - Marketplace statistics
 */
exports.getMarketplaceStats = async () => {
  try {
    const totalListings = await Certificate.countDocuments({
      'marketplace.listed': true,
      'status': 'active'
    });
    
    const totalSales = await Certificate.aggregate([
      {
        $match: {
          'status': 'active'
        }
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$marketplace.salesCount' }
        }
      }
    ]);
    
    const popularTags = await Certificate.aggregate([
      {
        $match: {
          'marketplace.listed': true,
          'status': 'active'
        }
      },
      {
        $unwind: '$marketplace.tags'
      },
      {
        $group: {
          _id: '$marketplace.tags',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);
    
    return {
      totalListings,
      totalSales: totalSales.length > 0 ? totalSales[0].totalSales : 0,
      popularTags: popularTags.map(tag => ({
        tag: tag._id,
        count: tag.count
      }))
    };
  } catch (error) {
    console.error('Error getting marketplace stats:', error);
    throw error;
  }
};
