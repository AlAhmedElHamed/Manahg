import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';

/**
 * Service for analytics-related API calls
 */
const AnalyticsService = {
  /**
   * Get sales analytics data
   * @param {Object} params - Query parameters including date range
   * @returns {Promise} - Promise with sales data
   */
  async getSalesData(params = {}) {
    try {
      const response = await api.get('/analytics/sales', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching sales data', error);
    }
  },

  /**
   * Get engagement analytics data
   * @param {Object} params - Query parameters including date range
   * @returns {Promise} - Promise with engagement data
   */
  async getEngagementData(params = {}) {
    try {
      const response = await api.get('/analytics/engagement', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching engagement data', error);
    }
  },

  /**
   * Get funnel analytics data
   * @param {Object} params - Query parameters including date range
   * @returns {Promise} - Promise with funnel data
   */
  async getFunnelData(params = {}) {
    try {
      const response = await api.get('/analytics/funnel', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching funnel data', error);
    }
  },

  /**
   * Get course performance data
   * @param {Object} params - Query parameters including course ID and date range
   * @returns {Promise} - Promise with course performance data
   */
  async getCoursePerformance(params = {}) {
    try {
      const response = await api.get('/analytics/course-performance', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching course performance data', error);
    }
  }
};

export default AnalyticsService;
