/**
 * Affiliate Service
 * 
 * This module provides methods for interacting with the affiliate-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get affiliate dashboard statistics
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Dashboard statistics
 */
export const getAffiliateStats = async (affiliateId, params = {}) => {
  try {
    const response = await apiClient.get(`/affiliates/${affiliateId}/stats`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching affiliate stats:', error);
    
    // Return default data structure as fallback
    return {
      earnings: {
        total: 0,
        pending: 0,
        paid: 0,
        lastMonth: 0
      },
      referrals: {
        total: 0,
        converted: 0,
        pending: 0,
        conversionRate: 0
      },
      clicks: {
        total: 0,
        unique: 0,
        lastMonth: 0
      },
      commissions: []
    };
  }
};

/**
 * Get affiliate payments history
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of payment objects
 */
export const getAffiliatePayments = async (affiliateId, params = {}) => {
  try {
    const response = await apiClient.get(`/affiliates/${affiliateId}/payments`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching affiliate payments:', error);
    return [];
  }
};

/**
 * Get affiliate referrals
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of referral objects
 */
export const getAffiliateReferrals = async (affiliateId, params = {}) => {
  try {
    const response = await apiClient.get(`/affiliates/${affiliateId}/referrals`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching affiliate referrals:', error);
    return [];
  }
};

/**
 * Get affiliate links
 * @param {string} affiliateId - ID of the affiliate
 * @returns {Promise<Array>} - Array of affiliate link objects
 */
export const getAffiliateLinks = async (affiliateId) => {
  try {
    const response = await apiClient.get(`/affiliates/${affiliateId}/links`);
    return response.data;
  } catch (error) {
    console.error('Error fetching affiliate links:', error);
    return [];
  }
};

/**
 * Create a new affiliate link
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} linkData - Link data (course ID, custom slug, etc.)
 * @returns {Promise<Object>} - Created affiliate link object
 */
export const createAffiliateLink = async (affiliateId, linkData) => {
  try {
    const response = await apiClient.post(`/affiliates/${affiliateId}/links`, linkData);
    return response.data;
  } catch (error) {
    console.error('Error creating affiliate link:', error);
    throw error;
  }
};

/**
 * Get affiliate analytics data
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} params - Query parameters (date range, metrics, etc.)
 * @returns {Promise<Object>} - Analytics data
 */
export const getAffiliateAnalytics = async (affiliateId, params = {}) => {
  try {
    const response = await apiClient.get(`/affiliates/${affiliateId}/analytics`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching affiliate analytics:', error);
    
    // Return default data structure as fallback
    return {
      timeSeriesData: [],
      conversionData: {
        rate: 0,
        bySource: [],
        byProduct: []
      },
      geographicData: [],
      deviceData: []
    };
  }
};

/**
 * Request affiliate payment
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} paymentData - Payment request data
 * @returns {Promise<Object>} - Payment request result
 */
export const requestAffiliatePayment = async (affiliateId, paymentData) => {
  try {
    const response = await apiClient.post(`/affiliates/${affiliateId}/payments/request`, paymentData);
    return response.data;
  } catch (error) {
    console.error('Error requesting affiliate payment:', error);
    throw error;
  }
};

/**
 * Update affiliate payment settings
 * @param {string} affiliateId - ID of the affiliate
 * @param {Object} settings - Payment settings
 * @returns {Promise<Object>} - Updated settings
 */
export const updateAffiliatePaymentSettings = async (affiliateId, settings) => {
  try {
    const response = await apiClient.put(`/affiliates/${affiliateId}/payment-settings`, settings);
    return response.data;
  } catch (error) {
    console.error('Error updating affiliate payment settings:', error);
    throw error;
  }
};
