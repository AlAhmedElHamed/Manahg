const Coupon = require('../models/coupon.model');
const SubscriptionTier = require('../models/subscriptionTier.model');

/**
 * Controller for managing promotional coupons
 */
const couponController = {
  /**
   * Get all coupons (admin only)
   */
  async getAllCoupons(req, res) {
    try {
      const coupons = await Coupon.find()
        .populate('applicableTiers', 'name')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
      
      res.status(200).json(coupons);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching coupons', error: error.message });
    }
  },

  /**
   * Get a specific coupon by ID (admin only)
   */
  async getCouponById(req, res) {
    try {
      const coupon = await Coupon.findById(req.params.id)
        .populate('applicableTiers', 'name')
        .populate('createdBy', 'name email');
      
      if (!coupon) {
        return res.status(404).json({ message: 'Coupon not found' });
      }
      
      res.status(200).json(coupon);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching coupon', error: error.message });
    }
  },

  /**
   * Create a new coupon (admin only)
   */
  async createCoupon(req, res) {
    try {
      const couponData = {
        ...req.body,
        createdBy: req.user.id
      };
      
      const newCoupon = new Coupon(couponData);
      const savedCoupon = await newCoupon.save();
      
      res.status(201).json(savedCoupon);
    } catch (error) {
      res.status(500).json({ message: 'Error creating coupon', error: error.message });
    }
  },

  /**
   * Update a coupon (admin only)
   */
  async updateCoupon(req, res) {
    try {
      const updatedCoupon = await Coupon.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      
      if (!updatedCoupon) {
        return res.status(404).json({ message: 'Coupon not found' });
      }
      
      res.status(200).json(updatedCoupon);
    } catch (error) {
      res.status(500).json({ message: 'Error updating coupon', error: error.message });
    }
  },

  /**
   * Delete a coupon (admin only)
   */
  async deleteCoupon(req, res) {
    try {
      const deletedCoupon = await Coupon.findByIdAndDelete(req.params.id);
      
      if (!deletedCoupon) {
        return res.status(404).json({ message: 'Coupon not found' });
      }
      
      res.status(200).json({ message: 'Coupon deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Error deleting coupon', error: error.message });
    }
  },

  /**
   * Validate a coupon code
   */
  async validateCoupon(req, res) {
    try {
      const { code, tierId } = req.body;
      
      if (!code) {
        return res.status(400).json({ message: 'Coupon code is required' });
      }
      
      const coupon = await Coupon.findOne({ 
        code: code.toUpperCase(),
        isActive: true
      }).populate('applicableTiers');
      
      if (!coupon) {
        return res.status(404).json({ message: 'Invalid coupon code' });
      }
      
      // Check if coupon is valid
      if (!coupon.isValid()) {
        return res.status(400).json({ message: 'Coupon has expired or reached maximum uses' });
      }
      
      // Check if coupon is applicable to the selected tier
      if (tierId && coupon.applicableTiers.length > 0) {
        const tierIds = coupon.applicableTiers.map(tier => tier._id.toString());
        if (!tierIds.includes(tierId)) {
          return res.status(400).json({ message: 'Coupon not applicable to selected subscription tier' });
        }
      }
      
      // Check if first-time subscriber requirement is met
      if (coupon.firstTimeSubscribersOnly) {
        const hasSubscription = await req.user.hasActiveSubscription();
        if (hasSubscription) {
          return res.status(400).json({ message: 'Coupon is for first-time subscribers only' });
        }
      }
      
      // If all checks pass, return the coupon details
      const couponDetails = {
        id: coupon._id,
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      };
      
      res.status(200).json({ 
        message: 'Coupon is valid',
        coupon: couponDetails
      });
    } catch (error) {
      res.status(500).json({ message: 'Error validating coupon', error: error.message });
    }
  },

  /**
   * Apply a coupon to a price
   */
  async applyCoupon(req, res) {
    try {
      const { code, tierId, billingCycle } = req.body;
      
      if (!code || !tierId) {
        return res.status(400).json({ message: 'Coupon code and tier ID are required' });
      }
      
      // Find the coupon
      const coupon = await Coupon.findOne({ 
        code: code.toUpperCase(),
        isActive: true
      });
      
      if (!coupon || !coupon.isValid()) {
        return res.status(404).json({ message: 'Invalid or expired coupon code' });
      }
      
      // Find the subscription tier
      const tier = await SubscriptionTier.findById(tierId);
      if (!tier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      
      // Check if coupon is applicable to the selected tier
      if (coupon.applicableTiers.length > 0 && !coupon.applicableTiers.includes(tierId)) {
        return res.status(400).json({ message: 'Coupon not applicable to selected subscription tier' });
      }
      
      // Get the original price based on billing cycle
      const originalPrice = billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
      
      // Apply the discount
      const discountedPrice = coupon.applyDiscount(originalPrice);
      
      // Calculate savings
      const savings = originalPrice - discountedPrice;
      const savingsPercentage = Math.round((savings / originalPrice) * 100);
      
      res.status(200).json({
        originalPrice,
        discountedPrice,
        savings,
        savingsPercentage,
        couponCode: coupon.code
      });
    } catch (error) {
      res.status(500).json({ message: 'Error applying coupon', error: error.message });
    }
  },

  /**
   * Redeem a coupon (used when a subscription is created with a coupon)
   */
  async redeemCoupon(req, res) {
    try {
      const { code } = req.body;
      
      if (!code) {
        return res.status(400).json({ message: 'Coupon code is required' });
      }
      
      const coupon = await Coupon.findOne({ 
        code: code.toUpperCase(),
        isActive: true
      });
      
      if (!coupon || !coupon.isValid()) {
        return res.status(404).json({ message: 'Invalid or expired coupon code' });
      }
      
      // Increment the used count
      await coupon.incrementUsedCount();
      
      res.status(200).json({ message: 'Coupon redeemed successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Error redeeming coupon', error: error.message });
    }
  }
};

module.exports = couponController;
