/**
 * Error handling utilities for API calls
 */

/**
 * Handles API errors in a consistent way
 * @param {string} message - Error message prefix
 * @param {Error} error - The error object
 * @returns {Promise} - Rejected promise with error details
 */
export const handleApiError = (message, error) => {
  // Log the error with the provided message
  console.error(`${message}:`, error);
  
  // Create a standardized error response
  const errorResponse = {
    success: false,
    message: `${message}: ${error.message || 'Unknown error'}`,
    error: error.response?.data || error.message || error,
    status: error.response?.status || 500
  };
  
  // Return a rejected promise with the error response
  return Promise.reject(errorResponse);
};

/**
 * Format validation errors from API responses
 * @param {Object} validationErrors - Validation errors object
 * @returns {Array} - Array of formatted error messages
 */
export const formatValidationErrors = (validationErrors) => {
  if (!validationErrors) return [];
  
  return Object.entries(validationErrors).map(([field, errors]) => {
    if (Array.isArray(errors)) {
      return `${field}: ${errors.join(', ')}`;
    }
    return `${field}: ${errors}`;
  });
};

/**
 * Display error notification to user
 * @param {Object} error - Error object
 * @param {Function} notifyFunction - Function to display notification
 */
export const displayErrorNotification = (error, notifyFunction) => {
  if (!notifyFunction) return;
  
  const errorMessage = error.message || 'An unexpected error occurred';
  notifyFunction({
    type: 'error',
    message: errorMessage,
    duration: 5000
  });
};
