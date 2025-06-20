import api from '../utils/api';
import { handleApiError } from '../utils/errorHandler';

/**
 * Service for funnel-related API calls
 */
class FunnelService {
  /**
   * Get a funnel by ID
   * @param {string} id - Funnel ID
   * @returns {Promise<Object>} Funnel data
   */
  async getFunnel(id) {
    try {
      const response = await api.get(`/funnels/${id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get funnel analytics
   * @param {string} id - Funnel ID
   * @param {Object} params - Query parameters
   * @param {string} params.timeRange - Time range (e.g., '7d', '30d', '90d')
   * @returns {Promise<Object>} Funnel analytics data
   */
  async getFunnelAnalytics(id, params = {}) {
    try {
      const response = await api.get(`/funnels/${id}/analytics`, { params });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get funnel conversion goals
   * @param {string} id - Funnel ID
   * @returns {Promise<Array>} Funnel conversion goals
   */
  async getFunnelConversionGoals(id) {
    try {
      const response = await api.get(`/funnels/${id}/conversion-goals`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Update funnel conversion goals
   * @param {string} id - Funnel ID
   * @param {Array} goals - Updated conversion goals
   * @returns {Promise<Object>} Response data
   */
  async updateFunnelConversionGoals(id, goals) {
    try {
      const response = await api.put(`/funnels/${id}/goals`, { goals });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get funnel steps
   * @param {string} id - Funnel ID
   * @returns {Promise<Array>} Funnel steps
   */
  async getFunnelSteps(id) {
    try {
      const response = await api.get(`/funnels/${id}/steps`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get funnel performance metrics
   * @param {string} id - Funnel ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Funnel performance metrics
   */
  async getFunnelPerformance(id, params = {}) {
    try {
      const response = await api.get(`/funnels/${id}/performance`, { params });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }
}

export default new FunnelService();
