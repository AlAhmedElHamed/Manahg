/**
 * Global error handler utility
 * Provides consistent error responses across the application
 */

const mongoose = require('mongoose');

/**
 * Standard error handler for API responses
 * @param {Error} error - The error object
 * @param {Object} res - Express response object
 * @param {Number} statusCode - Optional status code override
 * @returns {Object} Express response with appropriate error details
 */
const errorHandler = (error, res, statusCode) => {
  // Handle different error types
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }))
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${error.path}: ${error.value}`
    });
  }

  if (error.code === 11000) { // Duplicate key error
    const field = Object.keys(error.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}: ${error.keyValue[field]}`
    });
  }

  // If a specific status code was provided, use it
  // Otherwise determine appropriate status code
  const code = statusCode || (error.statusCode || 500);

  return res.status(code).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};

/**
 * Async request handler wrapper to eliminate try/catch blocks
 * @param {Function} fn - The async controller function
 * @returns {Function} Express middleware function with error handling
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(error => {
    console.error(`[ERROR] ${error.message}`);
    return errorHandler(error, res);
  });
};

/**
 * Creates a new Error with status code
 * @param {String} message - Error message
 * @param {Number} statusCode - HTTP status code
 * @returns {Error} Error with statusCode property
 */
const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Log error details to the console and optionally to monitoring service
 * @param {Error} error - The error object
 * @param {String} context - Additional context about where the error occurred
 */
const logError = (error, context = '') => {
  console.error(`[ERROR] ${context ? `[${context}] ` : ''}${error.message}`);
  console.error(error.stack);
  
  // Here you could add additional logging to a service like Sentry
  // if (process.env.NODE_ENV === 'production') {
  //   // Send to error monitoring service
  // }
};

module.exports = {
  errorHandler,
  asyncHandler,
  createError,
  logError
};
