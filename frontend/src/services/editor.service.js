import api from '../utils/api';
import { handleApiError } from '../utils/errorHandler';

/**
 * Service for editor-related API calls
 */
class EditorService {
  /**
   * Get element categories for the editor panel
   * @returns {Promise<Array>} Array of element categories with their elements
   */
  async getElementCategories() {
    try {
      const response = await api.get('/editor/elements');
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get page elements for the page editor
   * @param {string} pageId - ID of the page to get elements for
   * @returns {Promise<Array>} Array of page elements
   */
  async getPageElements(pageId) {
    try {
      const response = await api.get(`/editor/pages/${pageId}/elements`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get element properties for the property panel
   * @param {string} elementType - Type of element to get properties for
   * @returns {Promise<Object>} Element properties
   */
  async getElementProperties(elementType) {
    try {
      const response = await api.get(`/editor/elements/${elementType}/properties`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Update element properties
   * @param {string} elementId - ID of the element to update
   * @param {Object} properties - Updated properties
   * @returns {Promise<Object>} Updated element
   */
  async updateElementProperties(elementId, properties) {
    try {
      const response = await api.put(`/editor/elements/${elementId}`, properties);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Add a new element to a page
   * @param {string} pageId - ID of the page to add element to
   * @param {string} elementType - Type of element to add
   * @param {Object} initialProperties - Initial properties for the element
   * @returns {Promise<Object>} Added element
   */
  async addElement(pageId, elementType, initialProperties = {}) {
    try {
      const response = await api.post(`/editor/pages/${pageId}/elements`, {
        type: elementType,
        properties: initialProperties
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Delete an element from a page
   * @param {string} elementId - ID of the element to delete
   * @returns {Promise<Object>} Response data
   */
  async deleteElement(elementId) {
    try {
      const response = await api.delete(`/editor/elements/${elementId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }
}

export default new EditorService();
