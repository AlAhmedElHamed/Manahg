/**
 * School-specific API Rate Limiter Middleware
 * Implements rate limiting based on school subscription tiers
 */

const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const School = require('../models/school.model');
const SchoolSubscription = require('../models/schoolSubscription.model');
const SchoolSubscriptionTier = require('../models/schoolSubscriptionTier.model');

// In-memory cache for school rate limits to avoid database lookups on every request
const schoolRateLimitCache = new Map();
const DEFAULT_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Default rate limits by subscription tier
const DEFAULT_TIER_LIMITS = {
  'free': {
    requestsPerMinute: 60,
    requestsPerHour: 1000,
    requestsPerDay: 10000
  },
  'basic': {
    requestsPerMinute: 120,
    requestsPerHour: 3000,
    requestsPerDay: 30000
  },
  'standard': {
    requestsPerMinute: 300,
    requestsPerHour: 10000,
    requestsPerDay: 100000
  },
  'premium': {
    requestsPerMinute: 600,
    requestsPerHour: 20000,
    requestsPerDay: 200000
  },
  'enterprise': {
    requestsPerMinute: 1200,
    requestsPerHour: 50000,
    requestsPerDay: 500000
  }
};

// Default rate limits by user role
const DEFAULT_ROLE_LIMITS = {
  'admin': {
    requestsPerMinute: 1000,
    requestsPerHour: 30000,
    requestsPerDay: 300000
  },
  'platform_manager': {
    requestsPerMinute: 500,
    requestsPerHour: 15000,
    requestsPerDay: 150000
  },
  'school_admin': {
    requestsPerMinute: 300,
    requestsPerHour: 9000,
    requestsPerDay: 90000
  },
  'school_manager': {
    requestsPerMinute: 200,
    requestsPerHour: 6000,
    requestsPerDay: 60000
  },
  'teacher': {
    requestsPerMinute: 100,
    requestsPerHour: 3000,
    requestsPerDay: 30000
  },
  'student': {
    requestsPerMinute: 60,
    requestsPerHour: 1800,
    requestsPerDay: 18000
  },
  'guest': {
    requestsPerMinute: 30,
    requestsPerHour: 900,
    requestsPerDay: 9000
  }
};

/**
 * Get rate limits for a school based on its subscription tier
 * @param {String} schoolId - School ID
 * @returns {Object} - Rate limits for the school
 */
const getSchoolRateLimits = async (schoolId) => {
  try {
    // Check if rate limits are cached
    if (schoolRateLimitCache.has(schoolId)) {
      const cachedData = schoolRateLimitCache.get(schoolId);
      
      // Check if cache is still valid
      if (Date.now() - cachedData.timestamp < DEFAULT_CACHE_TTL) {
        return cachedData.limits;
      }
    }
    
    // Get school and subscription data
    const school = await School.findById(schoolId).populate({
      path: 'subscription',
      populate: {
        path: 'tier'
      }
    });
    
    if (!school || !school.subscription || !school.subscription.tier) {
      // Use free tier limits if school has no subscription
      const limits = DEFAULT_TIER_LIMITS.free;
      
      // Cache the limits
      schoolRateLimitCache.set(schoolId, {
        limits,
        timestamp: Date.now()
      });
      
      return limits;
    }
    
    // Get subscription tier
    const tier = school.subscription.tier;
    
    // Check if tier has custom rate limits
    if (tier.apiLimits && tier.apiLimits.requestsPerMinute) {
      const limits = {
        requestsPerMinute: tier.apiLimits.requestsPerMinute,
        requestsPerHour: tier.apiLimits.requestsPerHour || tier.apiLimits.requestsPerMinute * 60,
        requestsPerDay: tier.apiLimits.requestsPerDay || tier.apiLimits.requestsPerMinute * 60 * 24
      };
      
      // Cache the limits
      schoolRateLimitCache.set(schoolId, {
        limits,
        timestamp: Date.now()
      });
      
      return limits;
    }
    
    // Use default limits based on tier name
    const tierName = tier.name.toLowerCase();
    const limits = DEFAULT_TIER_LIMITS[tierName] || DEFAULT_TIER_LIMITS.basic;
    
    // Cache the limits
    schoolRateLimitCache.set(schoolId, {
      limits,
      timestamp: Date.now()
    });
    
    return limits;
  } catch (error) {
    console.error('Error getting school rate limits:', error);
    return DEFAULT_TIER_LIMITS.free;
  }
};

