import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';

/**
 * Service for dashboard-related API calls
 */
const DashboardService = {
  /**
   * Get dashboard overview data
   * @returns {Promise} - Promise with dashboard overview data
   */
  async getDashboardOverview() {
    try {
      const response = await api.get('/dashboard/overview');
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching dashboard overview', error);
    }
  },

  /**
   * Get courses for dashboard
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with courses data
   */
  async getDashboardCourses(params = {}) {
    try {
      const response = await api.get('/dashboard/courses', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching dashboard courses', error);
    }
  },

  /**
   * Get landing pages for dashboard
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with landing pages data
   */
  async getDashboardLandingPages(params = {}) {
    try {
      const response = await api.get('/dashboard/landing-pages', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching dashboard landing pages', error);
    }
  },

  /**
   * Get funnels for dashboard
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with funnels data
   */
  async getDashboardFunnels(params = {}) {
    try {
      const response = await api.get('/dashboard/funnels', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching dashboard funnels', error);
    }
  },

  /**
   * Get analytics data for dashboard
   * @param {Object} params - Query parameters (timeRange, etc.)
   * @returns {Promise} - Promise with analytics data
   */
  async getDashboardAnalytics(params = {}) {
    try {
      const response = await api.get('/dashboard/analytics', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching dashboard analytics', error);
    }
  },

  /**
   * Get top performing funnels
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with top funnels data
   */
  async getTopFunnels(params = {}) {
    try {
      const response = await api.get('/dashboard/top-funnels', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching top funnels', error);
    }
  },

  /**
   * Get upsells data
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with upsells data
   */
  async getUpsellsData(params = {}) {
    try {
      const response = await api.get('/dashboard/upsells', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching upsells data', error);
    }
  }
};

export default DashboardService;
