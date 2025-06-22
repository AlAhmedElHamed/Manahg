/**
 * Admin Service
 * 
 * This module provides methods for interacting with the admin-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get admin dashboard statistics
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Dashboard statistics
 */
export const getDashboardStats = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/dashboard/stats', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    
    // Return default data structure as fallback
    return {
      users: {
        total: 0,
        active: 0,
        new: 0,
        growth: 0
      },
      revenue: {
        total: 0,
        monthly: 0,
        growth: 0,
        arpu: 0
      },
      tenants: {
        total: 0,
        active: 0,
        new: 0
      },
      conversions: {
        rate: 0,
        trials: 0,
        upgrades: 0
      },
      system: {
        status: 'unknown',
        uptime: 0,
        errors: 0
      }
    };
  }
};

/**
 * Get admin dashboard system health metrics
 * @returns {Promise<Object>} - System health data
 */
export const getSystemHealth = async () => {
  try {
    const response = await apiClient.get('/admin/dashboard/system-health');
    return response.data;
  } catch (error) {
    console.error('Error fetching system health:', error);
    return {
      status: 'unknown',
      uptime: 0,
      memory: { used: 0, total: 0 },
      cpu: { usage: 0 },
      database: { status: 'unknown', connections: 0 },
      services: []
    };
  }
};

/**
 * Get admin dashboard recent activity
 * @param {Object} params - Query parameters (limit, offset, etc.)
 * @returns {Promise<Array>} - Recent activity data
 */
export const getRecentActivity = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/dashboard/recent-activity', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return [];
  }
};

/**
 * Get subscription plans
 * @returns {Promise<Array>} - Array of subscription plan objects
 */
export const getSubscriptionPlans = async () => {
  try {
    const response = await apiClient.get('/admin/subscription-plans');
    return response.data;
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    return [];
  }
};

/**
 * Get user roles
 * @returns {Promise<Array>} - Array of user role objects
 */
export const getUserRoles = async () => {
  try {
    const response = await apiClient.get('/admin/user-roles');
    return response.data;
  } catch (error) {
    console.error('Error fetching user roles:', error);
    return [];
  }
};

/**
 * Get billing analytics
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Billing analytics data
 */
export const getBillingAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/billing/analytics', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching billing analytics:', error);
    return {
      revenue: [],
      subscriptions: [],
      churn: [],
      mrr: []
    };
  }
};

/**
 * Get system status
 * @returns {Promise<Object>} - System status data
 */
export const getSystemStatus = async () => {
  try {
    const response = await apiClient.get('/admin/system/status');
    return response.data;
  } catch (error) {
    console.error('Error fetching system status:', error);
    return {
      status: 'unknown',
      services: [],
      uptime: 0,
      load: 0
    };
  }
};



/**
 * Generate chart data (helper function for frontend when API is unavailable)
 * @param {number} baseValue - Base value for the chart
 * @param {number} days - Number of days to generate data for
 * @returns {Array} - Array of data points
 */
export const generateChartData = (baseValue = 100, days = 14) => {
  const data = [];
  let currentValue = baseValue;
  
  for (let i = 0; i < days; i++) {
    // Random fluctuation between -10% and +15%
    const change = currentValue * (Math.random() * 0.25 - 0.1);
    currentValue += change;
    currentValue = Math.max(currentValue, baseValue * 0.5); // Don't go below 50% of base
    
    data.push({
      day: i + 1,
      value: Math.round(currentValue)
    });
  }
  
  return data;
};

/**
 * Get all users with pagination and filtering
 * @param {Object} params - Query parameters (page, limit, search, filters)
 * @returns {Promise<Object>} - Users data with pagination
 */
export const getUsers = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - User data
 */
export const getUserById = async (userId) => {
  try {
    const response = await apiClient.get(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

/**
 * Update user
 * @param {string} userId - User ID
 * @param {Object} userData - User data to update
 * @returns {Promise<Object>} - Updated user data
 */
export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(`/admin/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

/**
 * Delete user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteUser = async (userId) => {
  try {
    const response = await apiClient.delete(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

/**
 * Get system settings
 * @returns {Promise<Object>} - System settings
 */
export const getSystemSettings = async () => {
  try {
    const response = await apiClient.get('/admin/settings');
    return response.data;
  } catch (error) {
    console.error('Error fetching system settings:', error);
    throw error;
  }
};

/**
 * Update system settings
 * @param {Object} settings - Settings to update
 * @returns {Promise<Object>} - Updated settings
 */
export const updateSystemSettings = async (settings) => {
  try {
    const response = await apiClient.put('/admin/settings', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating system settings:', error);
    throw error;
  }
};

export default {
  getDashboardStats,
  getSystemHealth,
  getRecentActivity,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getSystemSettings,
  updateSystemSettings
};
