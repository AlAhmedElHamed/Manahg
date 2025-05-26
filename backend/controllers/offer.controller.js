const Offer = require('../models/offer.model');
const mongoose = require('mongoose');

/**
 * Controller for managing offers
 */
const offerController = {
  /**
   * Get all offers with filtering options
   */
  async getOffers(req, res) {
    try {
      const { 
        status, 
        type,
        limit = 10, 
        page = 1, 
        sortBy = 'createdAt', 
        sortOrder = 'desc',
        search,
        active = false
      } = req.query;
      
      const query = {};
      
      // Apply status filter if provided
      if (status) {
        query.status = status;
      }
      
      // Apply type filter if provided
      if (type) {
        query.type = type;
      }
      
      // Apply active filter (only return currently active offers)
      if (active === 'true') {
        const now = new Date();
        query.status = 'active';
        query.validFrom = { $lte: now };
        query.$or = [
          { validUntil: { $exists: false } },
          { validUntil: null },
          { validUntil: { $gt: now } }
        ];
        
        // Check usage limits
        query.$or.push(
          { 'usageLimits.total': { $exists: false } },
          { 'usageLimits.total': null },
          { $expr: { $lt: ['$usageCount', '$usageLimits.total'] } }
        );
      }
      
      // Apply search filter if provided
      if (search) {
        query.$or = query.$or || [];
        query.$or.push(
          { name: { $regex: search, $options: 'i' } },
          { code: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        );
      }
      
      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const offers = await Offer.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('createdBy', 'name email')
        .populate('applicableTo.courses', 'name slug')
        .populate('applicableTo.bundles', 'name slug');
      
      const total = await Offer.countDocuments(query);
      
      res.status(200).json({
        offers,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching offers:', error);
      res.status(500).json({ message: 'Error fetching offers', error: error.message });
    }
  },

  /**
   * Get offer by ID or code
   */
  async getOffer(req, res) {
    try {
      const { idOrCode } = req.params;
      
      // Check if the parameter is an ObjectId or a code
      const isObjectId = mongoose.Types.ObjectId.isValid(idOrCode);
      
      const query = isObjectId 
        ? { _id: idOrCode } 
        : { code: idOrCode.toUpperCase() };
      
      const offer = await Offer.findOne(query)
        .populate('createdBy', 'name email')
        .populate('applicableTo.courses', 'name slug thumbnail price')
        .populate('applicableTo.bundles', 'name slug pricing')
        .populate('applicableTo.subscriptions', 'name price');
      
      if (!offer) {
        return res.status(404).json({ message: 'Offer not found' });
      }
      
      res.status(200).json(offer);
    } catch (error) {
      console.error('Error fetching offer:', error);
      res.status(500).json({ message: 'Error fetching offer', error: error.message });
    }
  },

  /**
   * Create a new offer
   */
  async createOffer(req, res) {
    try {
      const userId = req.user.id;
      const offerData = req.body;
      
      // Validate required fields
      if (!offerData.name || !offerData.type || offerData.value === undefined) {
        return res.status(400).json({ 
          message: 'Offer name, type, and value are required' 
        });
      }
      
      // Create new offer
      const offer = new Offer({
        ...offerData,
        createdBy: userId,
        updatedBy: userId
      });
      
      await offer.save();
      
      res.status(201).json(offer);
    } catch (error) {
      console.error('Error creating offer:', error);
      res.status(500).json({ message: 'Error creating offer', error: error.message });
    }
  },

  /**
   * Update an offer
   */
  async updateOffer(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Find the offer
      const offer = await Offer.findById(id);
      
      if (!offer) {
        return res.status(404).json({ message: 'Offer not found' });
      }
      
      // Update fields
      Object.keys(updates).forEach(key => {
        if (key !== '_id' && key !== 'createdAt' && key !== 'createdBy' && key !== 'usageCount') {
          if (key === 'applicableTo' || key === 'userRestrictions' || key === 'display' || key === 'usageLimits') {
            offer[key] = { ...offer[key], ...updates[key] };
          } else {
            offer[key] = updates[key];
          }
        }
      });
      
      // Update metadata
      offer.updatedBy = userId;
      offer.updatedAt = Date.now();
      
      await offer.save();
      
      res.status(200).json(offer);
    } catch (error) {
      console.error('Error updating offer:', error);
      res.status(500).json({ message: 'Error updating offer', error: error.message });
    }
  },

  /**
   * Delete an offer
   */
  async deleteOffer(req, res) {
    try {
      const { id } = req.params;
      
      const result = await Offer.findByIdAndDelete(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Offer not found' });
      }
      
      res.status(200).json({ message: 'Offer deleted successfully' });
    } catch (error) {
      console.error('Error deleting offer:', error);
      res.status(500).json({ message: 'Error deleting offer', error: error.message });
    }
  },

  /**
   * Validate an offer code
   */
  async validateOffer(req, res) {
    try {
      const { code } = req.params;
      const { userId, cartItems, subtotal } = req.body;
      
      // Find the offer by code
      const offer = await Offer.findOne({ 
        code: code.toUpperCase(),
        status: 'active'
      });
      
      if (!offer) {
        return res.status(404).json({ 
          valid: false,
          message: 'Invalid offer code' 
        });
      }
      
      // Check if offer is valid for this user
      const isValid = offer.isValidForUser(userId);
      
      if (!isValid) {
        return res.status(400).json({
          valid: false,
          message: 'This offer is not valid for your account or has expired'
        });
      }
      
      // Check minimum purchase requirements
      if (offer.minimumPurchase.amount > 0 && subtotal < offer.minimumPurchase.amount) {
        return res.status(400).json({
          valid: false,
          message: `This offer requires a minimum purchase of ${offer.currency} ${offer.minimumPurchase.amount}`
        });
      }
      
      // Calculate discount
      const discountAmount = offer.calculateDiscount(subtotal, cartItems);
      
      res.status(200).json({
        valid: true,
        offer: {
          id: offer._id,
          code: offer.code,
          name: offer.name,
          type: offer.type,
          value: offer.value
        },
        discountAmount,
        message: 'Offer applied successfully'
      });
    } catch (error) {
      console.error('Error validating offer:', error);
      res.status(500).json({ 
        valid: false,
        message: 'Error validating offer', 
        error: error.message 
      });
    }
  },

  /**
   * Apply an offer (record usage)
   */
  async applyOffer(req, res) {
    try {
      const { code } = req.params;
      const { userId, orderId } = req.body;
      
      // Find the offer by code
      const offer = await Offer.findOne({ code: code.toUpperCase() });
      
      if (!offer) {
        return res.status(404).json({ message: 'Offer not found' });
      }
      
      // Check if offer is valid
      const isValid = offer.isValidForUser(userId);
      
      if (!isValid) {
        return res.status(400).json({ message: 'This offer is not valid or has expired' });
      }
      
      // Record usage
      await offer.recordUsage(userId);
      
      res.status(200).json({
        message: 'Offer applied successfully',
        offer: {
          id: offer._id,
          code: offer.code,
          name: offer.name
        }
      });
    } catch (error) {
      console.error('Error applying offer:', error);
      res.status(500).json({ message: 'Error applying offer', error: error.message });
    }
  },

  /**
   * Update offer status
   */
  async updateOfferStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !['active', 'inactive', 'expired'].includes(status)) {
        return res.status(400).json({ message: 'Valid status is required' });
      }
      
      // Find and update the offer
      const offer = await Offer.findByIdAndUpdate(
        id,
        { status, updatedAt: Date.now() },
        { new: true }
      );
      
      if (!offer) {
        return res.status(404).json({ message: 'Offer not found' });
      }
      
      res.status(200).json(offer);
    } catch (error) {
      console.error('Error updating offer status:', error);
      res.status(500).json({ message: 'Error updating offer status', error: error.message });
    }
  }
};

module.exports = offerController;
