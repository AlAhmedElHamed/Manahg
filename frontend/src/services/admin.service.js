import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';

/**
 * Service for admin-related API calls
 */
const AdminService = {
  /**
   * Get access analytics data
   * @param {Object} params - Query parameters including date range
   * @returns {Promise} - Promise with access analytics data
   */
  async getAccessAnalytics(params = {}) {
    try {
      const response = await api.get('/admin/analytics/access', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching access analytics', error);
    }
  },

  /**
   * Get audit logs
   * @param {Object} params - Query parameters including filters and pagination
   * @returns {Promise} - Promise with audit logs data
   */
  async getAuditLogs(params = {}) {
    try {
      const response = await api.get('/admin/audit-logs', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching audit logs', error);
    }
  },

  /**
   * Get billing analytics data
   * @param {Object} params - Query parameters including date range
   * @returns {Promise} - Promise with billing analytics data
   */
  async getBillingAnalytics(params = {}) {
    try {
      const response = await api.get('/admin/analytics/billing', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching billing analytics', error);
    }
  },

  /**
   * Get permissions data
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with permissions data
   */
  async getPermissions(params = {}) {
    try {
      const response = await api.get('/admin/permissions', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching permissions', error);
    }
  },

  /**
   * Create permission
   * @param {Object} data - Permission data
   * @returns {Promise} - Promise with created permission
   */
  async createPermission(data) {
    try {
      const response = await api.post('/admin/permissions', data);
      return response.data;
    } catch (error) {
      return handleApiError('Error creating permission', error);
    }
  },

  /**
   * Update permission
   * @param {string} id - Permission ID
   * @param {Object} data - Updated permission data
   * @returns {Promise} - Promise with updated permission
   */
  async updatePermission(id, data) {
    try {
      const response = await api.put(`/admin/permissions/${id}`, data);
      return response.data;
    } catch (error) {
      return handleApiError(`Error updating permission ${id}`, error);
    }
  },

  /**
   * Delete permission
   * @param {string} id - Permission ID
   * @returns {Promise} - Promise with deletion status
   */
  async deletePermission(id) {
    try {
      const response = await api.delete(`/admin/permissions/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error deleting permission ${id}`, error);
    }
  },

  /**
   * Get translations
   * @param {Object} params - Query parameters including language
   * @returns {Promise} - Promise with translations data
   */
  async getTranslations(params = {}) {
    try {
      const response = await api.get('/admin/translations', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching translations', error);
    }
  },

  /**
   * Get users
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with users data
   */
  async getUsers(params = {}) {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching users', error);
    }
  },

  /**
   * Get roles
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with roles data
   */
  async getRoles(params = {}) {
    try {
      const response = await api.get('/admin/roles', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching roles', error);
    }
  },

  /**
   * Get default permissions by role
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with default permissions data
   */
  async getDefaultPermissions(params = {}) {
    try {
      const response = await api.get('/admin/default-permissions', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching default permissions', error);
    }
  },

  /**
   * Update translation
   * @param {string} id - Translation ID
   * @param {Object} data - Updated translation data
   * @returns {Promise} - Promise with updated translation
   */
  async updateTranslation(id, data) {
    try {
      const response = await api.put(`/admin/translations/${id}`, data);
      return response.data;
    } catch (error) {
      return handleApiError(`Error updating translation ${id}`, error);
    }
  }
};

export default AdminService;
