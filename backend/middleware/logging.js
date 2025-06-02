/**
 * Logging Middleware
 * Provides middleware for logging HTTP requests and API usage
 */

const logger = require('../utils/logger');
const onFinished = require('on-finished');
const onHeaders = require('on-headers');

/**
 * Middleware to log HTTP requests
 * @returns {Function} - Express middleware function
 */
exports.logHttpRequests = () => {
  return (req, res, next) => {
    // Record start time
    const start = process.hrtime();
    
    // Log when response is finished
    onFinished(res, () => {
      // Calculate response time
      const diff = process.hrtime(start);
      const responseTime = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
      
      // Log the request
      logger.logRequest(req, res, { responseTime });
    });
    
    next();
  };
};

/**
 * Middleware to log school administrative actions
 * @returns {Function} - Express middleware function
 */
exports.logSchoolAdminActions = () => {
  return (req, res, next) => {
    // Skip if not a school admin action
    if (!req.originalUrl.includes('/api/schools') || req.method === 'GET') {
      return next();
    }
    
    // Skip if user is not authenticated
    if (!req.user) {
      return next();
    }
    
    // Determine action based on request method and URL
    let action = 'unknown';
    let schoolId = null;
    
    if (req.method === 'POST' && req.originalUrl === '/api/schools') {
      action = 'create_school';
    } else if (req.method === 'PUT' && req.params.schoolId) {
      action = 'update_school';
      schoolId = req.params.schoolId;
    } else if (req.method === 'DELETE' && req.params.schoolId) {
      action = 'delete_school';
      schoolId = req.params.schoolId;
    } else if (req.originalUrl.includes('/teachers') && req.method === 'POST') {
      action = 'add_teacher';
      schoolId = req.params.schoolId;
    } else if (req.originalUrl.includes('/teachers') && req.method === 'DELETE') {
      action = 'remove_teacher';
      schoolId = req.params.schoolId;
    }
    
    // Store original end method
    const originalEnd = res.end;
    
    // Override end method to log action after successful response
    res.end = function(chunk, encoding) {
      // Check if response was successful
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Log the school administrative action
        logger.logSchoolAction(action, req.user, { _id: schoolId }, {
          method: req.method,
          url: req.originalUrl,
          body: req.body
        });
      }
      
      // Call original end method
      return originalEnd.call(this, chunk, encoding);
    };
    
    next();
  };
};

/**
 * Middleware to log API usage by school
 * @returns {Function} - Express middleware function
 */
exports.logApiUsageBySchool = () => {
  return (req, res, next) => {
    // Skip if not an API request
    if (!req.originalUrl.includes('/api/')) {
      return next();
    }
    
    // Record start time
    const start = process.hrtime();
    
    // Log when response is finished
    onFinished(res, () => {
      // Calculate response time
      const diff = process.hrtime(start);
      const responseTime = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
      
      // Extract endpoint from URL
      const endpoint = req.originalUrl.split('?')[0];
      
      // Log the API usage
      logger.logApiUsage(req, res, { 
        responseTime,
        endpoint
      });
    });
    
    next();
  };
};

/**
 * Middleware to log errors
 * @returns {Function} - Express middleware function
 */
exports.logErrors = () => {
  return (err, req, res, next) => {
    // Log the error
    logger.logError(err, req);
    
    // Continue to the next error handler
    next(err);
  };
};

/**
 * Middleware to log performance metrics
 * @param {String} metricName - Name of the metric
 * @returns {Function} - Express middleware function
 */
exports.logPerformance = (metricName) => {
  return (req, res, next) => {
    // Record start time
    const start = process.hrtime();
    
    // Log when headers are sent
    onHeaders(res, () => {
      // Calculate response time
      const diff = process.hrtime(start);
      const responseTime = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
      
      // Log the performance metric
      logger.logPerformance(metricName, responseTime, {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode
      });
    });
    
    next();
  };
};

/**
 * Middleware to log security events
 * @returns {Function} - Express middleware function
 */
exports.logSecurityEvents = () => {
  return (req, res, next) => {
    // Skip if not a security-related endpoint
    if (!req.originalUrl.includes('/api/auth') && !req.originalUrl.includes('/api/users')) {
      return next();
    }
    
    // Determine security event based on request method and URL
    let event = null;
    
    if (req.originalUrl.includes('/api/auth/signin') && req.method === 'POST') {
      event = 'login_attempt';
    } else if (req.originalUrl.includes('/api/auth/signup') && req.method === 'POST') {
      event = 'user_registration';
    } else if (req.originalUrl.includes('/api/users') && req.method === 'PUT') {
      event = 'user_update';
    } else if (req.originalUrl.includes('/api/auth/reset-password') && req.method === 'POST') {
      event = 'password_reset_request';
    }
    
    // Skip if no security event identified
    if (!event) {
      return next();
    }
    
    // Store original end method
    const originalEnd = res.end;
    
    // Override end method to log security event after response
    res.end = function(chunk, encoding) {
      // Log the security event
      logger.logSecurity(event, req.user, {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        statusCode: res.statusCode,
        success: res.statusCode >= 200 && res.statusCode < 300
      });
      
      // Call original end method
      return originalEnd.call(this, chunk, encoding);
    };
    
    next();
  };
};

// Export all middleware functions
module.exports = exports;
