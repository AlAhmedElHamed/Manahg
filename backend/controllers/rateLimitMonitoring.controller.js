/**
 * Rate Limit Monitoring Controller
 * Provides endpoints for monitoring API rate limits and quotas
 */

const School = require('../models/school.model');
const SchoolSubscription = require('../models/schoolSubscription.model');
const SchoolSubscriptionTier = require('../models/schoolSubscriptionTier.model');
const User = require('../models/user.model');
const { errorHandler } = require('../utils/errorHandler');

// In-memory storage for rate limit usage data
// In production, this would be stored in Redis or another persistent store
const rateLimitUsage = {
  schools: new Map(), // Map of school ID to usage data
  users: new Map(),   // Map of user ID to usage data
  features: new Map()  // Map of feature name to usage data
};

/**
 * Record API usage for rate limit monitoring
 * @param {String} schoolId - School ID
 * @param {String} userId - User ID
 * @param {String} endpoint - API endpoint
 * @param {String} method - HTTP method
 * @param {String} feature - Feature being accessed
 */
exports.recordApiUsage = (schoolId, userId, endpoint, method, feature = 'api') => {
  const timestamp = Date.now();
  const minute = Math.floor(timestamp / (60 * 1000));
  const hour = Math.floor(timestamp / (60 * 60 * 1000));
  const day = Math.floor(timestamp / (24 * 60 * 60 * 1000));
  
  // Record school usage
  if (schoolId) {
    if (!rateLimitUsage.schools.has(schoolId)) {
      rateLimitUsage.schools.set(schoolId, {
        minutes: {},
        hours: {},
        days: {},
        features: {}
      });
    }
    
    const schoolUsage = rateLimitUsage.schools.get(schoolId);
    
    // Minute usage
    if (!schoolUsage.minutes[minute]) {
      schoolUsage.minutes[minute] = 0;
    }
    schoolUsage.minutes[minute]++;
    
    // Hour usage
    if (!schoolUsage.hours[hour]) {
      schoolUsage.hours[hour] = 0;
    }
    schoolUsage.hours[hour]++;
    
    // Day usage
    if (!schoolUsage.days[day]) {
      schoolUsage.days[day] = 0;
    }
    schoolUsage.days[day]++;
    
    // Feature usage
    if (!schoolUsage.features[feature]) {
      schoolUsage.features[feature] = 0;
    }
    schoolUsage.features[feature]++;
    
    // Clean up old data
    cleanupOldData(schoolUsage);
  }
  
  // Record user usage
  if (userId) {
    if (!rateLimitUsage.users.has(userId)) {
      rateLimitUsage.users.set(userId, {
        minutes: {},
        hours: {},
        days: {},
        endpoints: {}
      });
    }
    
    const userUsage = rateLimitUsage.users.get(userId);
    
    // Minute usage
    if (!userUsage.minutes[minute]) {
      userUsage.minutes[minute] = 0;
    }
    userUsage.minutes[minute]++;
    
    // Hour usage
    if (!userUsage.hours[hour]) {
      userUsage.hours[hour] = 0;
    }
    userUsage.hours[hour]++;
    
    // Day usage
    if (!userUsage.days[day]) {
      userUsage.days[day] = 0;
    }
    userUsage.days[day]++;
    
    // Endpoint usage
    const endpointKey = `${method}:${endpoint}`;
    if (!userUsage.endpoints[endpointKey]) {
      userUsage.endpoints[endpointKey] = 0;
    }
    userUsage.endpoints[endpointKey]++;
    
    // Clean up old data
    cleanupOldData(userUsage);
  }
  
  // Record feature usage
  if (feature) {
    if (!rateLimitUsage.features.has(feature)) {
      rateLimitUsage.features.set(feature, {
        count: 0,
        schools: {}
      });
    }
    
    const featureUsage = rateLimitUsage.features.get(feature);
    featureUsage.count++;
    
    if (schoolId) {
      if (!featureUsage.schools[schoolId]) {
        featureUsage.schools[schoolId] = 0;
      }
      featureUsage.schools[schoolId]++;
    }
  }
};

/**
 * Clean up old usage data to prevent memory leaks
 * @param {Object} usageData - Usage data object
 */
const cleanupOldData = (usageData) => {
  const now = Date.now();
  const currentMinute = Math.floor(now / (60 * 1000));
  const currentHour = Math.floor(now / (60 * 60 * 1000));
  const currentDay = Math.floor(now / (24 * 60 * 60 * 1000));
  
  // Keep only the last 60 minutes of data
  Object.keys(usageData.minutes).forEach(minute => {
    if (parseInt(minute) < currentMinute - 60) {
      delete usageData.minutes[minute];
    }
  });
  
  // Keep only the last 24 hours of data
  Object.keys(usageData.hours).forEach(hour => {
    if (parseInt(hour) < currentHour - 24) {
      delete usageData.hours[hour];
    }
  });
  
  // Keep only the last 30 days of data
  Object.keys(usageData.days).forEach(day => {
    if (parseInt(day) < currentDay - 30) {
      delete usageData.days[day];
    }
  });
};

