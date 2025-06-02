/**
 * Advanced Logging Utility
 * Provides structured logging with various severity levels and metadata
 */

const winston = require('winston');
const { format, transports, createLogger } = winston;
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6
};

// Create custom format for console output
const consoleFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.colorize(),
  format.printf(({ timestamp, level, message, ...metadata }) => {
    let metaStr = '';
    
    if (Object.keys(metadata).length > 0) {
      // Handle special case for user and school
      if (metadata.user) {
        metaStr += `[User: ${metadata.user.id || metadata.user._id || 'unknown'}]`;
      }
      
      if (metadata.school) {
        metaStr += `[School: ${metadata.school.id || metadata.school._id || 'unknown'}]`;
      }
      
      // Add other metadata
      const otherMeta = { ...metadata };
      delete otherMeta.user;
      delete otherMeta.school;
      
      if (Object.keys(otherMeta).length > 0) {
        metaStr += ` ${JSON.stringify(otherMeta)}`;
      }
    }
    
    return `${timestamp} ${level}: ${message} ${metaStr}`;
  })
);

// Create custom format for file output (JSON)
const fileFormat = format.combine(
  format.timestamp(),
  format.json()
);

// Create logger instance
const logger = createLogger({
  levels: logLevels,
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: fileFormat,
  defaultMeta: { service: 'coursefunnels-api' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new transports.File({ 
      filename: path.join(logsDir, 'error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Write all logs with level 'info' and below to combined.log
    new transports.File({ 
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Write all logs with level 'http' to access.log
    new transports.File({ 
      filename: path.join(logsDir, 'access.log'), 
      level: 'http',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Write all logs with level 'debug' and below to debug.log in development
    ...(process.env.NODE_ENV !== 'production' ? [
      new transports.File({ 
        filename: path.join(logsDir, 'debug.log'), 
        level: 'debug',
        maxsize: 5242880, // 5MB
        maxFiles: 3
      })
    ] : []),
    
    // Console transport for all environments
    new transports.Console({
      format: consoleFormat
    })
  ],
  exceptionHandlers: [
    new transports.File({ 
      filename: path.join(logsDir, 'exceptions.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new transports.Console({
      format: consoleFormat
    })
  ],
  rejectionHandlers: [
    new transports.File({ 
      filename: path.join(logsDir, 'rejections.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new transports.Console({
      format: consoleFormat
    })
  ]
});

/**
 * Log HTTP request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Object} options - Additional options
 */
exports.logRequest = (req, res, options = {}) => {
  const { responseTime = 0 } = options;
  
  // Extract user and school info if available
  const user = req.user ? {
    id: req.user._id.toString(),
    email: req.user.email,
    role: req.user.role
  } : null;
  
  const school = req.user && req.user.school ? {
    id: req.user.school.toString()
  } : null;
  
  // Log the request
  logger.http(`${req.method} ${req.originalUrl || req.url}`, {
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.headers['user-agent'],
    responseTime,
    statusCode: res.statusCode,
    user,
    school,
    query: req.query,
    body: req.method !== 'GET' ? sanitizeRequestBody(req.body) : undefined
  });
};

/**
 * Sanitize request body to remove sensitive information
 * @param {Object} body - Request body
 * @returns {Object} - Sanitized body
 */
const sanitizeRequestBody = (body) => {
  if (!body) return undefined;
  
  // Create a copy of the body
  const sanitized = { ...body };
  
  // Remove sensitive fields
  const sensitiveFields = ['password', 'token', 'apiKey', 'secret', 'creditCard'];
  
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  
  return sanitized;
};

/**
 * Log school administrative action
 * @param {String} action - Action performed
 * @param {Object} user - User who performed the action
 * @param {Object} school - School affected by the action
 * @param {Object} details - Additional details
 */
exports.logSchoolAction = (action, user, school, details = {}) => {
  logger.info(`School Admin Action: ${action}`, {
    user: user ? {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    } : null,
    school: school ? {
      id: school._id.toString(),
      name: school.name
    } : null,
    action,
    details
  });
};

/**
 * Log API usage
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Object} options - Additional options
 */
exports.logApiUsage = (req, res, options = {}) => {
  const { responseTime = 0, endpoint, quota = {} } = options;
  
  // Extract user and school info if available
  const user = req.user ? {
    id: req.user._id.toString(),
    email: req.user.email,
    role: req.user.role
  } : null;
  
  const school = req.user && req.user.school ? {
    id: req.user.school.toString()
  } : null;
  
  // Log the API usage
  logger.info(`API Usage: ${req.method} ${endpoint || req.originalUrl || req.url}`, {
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.headers['user-agent'],
    responseTime,
    statusCode: res.statusCode,
    user,
    school,
    quota,
    endpoint: endpoint || req.originalUrl || req.url
  });
};

/**
 * Log error with context
 * @param {Error} error - Error object
 * @param {Object} req - Express request object (optional)
 * @param {Object} context - Additional context (optional)
 */
exports.logError = (error, req = null, context = {}) => {
  // Extract user and school info if available
  const user = req && req.user ? {
    id: req.user._id.toString(),
    email: req.user.email,
    role: req.user.role
  } : null;
  
  const school = req && req.user && req.user.school ? {
    id: req.user.school.toString()
  } : null;
  
  // Log the error
  logger.error(`${error.message}`, {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    user,
    school,
    request: req ? {
      method: req.method,
      url: req.originalUrl || req.url,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent']
    } : null,
    ...context
  });
};

/**
 * Log performance metric
 * @param {String} name - Metric name
 * @param {Number} value - Metric value
 * @param {Object} context - Additional context
 */
exports.logPerformance = (name, value, context = {}) => {
  logger.info(`Performance: ${name}`, {
    metric: {
      name,
      value
    },
    ...context
  });
};

/**
 * Log security event
 * @param {String} event - Security event
 * @param {Object} user - User involved
 * @param {Object} context - Additional context
 */
exports.logSecurity = (event, user = null, context = {}) => {
  logger.warn(`Security: ${event}`, {
    event,
    user: user ? {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    } : null,
    ...context
  });
};

// Export winston logger for direct use
exports.logger = logger;

// Export all logging functions
module.exports = exports;
