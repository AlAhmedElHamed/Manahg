/**
 * Marketplace Service
 * 
 * This module provides methods for interacting with the marketplace-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get vendor dashboard data
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Vendor dashboard data
 */
export const getVendorDashboard = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/marketplace/vendor/dashboard', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching vendor dashboard:', error);
    throw error;
  }
};

/**
 * Get vendor analytics data
 * @param {Object} params - Query parameters (date range, metrics, etc.)
 * @returns {Promise<Object>} - Vendor analytics data
 */
export const getVendorAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/marketplace/vendor/analytics', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching vendor analytics:', error);
    throw error;
  }
};

/**
 * Get vendor listings
 * @param {Object} params - Query parameters (status, category, pagination, etc.)
 * @returns {Promise<Object>} - Vendor listings data
 */
export const getVendorListings = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/marketplace/vendor/listings', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching vendor listings:', error);
    throw error;
  }
};

/**
 * Create a new listing
 * @param {Object} listingData - Listing data
 * @returns {Promise<Object>} - Created listing data
 */
export const createListing = async (listingData) => {
  try {
    const response = await apiClient.post('/api/marketplace/vendor/listings', listingData);
    return response.data;
  } catch (error) {
    console.error('Error creating listing:', error);
    throw error;
  }
};

/**
 * Update an existing listing
 * @param {string} listingId - Listing ID
 * @param {Object} listingData - Updated listing data
 * @returns {Promise<Object>} - Updated listing data
 */
export const updateListing = async (listingId, listingData) => {
  try {
    const response = await apiClient.put(`/api/marketplace/vendor/listings/${listingId}`, listingData);
    return response.data;
  } catch (error) {
    console.error('Error updating listing:', error);
    throw error;
  }
};

/**
 * Delete a listing
 * @param {string} listingId - Listing ID
 * @returns {Promise<Object>} - Deletion confirmation
 */
export const deleteListing = async (listingId) => {
  try {
    const response = await apiClient.delete(`/api/marketplace/vendor/listings/${listingId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting listing:', error);
    throw error;
  }
};

/**
 * Get vendor payout history
 * @param {Object} params - Query parameters (date range, status, pagination, etc.)
 * @returns {Promise<Object>} - Payout history data
 */
export const getPayoutHistory = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/marketplace/vendor/payouts', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching payout history:', error);
    throw error;
  }
};

/**
 * Get vendor profile
 * @returns {Promise<Object>} - Vendor profile data
 */
export const getVendorProfile = async () => {
  try {
    const response = await apiClient.get('/api/marketplace/vendor/profile');
    return response.data;
  } catch (error) {
    console.error('Error fetching vendor profile:', error);
    throw error;
  }
};

/**
 * Update vendor profile
 * @param {Object} profileData - Updated profile data
 * @returns {Promise<Object>} - Updated profile data
 */
export const updateVendorProfile = async (profileData) => {
  try {
    const response = await apiClient.put('/api/marketplace/vendor/profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error updating vendor profile:', error);
    throw error;
  }
};

/**
 * Get marketplace statistics (for admin/analytics)
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} - Marketplace statistics
 */
export const getMarketplaceStats = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/marketplace/stats', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching marketplace stats:', error);
    throw error;
  }
};

const MarketplaceService = {
  getVendorDashboard,
  getVendorAnalytics,
  getVendorListings,
  createListing,
  updateListing,
  deleteListing,
  getPayoutHistory,
  getVendorProfile,
  updateVendorProfile,
  getMarketplaceStats
};

export default MarketplaceService;