import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';
import setAuthToken from '../utils/setAuthToken';

/**
 * Service for authentication-related API calls
 */
const AuthService = {
  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} - Promise with user data and token
   */
  async login(email, password) {
    try {
      console.log('Login attempt with:', { email, password: '***' });
      const response = await api.post('/auth/login', { email, password });
      
      console.log('Login response:', response.data);
      
      // Set token in local storage and axios headers
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        setAuthToken(response.data.token);
        console.log('Token saved to localStorage and set in axios defaults');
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
    // Remove token from local storage and axios headers
    localStorage.removeItem('token');
    setAuthToken(null);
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
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      return handleApiError('Error getting current user', error);
    }
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if user is authenticated
   */
  isAuthenticated() {
    // Check if token exists in local storage
    return localStorage.getItem('token') !== null;
  }
};

export default AuthService;