/**
 * Get rate limit usage for a school
 * @route GET /api/rate-limits/school/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.getSchoolRateLimitUsage = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Check if school exists
    const school = await School.findById(schoolId).populate({
      path: 'subscription',
      populate: {
        path: 'tier'
      }
    });
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Get school's rate limits
    let limits = {
      requestsPerMinute: 60,
      requestsPerHour: 1000,
      requestsPerDay: 10000
    };
    
    if (school.subscription && school.subscription.tier) {
      const tier = school.subscription.tier;
      
      if (tier.apiLimits && tier.apiLimits.requestsPerMinute) {
        limits = {
          requestsPerMinute: tier.apiLimits.requestsPerMinute,
          requestsPerHour: tier.apiLimits.requestsPerHour || tier.apiLimits.requestsPerMinute * 60,
          requestsPerDay: tier.apiLimits.requestsPerDay || tier.apiLimits.requestsPerMinute * 60 * 24
        };
      } else {
        // Use default limits based on tier name
        const tierName = tier.name.toLowerCase();
        const defaultLimits = {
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
        
        limits = defaultLimits[tierName] || defaultLimits.basic;
      }
    }
    
    // Get school's usage data
    const usageData = rateLimitUsage.schools.get(schoolId) || {
      minutes: {},
      hours: {},
      days: {},
      features: {}
    };
    
    // Calculate current usage
    const now = Date.now();
    const currentMinute = Math.floor(now / (60 * 1000));
    const currentHour = Math.floor(now / (60 * 60 * 1000));
    const currentDay = Math.floor(now / (24 * 60 * 60 * 1000));
    
    const minuteUsage = usageData.minutes[currentMinute] || 0;
    
    // Calculate hour usage as sum of last 60 minutes
    let hourUsage = 0;
    for (let i = 0; i < 60; i++) {
      hourUsage += usageData.minutes[currentMinute - i] || 0;
    }
    
    // Calculate day usage as sum of last 24 hours
    let dayUsage = 0;
    for (let i = 0; i < 24; i++) {
      dayUsage += usageData.hours[currentHour - i] || 0;
    }
    
    // Calculate usage percentages
    const minutePercentage = Math.min(100, Math.round((minuteUsage / limits.requestsPerMinute) * 100));
    const hourPercentage = Math.min(100, Math.round((hourUsage / limits.requestsPerHour) * 100));
    const dayPercentage = Math.min(100, Math.round((dayUsage / limits.requestsPerDay) * 100));
    
    // Get feature usage
    const featureUsage = Object.entries(usageData.features).map(([feature, count]) => ({
      feature,
      count
    })).sort((a, b) => b.count - a.count);
    
    // Prepare response
    const response = {
      school: {
        id: school._id,
        name: school.name
      },
      subscription: school.subscription ? {
        id: school.subscription._id,
        tier: school.subscription.tier ? {
          id: school.subscription.tier._id,
          name: school.subscription.tier.name
        } : null,
        status: school.subscription.status
      } : null,
      limits,
      usage: {
        minute: {
          count: minuteUsage,
          percentage: minutePercentage,
          remaining: Math.max(0, limits.requestsPerMinute - minuteUsage)
        },
        hour: {
          count: hourUsage,
          percentage: hourPercentage,
          remaining: Math.max(0, limits.requestsPerHour - hourUsage)
        },
        day: {
          count: dayUsage,
          percentage: dayPercentage,
          remaining: Math.max(0, limits.requestsPerDay - dayUsage)
        }
      },
      features: featureUsage,
      resetTimes: {
        minute: (currentMinute + 1) * 60 * 1000,
        hour: (currentHour + 1) * 60 * 60 * 1000,
        day: (currentDay + 1) * 24 * 60 * 60 * 1000
      }
    };
    
    return res.status(200).json(response);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get rate limit usage for a user
 * @route GET /api/rate-limits/user/:userId
 * @access Private (Admin, School Admin, Self)
 */
