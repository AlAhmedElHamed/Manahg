const Subscription = require('../models/subscription.model');
const SubscriptionTier = require('../models/subscriptionTier.model');
const User = require('../models/user.model');

/**
 * Controller for managing user subscriptions
 */
const subscriptionController = {
  /**
   * Get current user's subscription
   */
  async getCurrentSubscription(req, res) {
    try {
      const userId = req.user.id;
      
      // Find user and populate subscription details
      const user = await User.findById(userId)
        .populate({
          path: 'currentSubscription',
          populate: {
            path: 'tier',
            model: 'SubscriptionTier'
          }
        });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      if (!user.currentSubscription) {
        return res.status(200).json({ 
          status: 'none',
          message: 'No active subscription' 
        });
      }
      
      res.status(200).json(user.currentSubscription);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching subscription', error: error.message });
    }
  },

  /**
   * Get user's subscription history
   */
  async getSubscriptionHistory(req, res) {
    try {
      const userId = req.user.id;
      
      // Find all subscriptions for the user
      const subscriptions = await Subscription.find({ user: userId })
        .populate('tier')
        .sort({ startDate: -1 });
      
      res.status(200).json(subscriptions);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching subscription history', error: error.message });
    }
  },

  /**
   * Create a new subscription
   */
  async createSubscription(req, res) {
    try {
      const { tierId, paymentMethod, billingCycle, couponCode } = req.body;
      const userId = req.user.id;
      
      // Find the subscription tier
      const tier = await SubscriptionTier.findById(tierId);
      if (!tier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      
      // Calculate base price based on billing cycle
      let price = billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
      let appliedCoupon = null;
      
      // Apply coupon if provided
      if (couponCode) {
        try {
          const Coupon = require('../models/coupon.model');
          const coupon = await Coupon.findOne({ 
            code: couponCode.toUpperCase(),
            isActive: true
          });
          
          if (coupon && coupon.isValid()) {
            // Check if coupon is applicable to this tier
            if (coupon.applicableTiers.length === 0 || 
                coupon.applicableTiers.includes(tierId)) {
              // Apply discount
              const originalPrice = price;
              price = coupon.applyDiscount(price);
              
              // Record coupon usage
              await coupon.incrementUsedCount();
              
              // Store coupon information
              appliedCoupon = {
                code: coupon.code,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                originalPrice,
                discountedPrice: price
              };
            }
          }
        } catch (couponError) {
          console.error('Error applying coupon:', couponError);
          // Continue without coupon if there's an error
        }
      }
      
      // Calculate period end date
      const startDate = new Date();
      const currentPeriodEnd = new Date();
      if (billingCycle === 'annual') {
        currentPeriodEnd.setFullYear(currentPeriodEnd.getFullYear() + 1);
      } else {
        currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);
      }
      
      // Create the subscription
      const subscription = new Subscription({
        user: userId,
        tier: tierId,
        status: tier.trialDays > 0 ? 'trialing' : 'active',
        paymentMethod,
        billingCycle,
        price,
        startDate,
        currentPeriodStart: startDate,
        currentPeriodEnd,
        coupon: appliedCoupon
      });
      
      // If there's a trial period, set trial dates
      if (tier.trialDays > 0) {
        subscription.trialStart = startDate;
        const trialEnd = new Date(startDate);
        trialEnd.setDate(trialEnd.getDate() + tier.trialDays);
        subscription.trialEnd = trialEnd;
      }
      
      // Save the subscription
      const savedSubscription = await subscription.save();
      
      // Update user with subscription information
      await User.findByIdAndUpdate(userId, {
        currentSubscription: savedSubscription._id,
        subscriptionTier: tierId,
        subscriptionStatus: savedSubscription.status,
        $push: {
          subscriptionHistory: {
            subscription: savedSubscription._id,
            startDate,
            status: savedSubscription.status
          }
        }
      });
      
      res.status(201).json(savedSubscription);
    } catch (error) {
      res.status(500).json({ message: 'Error creating subscription', error: error.message });
    }
  },

  /**
   * Cancel a subscription
   */
  async cancelSubscription(req, res) {
    try {
      const userId = req.user.id;
      const { reason } = req.body;
      
      // Find the user's current subscription
      const user = await User.findById(userId).populate('currentSubscription');
      
      if (!user || !user.currentSubscription) {
        return res.status(404).json({ message: 'No active subscription found' });
      }
      
      const subscription = await Subscription.findById(user.currentSubscription._id);
      
      if (!subscription) {
        return res.status(404).json({ message: 'Subscription not found' });
      }
      
      // Update subscription status
      subscription.status = 'canceled';
      subscription.cancelAtPeriodEnd = true;
      subscription.canceledAt = new Date();
      subscription.cancelReason = reason || 'User canceled';
      
      await subscription.save();
      
      // Update user subscription status
      user.subscriptionStatus = 'canceled';
      await user.save();
      
      // Update subscription history
      await User.findByIdAndUpdate(userId, {
        $push: {
          subscriptionHistory: {
            subscription: subscription._id,
            endDate: subscription.currentPeriodEnd,
            status: 'canceled'
          }
        }
      });
      
      res.status(200).json({ 
        message: 'Subscription canceled successfully',
        subscription
      });
    } catch (error) {
      res.status(500).json({ message: 'Error canceling subscription', error: error.message });
    }
  },

  /**
   * Change subscription tier
   */
  async changeSubscriptionTier(req, res) {
    try {
      const userId = req.user.id;
      const { tierId, billingCycle } = req.body;
      
      // Find the user's current subscription
      const user = await User.findById(userId).populate('currentSubscription');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Find the new tier
      const newTier = await SubscriptionTier.findById(tierId);
      if (!newTier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      
      // Calculate new price based on billing cycle
      const newPrice = billingCycle === 'annual' ? newTier.annualPrice : newTier.monthlyPrice;
      
      let subscription;
      
      // If user has an existing subscription, update it
      if (user.currentSubscription) {
        subscription = await Subscription.findById(user.currentSubscription._id);
        
        if (!subscription) {
          return res.status(404).json({ message: 'Subscription not found' });
        }
        
        // End the current subscription period
        const oldEndDate = subscription.currentPeriodEnd;
        
        // Update subscription with new tier
        subscription.tier = tierId;
        subscription.billingCycle = billingCycle || subscription.billingCycle;
        subscription.price = newPrice;
        subscription.currentPeriodStart = new Date();
        
        // Calculate new period end date
        const newPeriodEnd = new Date();
        if (billingCycle === 'annual') {
          newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
        } else {
          newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
        }
        subscription.currentPeriodEnd = newPeriodEnd;
        
        await subscription.save();
        
        // Update subscription history
        await User.findByIdAndUpdate(userId, {
          $push: {
            subscriptionHistory: {
              subscription: subscription._id,
              startDate: new Date(),
              endDate: oldEndDate,
              status: 'changed'
            }
          }
        });
      } else {
        // Create a new subscription
        const startDate = new Date();
        const currentPeriodEnd = new Date();
        if (billingCycle === 'annual') {
          currentPeriodEnd.setFullYear(currentPeriodEnd.getFullYear() + 1);
        } else {
          currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);
        }
        
        subscription = new Subscription({
          user: userId,
          tier: tierId,
          status: 'active',
          paymentMethod: req.body.paymentMethod || 'credit_card',
          billingCycle: billingCycle || 'monthly',
          price: newPrice,
          startDate,
          currentPeriodStart: startDate,
          currentPeriodEnd
        });
        
        await subscription.save();
      }
      
      // Update user with new subscription information
      await User.findByIdAndUpdate(userId, {
        currentSubscription: subscription._id,
        subscriptionTier: tierId,
        subscriptionStatus: 'active'
      });
      
      res.status(200).json({
        message: 'Subscription updated successfully',
        subscription
      });
    } catch (error) {
      res.status(500).json({ message: 'Error changing subscription tier', error: error.message });
    }
  },

  /**
   * Check if user can access a feature
   */
  async checkFeatureAccess(req, res) {
    try {
      const userId = req.user.id;
      const { featureName } = req.params;
      
      const user = await User.findById(userId).populate('subscriptionTier');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const canAccess = await user.canAccessFeature(featureName);
      
      res.status(200).json({ canAccess });
    } catch (error) {
      res.status(500).json({ message: 'Error checking feature access', error: error.message });
    }
  }
};

module.exports = subscriptionController;
