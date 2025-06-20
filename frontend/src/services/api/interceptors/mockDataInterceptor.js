/**
 * DEPRECATED: Mock Data Interceptor
 * 
 * This interceptor has been disabled as part of removing all mockdata from the project.
 * It now returns a no-op function that doesn't modify the axios instance.
 */

/**
 * No-op function that doesn't add any interceptors
 * @param {Object} axiosInstance - The Axios instance (not modified)
 * @returns {Object} The unmodified axios instance
 */
const setupMockInterceptor = (axiosInstance) => {
  // No-op function - doesn't add any interceptors
  // This ensures any existing code that calls this function won't break
  return axiosInstance;
};

export default setupMockInterceptor;