exports.getUserRateLimitUsage = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Check if user exists
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user's rate limits based on role
    const roleLimits = {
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
    
    const role = user.role || 'guest';
    const limits = roleLimits[role] || roleLimits.guest;
    
    // Get user's usage data
    const usageData = rateLimitUsage.users.get(userId) || {
      minutes: {},
      hours: {},
      days: {},
      endpoints: {}
    };
    
    // Calculate current usage
    const now = Date.now();
    const currentMinute = Math.floor(now / (60 * 1000));
    const currentHour = Math.floor(now / (60 * 60 * 1000));
    const currentDay = Math.floor(now / (24 * 60 * 60 * 1000));
    
    const minuteUsage = usageData.minutes[currentMinute] || 0;
    
    // Calculate hour usage as sum of last 60 minutes
    let hourUsage = 0;
    for (let i = 0; i < 60; i++) {
      hourUsage += usageData.minutes[currentMinute - i] || 0;
    }
    
    // Calculate day usage as sum of last 24 hours
    let dayUsage = 0;
    for (let i = 0; i < 24; i++) {
      dayUsage += usageData.hours[currentHour - i] || 0;
    }
    
    // Calculate usage percentages
    const minutePercentage = Math.min(100, Math.round((minuteUsage / limits.requestsPerMinute) * 100));
    const hourPercentage = Math.min(100, Math.round((hourUsage / limits.requestsPerHour) * 100));
    const dayPercentage = Math.min(100, Math.round((dayUsage / limits.requestsPerDay) * 100));
    
    // Get endpoint usage
    const endpointUsage = Object.entries(usageData.endpoints).map(([endpoint, count]) => ({
      endpoint,
      count
    })).sort((a, b) => b.count - a.count);
    
    // Prepare response
    const response = {
      user: {
        id: user._id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role
      },
      limits,
      usage: {
        minute: {
          count: minuteUsage,
          percentage: minutePercentage,
          remaining: Math.max(0, limits.requestsPerMinute - minuteUsage)
        },
        hour: {
          count: hourUsage,
          percentage: hourPercentage,
          remaining: Math.max(0, limits.requestsPerHour - hourUsage)
        },
        day: {
          count: dayUsage,
          percentage: dayPercentage,
          remaining: Math.max(0, limits.requestsPerDay - dayUsage)
        }
      },
      endpoints: endpointUsage,
      resetTimes: {
        minute: (currentMinute + 1) * 60 * 1000,
        hour: (currentHour + 1) * 60 * 60 * 1000,
        day: (currentDay + 1) * 24 * 60 * 60 * 1000
      }
    };
    
    return res.status(200).json(response);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get feature quota usage for a school
 * @route GET /api/rate-limits/quotas/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.getSchoolQuotaUsage = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Check if school exists
    const school = await School.findById(schoolId).populate({
      path: 'subscription',
      populate: {
        path: 'tier'
      }
    });
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Get school's quotas
    let quotas = {};
    
    if (school.subscription && school.subscription.tier) {
      const tier = school.subscription.tier;
      
      if (tier.quotas) {
        quotas = tier.quotas;
      } else {
        // Use default quotas based on tier name
        const tierName = tier.name.toLowerCase();
        const defaultQuotas = {
          'free': {
            api: 10000,
            storage: 1, // GB
            users: 50,
            courses: 10,
            aiContent: 100,
            videoStorage: 1, // GB
            liveStudySessions: 10
          },
          'basic': {
            api: 100000,
            storage: 10, // GB
            users: 200,
            courses: 50,
            aiContent: 500,
            videoStorage: 10, // GB
            liveStudySessions: 50
          },
          'standard': {
            api: 1000000,
            storage: 50, // GB
            users: 1000,
            courses: 200,
            aiContent: 2000,
            videoStorage: 50, // GB
            liveStudySessions: 200
          },
          'premium': {
            api: 10000000,
            storage: 200, // GB
            users: 5000,
            courses: 1000,
            aiContent: 10000,
            videoStorage: 200, // GB
            liveStudySessions: 1000
          },
          'enterprise': {
            api: 100000000,
            storage: 1000, // GB
            users: 25000,
            courses: 5000,
            aiContent: 50000,
            videoStorage: 1000, // GB
            liveStudySessions: 5000
          }
        };
        
        quotas = defaultQuotas[tierName] || defaultQuotas.basic;
      }
    } else {
      // Use free tier quotas if school has no subscription
      quotas = {
        api: 10000,
        storage: 1, // GB
        users: 50,
        courses: 10,
        aiContent: 100,
        videoStorage: 1, // GB
        liveStudySessions: 10
      };
    }
    
    // Get school's feature usage data
    const usageData = {};
    
    // Iterate through all features
    rateLimitUsage.features.forEach((featureData, feature) => {
      if (featureData.schools[schoolId]) {
        usageData[feature] = featureData.schools[schoolId];
      }
    });
    
    // Get actual usage data from database for some features
    try {
      // Count users
      const userCount = await User.countDocuments({ school: schoolId });
      usageData.users = userCount;
      
      // Count courses
      const Course = require('../models/course.model');
      const courseCount = await Course.countDocuments({ school: schoolId });
      usageData.courses = courseCount;
      
      // Get storage usage (if available)
      // This would typically come from a storage service or database
      usageData.storage = usageData.storage || 0.1; // Default to 0.1 GB for demo
      usageData.videoStorage = usageData.videoStorage || 0.1; // Default to 0.1 GB for demo
      
      // Get AI content usage (if available)
      const AIContent = require('../models/aiContent.model');
      const aiContentCount = await AIContent.countDocuments({ school: schoolId });
      usageData.aiContent = aiContentCount;
      
      // Get live study session usage (if available)
      const LiveStudySession = require('../models/liveStudySession.model');
      const liveStudySessionCount = await LiveStudySession.countDocuments({ school: schoolId });
      usageData.liveStudySessions = liveStudySessionCount;
    } catch (error) {
      console.error('Error getting actual usage data:', error);
    }
    
    // Calculate usage percentages
    const quotaUsage = {};
    
    Object.keys(quotas).forEach(feature => {
      const usage = usageData[feature] || 0;
      const limit = quotas[feature];
      const percentage = Math.min(100, Math.round((usage / limit) * 100));
      
      quotaUsage[feature] = {
        usage,
        limit,
        percentage,
        remaining: Math.max(0, limit - usage)
      };
    });
    
    // Prepare response
    const response = {
      school: {
        id: school._id,
        name: school.name
      },
      subscription: school.subscription ? {
        id: school.subscription._id,
        tier: school.subscription.tier ? {
          id: school.subscription.tier._id,
          name: school.subscription.tier.name
        } : null,
        status: school.subscription.status
      } : null,
      quotaUsage,
      resetDate: getMonthlyResetDate()
    };
    
    return res.status(200).json(response);
  } catch (error) {
    return errorHandler(error, res);
  }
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
 * Get platform-wide rate limit statistics
 * @route GET /api/rate-limits/stats
 * @access Private (Admin)
 */
