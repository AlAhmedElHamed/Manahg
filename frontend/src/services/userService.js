/**
 * User Service
 * 
 * This module provides methods for user authentication and profile management
 * using the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Log in a user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User data and token
 */
export const login = async (email, password) => {
  try {
    const response = await apiClient.post('/auth/login', { email, password });
    
    // Store token in localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userEmail', email);
    }
    
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} - Created user data and token
 */
export const register = async (userData) => {
  try {
    const response = await apiClient.post('/auth/register', userData);
    
    // Store token in localStorage if provided
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userEmail', userData.email);
    }
    
    return response.data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

/**
 * Log out the current user
 * @returns {Promise<boolean>} - Success status
 */
export const logout = async () => {
  try {
    // Call logout endpoint if your API requires it
    await apiClient.post('/auth/logout');
    
    // Clear local storage
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    
    // Still clear local storage even if API call fails
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    
    return false;
  }
};

/**
 * Get the current user's profile
 * @returns {Promise<Object|null>} - User profile data
 */
export const getCurrentUser = async () => {
  try {
    const response = await apiClient.get('/users/me');
    return response.data;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
};

/**
 * Update the current user's profile
 * @param {Object} userData - Updated user data
 * @returns {Promise<Object>} - Updated user profile
 */
export const updateProfile = async (userData) => {
  try {
    const response = await apiClient.put('/users/me', userData);
    return response.data;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

/**
 * Change the user's password
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<boolean>} - Success status
 */
export const changePassword = async (currentPassword, newPassword) => {
  try {
    await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return true;
  } catch (error) {
    console.error('Error changing password:', error);
    throw error;
  }
};

/**
 * Request a password reset
 * @param {string} email - User email
 * @returns {Promise<boolean>} - Success status
 */
export const requestPasswordReset = async (email) => {
  try {
    await apiClient.post('/auth/forgot-password', { email });
    return true;
  } catch (error) {
    console.error('Error requesting password reset:', error);
    throw error;
  }
};

/**
 * Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<boolean>} - Success status
 */
export const resetPassword = async (token, newPassword) => {
  try {
    await apiClient.post('/auth/reset-password', {
      token,
      newPassword
    });
    return true;
  } catch (error) {
    console.error('Error resetting password:', error);
    throw error;
  }
};