/**
 * Get rate limits for a user based on their role
 * @param {Object} user - User object
 * @returns {Object} - Rate limits for the user
 */
const getUserRoleLimits = (user) => {
  if (!user) {
    return DEFAULT_ROLE_LIMITS.guest;
  }
  
  const role = user.role || 'guest';
  return DEFAULT_ROLE_LIMITS[role] || DEFAULT_ROLE_LIMITS.guest;
};

/**
 * Create a dynamic rate limiter that adjusts limits based on school subscription tier
 * @returns {Function} - Express middleware function
 */
exports.createSchoolRateLimiter = () => {
  // Store rate limit data for each school and user
  const schoolLimiters = new Map();
  const userLimiters = new Map();
  
  return async (req, res, next) => {
    try {
      // Skip rate limiting for admin users
      if (req.user && req.user.role === 'admin') {
        return next();
      }
      
      // Get user ID and school ID
      const userId = req.user ? req.user._id.toString() : 'anonymous';
      const schoolId = req.user && req.user.school ? req.user.school.toString() : null;
      
      // Apply user-based rate limiting
      const userKey = userId;
      
      if (!userLimiters.has(userKey)) {
        // Get rate limits based on user role
        const userLimits = getUserRoleLimits(req.user);
        
        // Create rate limiter for user
        userLimiters.set(userKey, {
          minuteCounter: {
            count: 0,
            resetAt: Date.now() + 60 * 1000 // 1 minute
          },
          hourCounter: {
            count: 0,
            resetAt: Date.now() + 60 * 60 * 1000 // 1 hour
          },
          dayCounter: {
            count: 0,
            resetAt: Date.now() + 24 * 60 * 60 * 1000 // 1 day
          },
          limits: userLimits
        });
      }
      
      // Get user limiter
      const userLimiter = userLimiters.get(userKey);
      
      // Reset counters if needed
      const now = Date.now();
      
      if (now > userLimiter.minuteCounter.resetAt) {
        userLimiter.minuteCounter.count = 0;
        userLimiter.minuteCounter.resetAt = now + 60 * 1000;
      }
      
      if (now > userLimiter.hourCounter.resetAt) {
        userLimiter.hourCounter.count = 0;
        userLimiter.hourCounter.resetAt = now + 60 * 60 * 1000;
      }
      
      if (now > userLimiter.dayCounter.resetAt) {
        userLimiter.dayCounter.count = 0;
        userLimiter.dayCounter.resetAt = now + 24 * 60 * 60 * 1000;
      }
      
      // Increment counters
      userLimiter.minuteCounter.count++;
      userLimiter.hourCounter.count++;
      userLimiter.dayCounter.count++;
      
      // Check if user has exceeded their limits
      if (userLimiter.minuteCounter.count > userLimiter.limits.requestsPerMinute) {
        return res.status(429).json({
          message: 'Rate limit exceeded. Too many requests per minute.',
          retryAfter: Math.ceil((userLimiter.minuteCounter.resetAt - now) / 1000)
        });
      }
      
      if (userLimiter.hourCounter.count > userLimiter.limits.requestsPerHour) {
        return res.status(429).json({
          message: 'Rate limit exceeded. Too many requests per hour.',
          retryAfter: Math.ceil((userLimiter.hourCounter.resetAt - now) / 1000)
        });
      }
      
      if (userLimiter.dayCounter.count > userLimiter.limits.requestsPerDay) {
        return res.status(429).json({
          message: 'Rate limit exceeded. Too many requests per day.',
          retryAfter: Math.ceil((userLimiter.dayCounter.resetAt - now) / 1000)
        });
      }
      
      // If user is not associated with a school, skip school-based rate limiting
      if (!schoolId) {
        // Set rate limit headers for user
        res.set('X-RateLimit-Limit-Minute', userLimiter.limits.requestsPerMinute.toString());
        res.set('X-RateLimit-Remaining-Minute', (userLimiter.limits.requestsPerMinute - userLimiter.minuteCounter.count).toString());
        res.set('X-RateLimit-Reset-Minute', Math.ceil(userLimiter.minuteCounter.resetAt / 1000).toString());
        
        return next();
      }
      
      // Apply school-based rate limiting
      const schoolKey = schoolId;
      
      if (!schoolLimiters.has(schoolKey)) {
        // Get rate limits based on school subscription tier
        const schoolLimits = await getSchoolRateLimits(schoolId);
        
        // Create rate limiter for school
        schoolLimiters.set(schoolKey, {
          minuteCounter: {
            count: 0,
            resetAt: Date.now() + 60 * 1000 // 1 minute
          },
          hourCounter: {
            count: 0,
            resetAt: Date.now() + 60 * 60 * 1000 // 1 hour
          },
          dayCounter: {
            count: 0,
            resetAt: Date.now() + 24 * 60 * 60 * 1000 // 1 day
          },
          limits: schoolLimits
        });
      }
      
      // Get school limiter
      const schoolLimiter = schoolLimiters.get(schoolKey);
      
      // Reset counters if needed
      if (now > schoolLimiter.minuteCounter.resetAt) {
        schoolLimiter.minuteCounter.count = 0;
        schoolLimiter.minuteCounter.resetAt = now + 60 * 1000;
      }
      
      if (now > schoolLimiter.hourCounter.resetAt) {
        schoolLimiter.hourCounter.count = 0;
        schoolLimiter.hourCounter.resetAt = now + 60 * 60 * 1000;
      }
      
      if (now > schoolLimiter.dayCounter.resetAt) {
        schoolLimiter.dayCounter.count = 0;
        schoolLimiter.dayCounter.resetAt = now + 24 * 60 * 60 * 1000;
      }
      
      // Increment counters
      schoolLimiter.minuteCounter.count++;
      schoolLimiter.hourCounter.count++;
      schoolLimiter.dayCounter.count++;
      
      // Check if school has exceeded their limits
      if (schoolLimiter.minuteCounter.count > schoolLimiter.limits.requestsPerMinute) {
        return res.status(429).json({
          message: 'School rate limit exceeded. Too many requests per minute.',
          retryAfter: Math.ceil((schoolLimiter.minuteCounter.resetAt - now) / 1000)
        });
      }
      
      if (schoolLimiter.hourCounter.count > schoolLimiter.limits.requestsPerHour) {
        return res.status(429).json({
          message: 'School rate limit exceeded. Too many requests per hour.',
          retryAfter: Math.ceil((schoolLimiter.hourCounter.resetAt - now) / 1000)
        });
      }
      
      if (schoolLimiter.dayCounter.count > schoolLimiter.limits.requestsPerDay) {
        return res.status(429).json({
          message: 'School rate limit exceeded. Too many requests per day.',
          retryAfter: Math.ceil((schoolLimiter.dayCounter.resetAt - now) / 1000)
        });
      }
      
      // Set rate limit headers
      res.set('X-RateLimit-Limit-Minute', schoolLimiter.limits.requestsPerMinute.toString());
      res.set('X-RateLimit-Remaining-Minute', (schoolLimiter.limits.requestsPerMinute - schoolLimiter.minuteCounter.count).toString());
      res.set('X-RateLimit-Reset-Minute', Math.ceil(schoolLimiter.minuteCounter.resetAt / 1000).toString());
      
      // Set school-specific headers
      res.set('X-School-RateLimit-Limit-Minute', schoolLimiter.limits.requestsPerMinute.toString());
      res.set('X-School-RateLimit-Remaining-Minute', (schoolLimiter.limits.requestsPerMinute - schoolLimiter.minuteCounter.count).toString());
      res.set('X-School-RateLimit-Reset-Minute', Math.ceil(schoolLimiter.minuteCounter.resetAt / 1000).toString());
      
      // Continue with the request
      next();
    } catch (error) {
      console.error('Error in school rate limiter:', error);
      next();
    }
  };
};