exports.getRateLimitStats = async (req, res) => {
  try {
    // Calculate total requests
    let totalRequests = 0;
    let schoolRequests = 0;
    let userRequests = 0;
    
    // Count school requests
    rateLimitUsage.schools.forEach(schoolData => {
      Object.values(schoolData.minutes).forEach(count => {
        schoolRequests += count;
        totalRequests += count;
      });
    });
    
    // Count user requests
    rateLimitUsage.users.forEach(userData => {
      Object.values(userData.minutes).forEach(count => {
        userRequests += count;
      });
    });
    
    // Get top schools by usage
    const topSchools = [];
    rateLimitUsage.schools.forEach((schoolData, schoolId) => {
      let totalSchoolRequests = 0;
      
      Object.values(schoolData.minutes).forEach(count => {
        totalSchoolRequests += count;
      });
      
      topSchools.push({
        schoolId,
        requests: totalSchoolRequests
      });
    });
    
    // Sort and limit to top 10
    topSchools.sort((a, b) => b.requests - a.requests);
    const top10Schools = topSchools.slice(0, 10);
    
    // Get school details
    const schoolIds = top10Schools.map(school => school.schoolId);
    const schools = await School.find({ _id: { $in: schoolIds } }).select('name');
    
    // Map school details to top schools
    const topSchoolsWithDetails = top10Schools.map(school => {
      const schoolDetails = schools.find(s => s._id.toString() === school.schoolId);
      return {
        id: school.schoolId,
        name: schoolDetails ? schoolDetails.name : 'Unknown School',
        requests: school.requests
      };
    });
    
    // Get top features by usage
    const topFeatures = [];
    rateLimitUsage.features.forEach((featureData, feature) => {
      topFeatures.push({
        feature,
        count: featureData.count
      });
    });
    
    // Sort and limit to top 10
    topFeatures.sort((a, b) => b.count - a.count);
    const top10Features = topFeatures.slice(0, 10);
    
    // Prepare response
    const response = {
      totalRequests,
      schoolRequests,
      userRequests,
      topSchools: topSchoolsWithDetails,
      topFeatures: top10Features,
      timestamp: Date.now()
    };
    
    return res.status(200).json(response);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Middleware to record API usage
 * @returns {Function} - Express middleware function
 */
exports.recordApiUsageMiddleware = () => {
  return (req, res, next) => {
    // Get user ID and school ID
    const userId = req.user ? req.user._id.toString() : null;
    const schoolId = req.user && req.user.school ? req.user.school.toString() : null;
    
    // Get endpoint and method
    const endpoint = req.path;
    const method = req.method;
    
    // Get feature being accessed (if specified)
    const feature = req.query.feature || req.body.feature || 'api';
    
    // Record API usage
    exports.recordApiUsage(schoolId, userId, endpoint, method, feature);
    
    next();
  };
};

// Export all controller functions
module.exports = exports;
