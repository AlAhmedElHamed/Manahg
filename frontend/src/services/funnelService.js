/**
 * Funnel Service
 * 
 * This module provides methods for interacting with the funnel-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get all funnels
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of funnel objects
 */
export const getFunnels = async (params = {}) => {
  try {
    const response = await apiClient.get('/funnels', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching funnels:', error);
    return []; // Return empty array as fallback
  }
};

/**
 * Get a funnel by ID
 * @param {string} id - Funnel ID
 * @returns {Promise<Object|null>} - Funnel object or null if not found
 */
export const getFunnelById = async (id) => {
  try {
    const response = await apiClient.get(`/funnels/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching funnel ${id}:`, error);
    return null;
  }
};

/**
 * Create a new funnel
 * @param {Object} funnelData - Funnel data
 * @returns {Promise<Object>} - Created funnel object
 */
export const createFunnel = async (funnelData) => {
  try {
    const response = await apiClient.post('/funnels', funnelData);
    return response.data;
  } catch (error) {
    console.error('Error creating funnel:', error);
    throw error;
  }
};

/**
 * Update a funnel
 * @param {string} id - Funnel ID
 * @param {Object} funnelData - Updated funnel data
 * @returns {Promise<Object>} - Updated funnel object
 */
export const updateFunnel = async (id, funnelData) => {
  try {
    const response = await apiClient.put(`/funnels/${id}`, funnelData);
    return response.data;
  } catch (error) {
    console.error(`Error updating funnel ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a funnel
 * @param {string} id - Funnel ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteFunnel = async (id) => {
  try {
    await apiClient.delete(`/funnels/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting funnel ${id}:`, error);
    return false;
  }
};

/**
 * Get funnel analytics
 * @param {string} id - Funnel ID
 * @param {Object} params - Query parameters (date range, metrics, etc.)
 * @returns {Promise<Object>} - Analytics data
 */
export const getFunnelAnalytics = async (id, params = {}) => {
  try {
    const response = await apiClient.get(`/funnels/${id}/analytics`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching analytics for funnel ${id}:`, error);
    return {};
  }
};

/**
 * Get funnel steps
 * @param {string} id - Funnel ID
 * @returns {Promise<Array>} - Array of funnel step objects
 */
export const getFunnelSteps = async (id) => {
  try {
    const response = await apiClient.get(`/funnels/${id}/steps`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching steps for funnel ${id}:`, error);
    return [];
  }
};

/**
 * Update funnel steps (reorder, add, remove)
 * @param {string} id - Funnel ID
 * @param {Array} steps - Updated array of step objects
 * @returns {Promise<Array>} - Updated array of step objects
 */
export const updateFunnelSteps = async (id, steps) => {
  try {
    const response = await apiClient.put(`/funnels/${id}/steps`, { steps });
    return response.data;
  } catch (error) {
    console.error(`Error updating steps for funnel ${id}:`, error);
    throw error;
  }
};

/**
 * Get funnel conversions
 * @param {string} id - Funnel ID
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Conversion data
 */
export const getFunnelConversions = async (id, params = {}) => {
  try {
    const response = await apiClient.get(`/funnels/${id}/conversions`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching conversions for funnel ${id}:`, error);
    return {};
  }
};