/**
 * Create a quota limiter for subscription-based features
 * @returns {Function} - Express middleware function
 */
exports.createFeatureQuotaLimiter = () => {
  // Store quota usage for each school
  const schoolQuotas = new Map();
  
  return async (req, res, next) => {
    try {
      // Skip quota limiting for admin users
      if (req.user && req.user.role === 'admin') {
        return next();
      }
      
      // Get school ID
      const schoolId = req.user && req.user.school ? req.user.school.toString() : null;
      
      // If user is not associated with a school, skip quota limiting
      if (!schoolId) {
        return next();
      }
      
      // Get feature being accessed
      const feature = req.query.feature || req.body.feature || 'api';
      
      // Initialize school quota if not exists
      if (!schoolQuotas.has(schoolId)) {
        schoolQuotas.set(schoolId, new Map());
      }
      
      // Get school quota
      const quotaMap = schoolQuotas.get(schoolId);
      
      // Initialize feature quota if not exists
      if (!quotaMap.has(feature)) {
        // Get school subscription tier
        const school = await School.findById(schoolId).populate({
          path: 'subscription',
          populate: {
            path: 'tier'
          }
        });
        
        if (!school || !school.subscription || !school.subscription.tier) {
          // Use free tier quotas if school has no subscription
          quotaMap.set(feature, {
            usage: 0,
            limit: 100,
            resetAt: getMonthlyResetDate()
          });
        } else {
          // Get subscription tier
          const tier = school.subscription.tier;
          
          // Check if tier has custom quotas
          if (tier.quotas && tier.quotas[feature]) {
            quotaMap.set(feature, {
              usage: 0,
              limit: tier.quotas[feature],
              resetAt: getMonthlyResetDate()
            });
          } else {
            // Use default quotas based on tier name
            const tierName = tier.name.toLowerCase();
            const defaultQuotas = {
              'free': 100,
              'basic': 1000,
              'standard': 10000,
              'premium': 100000,
              'enterprise': 1000000
            };
            
            quotaMap.set(feature, {
              usage: 0,
              limit: defaultQuotas[tierName] || defaultQuotas.basic,
              resetAt: getMonthlyResetDate()
            });
          }
        }
      }
      
      // Get feature quota
      const quota = quotaMap.get(feature);
      
      // Reset quota if needed
      const now = Date.now();
      
      if (now > quota.resetAt) {
        quota.usage = 0;
        quota.resetAt = getMonthlyResetDate();
      }
      
      // Check if quota has been exceeded
      if (quota.usage >= quota.limit) {
        return res.status(429).json({
          message: `Monthly quota for ${feature} exceeded. Please upgrade your subscription for higher limits.`,
          feature,
          usage: quota.usage,
          limit: quota.limit,
          resetAt: quota.resetAt
        });
      }
      
      // Increment quota usage
      quota.usage++;
      
      // Set quota headers
      res.set('X-Quota-Limit', quota.limit.toString());
      res.set('X-Quota-Remaining', (quota.limit - quota.usage).toString());
      res.set('X-Quota-Reset', Math.ceil(quota.resetAt / 1000).toString());
      
      // Continue with the request
      next();
    } catch (error) {
      console.error('Error in feature quota limiter:', error);
      next();
    }
  };
};

