import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';
import setAuthToken from '../utils/setAuthToken';

// Cache for getCurrentUser to prevent multiple calls
let userRequestCache = {
  promise: null,
  timestamp: 0
};

// Cache expiration time in milliseconds (5 seconds)
const CACHE_EXPIRATION = 5000;

/**
 * Service for authentication-related API calls
 */
const AuthService = {
  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {boolean} rememberMe - Whether to remember the user session
   * @returns {Promise} - Promise with user data and token
   */
  async login(email, password, rememberMe = false) {
    try {
      // Clear the user cache before login to ensure we get fresh data
      this.clearUserCache();
      
      console.log('Login attempt with:', { email, password: '***', rememberMe });
      const response = await api.post('/auth/login', { email, password, rememberMe });
      
      console.log('Login response:', response.data);
      
      // Set token in local storage and axios headers
      if (response.data.token) {
        // Store token in localStorage or sessionStorage based on rememberMe
        if (rememberMe) {
          localStorage.setItem('token', response.data.token);
          console.log('Token saved to localStorage (remember me enabled)');
        } else {
          sessionStorage.setItem('token', response.data.token);
          console.log('Token saved to sessionStorage (remember me disabled)');
        }
        
        setAuthToken(response.data.token);
        console.log('Token set in axios defaults');
      } else {
        console.warn('No token received in login response');
      }
      
      return response.data;
    } catch (error) {
      console.error('Login error details:', error.response?.data || error.message);
      return handleApiError('Error logging in', error);
    }
  },

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise} - Promise with user data
   */
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      return handleApiError('Error registering user', error);
    }
  },

  /**
   * Logout user
   */
  logout() {
    // Remove token from both localStorage and sessionStorage
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    // Remove auth header from axios
    setAuthToken(null);
    // Clear the user cache
    this.clearUserCache();
  },

  /**
   * Resend verification email
   * @param {string} email - User email
   * @returns {Promise} - Promise with success status
   */
  async resendVerification(email) {
    try {
      const response = await api.post('/auth/resend-verification', { email });
      return response.data;
    } catch (error) {
      return handleApiError('Error resending verification email', error);
    }
  },

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise} - Promise with success status
   */
  async requestPasswordReset(email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      return handleApiError('Error requesting password reset', error);
    }
  },

  /**
   * Reset password
   * @param {string} token - Reset token
   * @param {string} password - New password
   * @returns {Promise} - Promise with success status
   */
  async resetPassword(token, password) {
    try {
      const response = await api.post('/auth/reset-password', { token, password });
      return response.data;
    } catch (error) {
      return handleApiError('Error resetting password', error);
    }
  },

  /**
   * Get current user
   * @returns {Promise} - Promise with user data
   */
  async getCurrentUser() {
    const now = Date.now();
    
    // If we have a cached promise that hasn't expired, return it
    if (userRequestCache.promise && (now - userRequestCache.timestamp < CACHE_EXPIRATION)) {
      console.log('Using cached user request');
      return userRequestCache.promise;
    }
    
    // Create a new promise for the user request
    userRequestCache.timestamp = now;
    userRequestCache.promise = new Promise(async (resolve, reject) => {
      try {
        const response = await api.get('/auth/me');
        // Extract user object from response if it exists
        if (response.data && response.data.user) {
          console.log('User data received from API:', response.data.user);
          resolve(response.data.user); // Return the user object directly
        } else {
          console.warn('User data not found in API response:', response.data);
          resolve(response.data); // Fallback to returning the whole response
        }
      } catch (error) {
        const result = handleApiError('Error getting current user', error);
        resolve(result); // Resolve with error result instead of rejecting to prevent unhandled promise rejections
      }
    });
    
    return userRequestCache.promise;
  },
  
  /**
   * Clear the user request cache
   */
  clearUserCache() {
    userRequestCache = {
      promise: null,
      timestamp: 0
    };
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if user is authenticated
   */
  isAuthenticated() {
    // Check if token exists in either localStorage or sessionStorage
    return localStorage.getItem('token') !== null || sessionStorage.getItem('token') !== null;
  }
};

// Add the new methods to the exported object
export default AuthService;
