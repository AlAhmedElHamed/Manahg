/**
 * Authentication Utility Functions
 * Provides centralized authentication helpers for the application
 */

/**
 * Get the authentication token from localStorage
 * @returns {string|null} The auth token or null if not found
 */
export const getAuthToken = () => {
  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

/**
 * Set the authentication token in localStorage
 * @param {string} token - The auth token to store
 */
export const setAuthToken = (token) => {
  try {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  } catch (error) {
    console.error('Error setting auth token:', error);
  }
};

/**
 * Get the current user from localStorage
 * @returns {Object|null} The current user object or null if not found
 */
export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

/**
 * Set the current user in localStorage
 * @param {Object} user - The user object to store
 */
export const setCurrentUser = (user) => {
  try {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  } catch (error) {
    console.error('Error setting current user:', error);
  }
};

/**
 * Check if the user is authenticated
 * @returns {boolean} True if authenticated, false otherwise
 */
export const isAuthenticated = () => {
  const token = getAuthToken();
  const user = getCurrentUser();
  return !!(token && user);
};

/**
 * Clear all authentication data
 */
export const clearAuth = () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch (error) {
    console.error('Error clearing auth data:', error);
  }
};

/**
 * Get authorization headers for API requests
 * @returns {Object} Headers object with authorization
 */
export const getAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Check if the current user has a specific role
 * @param {string} role - The role to check
 * @returns {boolean} True if user has the role, false otherwise
 */
export const hasRole = (role) => {
  const user = getCurrentUser();
  return user && user.role === role;
};

/**
 * Check if the current user has any of the specified roles
 * @param {Array<string>} roles - Array of roles to check
 * @returns {boolean} True if user has any of the roles, false otherwise
 */
export const hasAnyRole = (roles) => {
  const user = getCurrentUser();
  return user && roles.includes(user.role);
};

/**
 * Get the user's role
 * @returns {string|null} The user's role or null if not authenticated
 */
export const getUserRole = () => {
  const user = getCurrentUser();
  return user ? user.role : null;
};

/**
 * Get the user's ID
 * @returns {string|null} The user's ID or null if not authenticated
 */
export const getUserId = () => {
  const user = getCurrentUser();
  return user ? user._id || user.id : null;
};

// Default export for backward compatibility
const auth = {
  getAuthToken,
  setAuthToken,
  getCurrentUser,
  setCurrentUser,
  isAuthenticated,
  clearAuth,
  getAuthHeaders,
  hasRole,
  hasAnyRole,
  getUserRole,
  getUserId
};

export default auth;