/**
 * Role-Based API Access Control Middleware
 * Enforces role-based access controls for API endpoints
 */

const User = require('../models/user.model');
const { multiLevelAccess } = require('./index');
 


/**
 * API endpoint access controconst API_ACCESS_MATRIX = mockData.roleBasedAccess_API_ACCESS_MATRIX;],
    POST: ['admin', 'platform_manager', 'school_admin']
  }
};

/**
 * Check if a user has access to an API endpoint based on their role
 * @param {Object} req - Express request object
 * @param {String} endpoint - API endpoint pattern
 * @param {String} method - HTTP method
 * @returns {Boolean} - Whether the user has access
 */
const hasApiAccess = (req, endpoint, method) => {
  // If no user is attached to the request, deny access
  if (!req.user) {
    return false;
  }
  
  // Get user's role
  const userRole = req.user.schoolRole || req.user.role || 'guest';
  
  // Check if endpoint exists in the matrix
  if (!API_ACCESS_MATRIX[endpoint] || !API_ACCESS_MATRIX[endpoint][method]) {
    // If endpoint is not in the matrix, deny access by default
    return false;
  }
  
  // Get allowed roles for the endpoint and method
  const allowedRoles = API_ACCESS_MATRIX[endpoint][method];
  
  // Check if user's role is allowed
  return allowedRoles.includes(userRole) || allowedRoles.includes('*');
};

/**
 * Match a request path to an endpoint pattern
 * @param {String} requestPath - Actual request path
 * @returns {String|null} - Matched endpoint pattern or null if no match
 */
const matchEndpointPattern = (requestPath) => {
  // Remove API prefix if present
  const path = requestPath.replace(/^\/api/, '');
  
  // Try direct match first
  if (API_ACCESS_MATRIX[path]) {
    return path;
  }
  
  // Try to match patterns with parameters
  for (const pattern in API_ACCESS_MATRIX) {
    // Convert pattern to regex
    const regexPattern = pattern
      .replace(/:\w+/g, '[^/]+') // Replace :param with regex for any characters except /
      .replace(/\//g, '\\/');    // Escape forward slashes
    
    const regex = new RegExp(`^${regexPattern}$`);
    
    if (regex.test(path)) {
      return pattern;
    }
  }
  
  return null;
};

/**
 * Middleware to enforce role-based API access controls
 * @returns {Function} - Express middleware function
 */
exports.enforceRoleBasedAccess = () => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users have access to all endpoints
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get request path and method
      const requestPath = req.path;
      const method = req.method;
      
      // Match request path to an endpoint pattern
      const endpointPattern = matchEndpointPattern(requestPath);
      
      if (!endpointPattern) {
        // If no pattern matches, check if the user has a high enough permission level
        if (req.user.role === 'platform_manager') {
          return next();
        }
        
        // Deny access by default
        return res.status(403).json({ 
          message: 'Access denied to this API endpoint',
          endpoint: requestPath,
          method: method
        });
      }
      
      // Check if user has access to the endpoint
      if (hasApiAccess(req, endpointPattern, method)) {
        return next();
      }
      
      // Access denied
      return res.status(403).json({ 
        message: 'Your role does not have access to this API endpoint',
        endpoint: requestPath,
        method: method,
        role: req.user.schoolRole || req.user.role || 'guest'
      });
    } catch (error) {
      console.error('Role-based access control error:', error);
      res.status(500).json({ message: 'Server error during access control check' });
    }
  };
};

/**
 * Middleware to enforce API rate limits based on user role
 * @returns {Function} - Express middleware function
 */
exports.enforceRoleLimits = () => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, use default limits
      if (!req.user) {
        // Set default rate limit headers
        res.set('X-Rate-Limit-Limit', '60');
        res.set('X-Rate-Limit-Remaining', '60');
        return next();
      }
  const roleLimits = mockData.roleBasedAccess_roleLimits;sistant': 60,
        'student': 40,
        'guest': 20
      };
      
      // Get user's role
      const userRole = req.user.schoolRole || req.user.role || 'guest';
      
      // Get rate limit for the user's role
      const rateLimit = roleLimits[userRole] || roleLimits.guest;
      
      // Set rate limit headers
      res.set('X-Rate-Limit-Limit', rateLimit.toString());
      res.set('X-Rate-Limit-Remaining', rateLimit.toString());
      
      // Continue with the request
      return next();
    } catch (error) {
      console.error('Role-based rate limit error:', error);
      res.status(500).json({ message: 'Server error during rate limit check' });
    }
  };
};

/**
 * Middleware to enforce API feature access based on user role and subscription
 * @returns {Function} - Express middleware function
 */
exports.enforceFeatureAccess = () => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access to premium features
      if (!req.user) {
        req.hasAccessToPremiumFeatures = false;
        return next();
      }
      
      // Admin users have access to all features
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        req.hasAccessToPremiumFeatures = true;
        return next();
      }
      
      // Check if user has a school with an active subscription
      if (req.user.school) {
        // This would normally involve checking the school's subscription status
        // For now, we'll just set a flag on the request object
        req.hasAccessToPremiumFeatures = true;
      } else {
        req.hasAccessToPremiumFeatures = false;
      }
      
      // Continue with the request
      return next();
    } catch (error) {
      console.error('Feature access control error:', error);
      res.status(500).json({ message: 'Server error during feature access check' });
    }
  };
};

// Export all middleware functions
module.exports = exports;
