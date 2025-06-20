/**
 * Error handling utility for API calls
 * Used for handling errors when transitioning from mock data to real API data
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
  const errorDetails = error.error?.message || '';
  
  notifyFunction({
    type: 'error',
    message: errorMessage,
    details: errorDetails,
    duration: 5000
  });
};

/**
 * Handle network errors specifically
 * @param {Error} error - The error object
 * @returns {Object} - Standardized network error response
 */
export const handleNetworkError = (error) => {
  const isNetworkError = !error.response && error.message === 'Network Error';
  
  if (isNetworkError) {
    return {
      success: false,
      message: 'Unable to connect to the server. Please check your internet connection.',
      error: error,
      status: 0
    };
  }
  
  return handleApiError('Network error', error);
};

/**
 * Default export for backward compatibility
 */
export default {
  handleApiError,
  formatValidationErrors,
  displayErrorNotification,
  handleNetworkError
};
