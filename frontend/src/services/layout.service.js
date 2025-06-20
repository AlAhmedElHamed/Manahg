import api from '../utils/api';
import { handleApiError } from '../utils/errorHandler';

/**
 * Service for layout-related API calls
 */
class LayoutService {
  /**
   * Get layout styles for a specific component
   * @param {string} componentName - Name of the component
   * @returns {Promise<Object>} Layout styles
   */
  async getLayoutStyles(componentName) {
    try {
      const response = await api.get(`/layout/styles/${componentName}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get menu items for a specific layout
   * @param {string} layoutType - Type of layout (e.g., 'admin', 'saas', 'instructor')
   * @returns {Promise<Array>} Menu items
   */
  async getMenuItems(layoutType) {
    try {
      const response = await api.get(`/layout/menu-items/${layoutType}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get notifications for the current user
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Maximum number of notifications to return
   * @returns {Promise<Array>} Notifications
   */
  async getNotifications(params = {}) {
    try {
      const response = await api.get('/layout/notifications', { params });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get user preferences for layout settings
   * @returns {Promise<Object>} User preferences
   */
  async getUserLayoutPreferences() {
    try {
      const response = await api.get('/layout/preferences');
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Update user preferences for layout settings
   * @param {Object} preferences - Updated preferences
   * @returns {Promise<Object>} Updated preferences
   */
  async updateUserLayoutPreferences(preferences) {
    try {
      const response = await api.put('/layout/preferences', preferences);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }
}

export default new LayoutService();