/**
 * Get the reset date for monthly quotas (first day of next month)
 * @returns {Number} - Timestamp for the reset date
 */
const getMonthlyResetDate = () => {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return nextMonth.getTime();
};

/**
 * Graceful rate limit handler middleware
 * Provides a more user-friendly response for rate limited requests
 * @returns {Function} - Express middleware function
 */
exports.gracefulRateLimitHandler = () => {
  return (req, res, next) => {
    // Store the original status method
    const originalStatus = res.status;
    
    // Override the status method
    res.status = function(code) {
      // If status code is 429 (Too Many Requests), provide a more helpful response
      if (code === 429) {
        const retryAfter = res.get('Retry-After') || 60;
        
        // Get rate limit headers
        const rateLimit = res.get('X-RateLimit-Limit-Minute') || 'unknown';
        const rateRemaining = res.get('X-RateLimit-Remaining-Minute') || 0;
        const rateReset = res.get('X-RateLimit-Reset-Minute') || Math.ceil(Date.now() / 1000) + 60;
        
        // Calculate time until reset
        const resetDate = new Date(rateReset * 1000);
        const resetInSeconds = Math.max(0, Math.ceil((resetDate - Date.now()) / 1000));
        
        // Format reset time
        let resetTimeMessage = `${resetInSeconds} seconds`;
        if (resetInSeconds > 60) {
          resetTimeMessage = `${Math.ceil(resetInSeconds / 60)} minutes`;
        }
        
        // Set response headers
        res.set('Retry-After', retryAfter);
        res.set('Content-Type', 'application/json');
        
        // Send a more helpful response
        return originalStatus.call(this, code).json({
          error: 'Rate limit exceeded',
          message: `You have exceeded the rate limit of ${rateLimit} requests per minute.`,
          retryAfter: parseInt(retryAfter, 10),
          resetIn: resetTimeMessage,
          documentation: '/api/docs/rate-limits',
          suggestions: [
            'Reduce the frequency of your requests',
            'Implement caching on your side to reduce the need for API calls',
            'Consider upgrading your subscription for higher rate limits'
          ]
        });
      }
      
      // Otherwise, call the original status method
      return originalStatus.call(this, code);
    };
    
    next();
  };
};

// Export all middleware functions
module.exports = exports;
