import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';

/**
 * Service for affiliate-related API calls
 */
const AffiliateService = {
  /**
   * Get tracking links for the current affiliate
   * @param {Object} params - Query parameters including filters and sorting
   * @returns {Promise} - Promise with tracking links data
   */
  async getTrackingLinks(params = {}) {
    try {
      const response = await api.get('/affiliate/tracking-links', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching tracking links', error);
    }
  },

  /**
   * Create a new tracking link
   * @param {Object} data - Tracking link data
   * @returns {Promise} - Promise with created tracking link
   */
  async createTrackingLink(data) {
    try {
      const response = await api.post('/affiliate/tracking-links', data);
      return response.data;
    } catch (error) {
      return handleApiError('Error creating tracking link', error);
    }
  },

  /**
   * Delete tracking link
   * @param {string} id - Tracking link ID
   * @returns {Promise} - Promise with deletion status
   */
  async deleteTrackingLink(id) {
    try {
      const response = await api.delete(`/affiliate/tracking-links/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error deleting tracking link ${id}`, error);
    }
  },

  /**
   * Get affiliate profile including base URL and affiliate code
   * @returns {Promise} - Promise with affiliate profile data
   */
  async getAffiliateProfile() {
    try {
      const response = await api.get('/affiliate/profile');
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching affiliate profile', error);
    }
  },

  /**
   * Get popular products for affiliate links
   * @returns {Promise} - Promise with popular products data
   */
  async getPopularProducts() {
    try {
      const response = await api.get('/affiliate/popular-products');
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching popular products', error);
    }
  }
};

export default AffiliateService;
