const User = require('../models/user.model');
const SubscriptionTier = require('../models/subscriptionTier.model');

/**
 * Middleware to check if a user has access to a feature based on their subscription tier
 * @param {string} featureName - The name of the feature to check access for
 * @returns {function} - Express middleware function
 */
const checkFeatureAccess = (featureName) => {
  return async (req, res, next) => {
    try {
      // Skip check for admin users
      if (req.user && req.user.role === 'admin') {
        return next();
      }

      const userId = req.user.id;
      const user = await User.findById(userId).populate('subscriptionTier');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check if user has an active subscription
      if (!user.hasActiveSubscription()) {
        return res.status(403).json({ 
          message: 'Subscription required',
          subscriptionRequired: true
        });
      }

      // Check if user's subscription tier allows access to the feature
      const canAccess = await user.canAccessFeature(featureName);
      
      if (!canAccess) {
        return res.status(403).json({ 
          message: 'Feature not available in your subscription tier',
          upgradeRequired: true
        });
      }

      next();
    } catch (error) {
      console.error('Subscription check error:', error);
      res.status(500).json({ message: 'Error checking subscription access', error: error.message });
    }
  };
};

/**
 * Middleware to check if a user can use a specific role based on their subscription tier
 * @param {string} roleName - The name of the role to check
 * @returns {function} - Express middleware function
 */
const checkRoleAccess = (roleName) => {
  return async (req, res, next) => {
    try {
      // Skip check for admin users
      if (req.user && req.user.role === 'admin') {
        return next();
      }

      const userId = req.user.id;
      const user = await User.findById(userId).populate('subscriptionTier');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check if user has an active subscription
      if (!user.hasActiveSubscription()) {
        return res.status(403).json({ 
          message: 'Subscription required',
          subscriptionRequired: true
        });
      }

      // Check if user's subscription tier allows the role
      const canUseRole = await user.canUseRole(roleName);
      
      if (!canUseRole) {
        return res.status(403).json({ 
          message: `Your subscription tier doesn't allow the ${roleName} role`,
          upgradeRequired: true
        });
      }

      next();
    } catch (error) {
      console.error('Role access check error:', error);
      res.status(500).json({ message: 'Error checking role access', error: error.message });
    }
  };
};

/**
 * Middleware to check if a user is within their subscription limits
 * @param {string} limitType - The type of limit to check (students, courses, storage, etc.)
 * @param {function} getCurrentCount - Function to get the current count for the limit
 * @returns {function} - Express middleware function
 */
const checkSubscriptionLimit = (limitType, getCurrentCount) => {
  return async (req, res, next) => {
    try {
      // Skip check for admin users
      if (req.user && req.user.role === 'admin') {
        return next();
      }

      const userId = req.user.id;
      const user = await User.findById(userId).populate('subscriptionTier');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check if user has an active subscription
      if (!user.hasActiveSubscription()) {
        return res.status(403).json({ 
          message: 'Subscription required',
          subscriptionRequired: true
        });
      }

      // Get the current count for the limit
      const currentCount = await getCurrentCount(req);
      
      // Check if user is within their subscription limits
      const isWithinLimit = await user.isWithinLimits(limitType, currentCount);
      
      if (!isWithinLimit) {
        return res.status(403).json({ 
          message: `You have reached your ${limitType} limit for your subscription tier`,
          upgradeRequired: true,
          limitReached: true,
          limitType
        });
      }

      next();
    } catch (error) {
      console.error('Subscription limit check error:', error);
      res.status(500).json({ message: 'Error checking subscription limits', error: error.message });
    }
  };
};

module.exports = {
  checkFeatureAccess,
  checkRoleAccess,
  checkSubscriptionLimit
};
