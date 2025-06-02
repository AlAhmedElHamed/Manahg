/**
 * Caching Middleware
 * Implements various caching strategies to improve performance
 */

const NodeCache = require('node-cache');

// Create cache instances with different TTLs (Time To Live)
const shortTermCache = new NodeCache({ stdTTL: 60, checkperiod: 120 }); // 1 minute
const mediumTermCache = new NodeCache({ stdTTL: 300, checkperiod: 600 }); // 5 minutes
const longTermCache = new NodeCache({ stdTTL: 3600, checkperiod: 7200 }); // 1 hour

/**
 * Generate a cache key based on request parameters
 * @param {Object} req - Express request object
 * @param {String} prefix - Prefix for the cache key
 * @returns {String} - Cache key
 */
const generateCacheKey = (req, prefix = '') => {
  const userId = req.user ? req.user._id.toString() : 'anonymous';
  const schoolId = req.user && req.user.school ? req.user.school.toString() : 'none';
  const path = req.originalUrl || req.url;
  const query = JSON.stringify(req.query || {});
  
  return `${prefix}:${userId}:${schoolId}:${path}:${query}`;
};

/**
 * Middleware to cache API responses
 * @param {Number} ttl - Time to live in seconds
 * @param {String} prefix - Prefix for the cache key
 * @returns {Function} - Express middleware function
 */
exports.cacheApiResponse = (ttl = 60, prefix = 'api') => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Generate cache key
    const cacheKey = generateCacheKey(req, prefix);
    
    // Check if response is cached
    const cachedResponse = shortTermCache.get(cacheKey);
    
    if (cachedResponse) {
      // Set cache header
      res.set('X-Cache', 'HIT');
      
      // Return cached response
      return res.status(cachedResponse.status).json(cachedResponse.data);
    }
    
    // Set cache header
    res.set('X-Cache', 'MISS');
    
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to cache response
    res.json = function(data) {
      // Cache response
      shortTermCache.set(cacheKey, {
        status: res.statusCode,
        data
      }, ttl);
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Middleware to cache school dashboard data
 * @returns {Function} - Express middleware function
 */
exports.cacheSchoolDashboard = () => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip if not a dashboard request
    if (!req.path.includes('/dashboard')) {
      return next();
    }
    
    // Generate cache key
    const cacheKey = generateCacheKey(req, 'dashboard');
    
    // Check if response is cached
    const cachedResponse = mediumTermCache.get(cacheKey);
    
    if (cachedResponse) {
      // Set cache header
      res.set('X-Cache', 'HIT');
      res.set('X-Cache-Source', 'School Dashboard Cache');
      
      // Return cached response
      return res.status(cachedResponse.status).json(cachedResponse.data);
    }
    
    // Set cache header
    res.set('X-Cache', 'MISS');
    
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to cache response
    res.json = function(data) {
      // Cache response
      mediumTermCache.set(cacheKey, {
        status: res.statusCode,
        data
      }, 300); // 5 minutes
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Middleware to cache analytics data
 * @returns {Function} - Express middleware function
 */
exports.cacheAnalytics = () => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip if not an analytics request
    if (!req.path.includes('/analytics')) {
      return next();
    }
    
    // Generate cache key
    const cacheKey = generateCacheKey(req, 'analytics');
    
    // Check if response is cached
    const cachedResponse = longTermCache.get(cacheKey);
    
    if (cachedResponse) {
      // Set cache header
      res.set('X-Cache', 'HIT');
      res.set('X-Cache-Source', 'Analytics Cache');
      
      // Return cached response
      return res.status(cachedResponse.status).json(cachedResponse.data);
    }
    
    // Set cache header
    res.set('X-Cache', 'MISS');
    
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to cache response
    res.json = function(data) {
      // Cache response
      longTermCache.set(cacheKey, {
        status: res.statusCode,
        data
      }, 3600); // 1 hour
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Middleware to cache user data
 * @returns {Function} - Express middleware function
 */
exports.cacheUserData = () => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip if not a user data request
    if (!req.path.includes('/users')) {
      return next();
    }
    
    // Generate cache key
    const cacheKey = generateCacheKey(req, 'user');
    
    // Check if response is cached
    const cachedResponse = mediumTermCache.get(cacheKey);
    
    if (cachedResponse) {
      // Set cache header
      res.set('X-Cache', 'HIT');
      res.set('X-Cache-Source', 'User Data Cache');
      
      // Return cached response
      return res.status(cachedResponse.status).json(cachedResponse.data);
    }
    
    // Set cache header
    res.set('X-Cache', 'MISS');
    
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to cache response
    res.json = function(data) {
      // Cache response
      mediumTermCache.set(cacheKey, {
        status: res.statusCode,
        data
      }, 300); // 5 minutes
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Middleware to cache course data
 * @returns {Function} - Express middleware function
 */
exports.cacheCourseData = () => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip if not a course data request
    if (!req.path.includes('/courses')) {
      return next();
    }
    
    // Generate cache key
    const cacheKey = generateCacheKey(req, 'course');
    
    // Check if response is cached
    const cachedResponse = mediumTermCache.get(cacheKey);
    
    if (cachedResponse) {
      // Set cache header
      res.set('X-Cache', 'HIT');
      res.set('X-Cache-Source', 'Course Data Cache');
      
      // Return cached response
      return res.status(cachedResponse.status).json(cachedResponse.data);
    }
    
    // Set cache header
    res.set('X-Cache', 'MISS');
    
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to cache response
    res.json = function(data) {
      // Cache response
      mediumTermCache.set(cacheKey, {
        status: res.statusCode,
        data
      }, 300); // 5 minutes
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Clear cache for a specific prefix
 * @param {String} prefix - Prefix for the cache key
 */
exports.clearCache = (prefix) => {
  // Get all keys
  const shortTermKeys = shortTermCache.keys();
  const mediumTermKeys = mediumTermCache.keys();
  const longTermKeys = longTermCache.keys();
  
  // Clear keys with the specified prefix
  shortTermKeys.forEach(key => {
    if (key.startsWith(`${prefix}:`)) {
      shortTermCache.del(key);
    }
  });
  
  mediumTermKeys.forEach(key => {
    if (key.startsWith(`${prefix}:`)) {
      mediumTermCache.del(key);
    }
  });
  
  longTermKeys.forEach(key => {
    if (key.startsWith(`${prefix}:`)) {
      longTermCache.del(key);
    }
  });
};

/**
 * Clear all caches
 */
exports.clearAllCaches = () => {
  shortTermCache.flushAll();
  mediumTermCache.flushAll();
  longTermCache.flushAll();
};

/**
 * Get cache statistics
 * @returns {Object} - Cache statistics
 */
exports.getCacheStats = () => {
  return {
    shortTerm: shortTermCache.getStats(),
    mediumTerm: mediumTermCache.getStats(),
    longTerm: longTermCache.getStats()
  };
};

/**
 * Middleware to invalidate cache on data mutations
 * @param {String} prefix - Prefix for the cache key
 * @returns {Function} - Express middleware function
 */
exports.invalidateCache = (prefix) => {
  return (req, res, next) => {
    // Skip cache invalidation for GET requests
    if (req.method === 'GET') {
      return next();
    }
    
    // Store original end method
    const originalEnd = res.end;
    
    // Override end method to invalidate cache after successful response
    res.end = function(chunk, encoding) {
      // Check if response was successful
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Clear cache for the specified prefix
        exports.clearCache(prefix);
      }
      
      // Call original end method
      return originalEnd.call(this, chunk, encoding);
    };
    
    next();
  };
};

// Export all middleware functions
module.exports = exports;
