import apiService from './apiService';

/**
 * Service for interacting with Tenant Management API endpoints
 */
const tenantService = {
  /**
   * Get all tenants with filtering and pagination
   * @param {Object} params - Query parameters
   * @returns {Promise} - API response
   */
  getTenants: (params) => 
    apiService.request({
      method: 'GET',
      url: '/tenants',
      params
    }),

  /**
   * Get a specific tenant by ID
   * @param {string} id - Tenant ID
   * @returns {Promise} - API response
   */
  getTenantById: (id) => 
    apiService.request({
      method: 'GET',
      url: `/tenants/${id}`
    }),

  /**
   * Create a new tenant
   * @param {Object} data - Tenant data
   * @returns {Promise} - API response
   */
  createTenant: (data) => 
    apiService.request({
      method: 'POST',
      url: '/tenants',
      data
    }),

  /**
   * Update an existing tenant
   * @param {string} id - Tenant ID
   * @param {Object} data - Updated tenant data
   * @returns {Promise} - API response
   */
  updateTenant: (id, data) => 
    apiService.request({
      method: 'PUT',
      url: `/tenants/${id}`,
      data
    }),

  /**
   * Delete a tenant
   * @param {string} id - Tenant ID
   * @returns {Promise} - API response
   */
  deleteTenant: (id) => 
    apiService.request({
      method: 'DELETE',
      url: `/tenants/${id}`
    }),

  /**
   * Get tenant dashboard overview
   * @param {string} id - Tenant ID
   * @returns {Promise} - API response
   */
  getTenantDashboard: (id) => 
    apiService.request({
      method: 'GET',
      url: `/tenants/${id}/dashboard`
    }),

  /**
   * Get tenant form data (for creating/editing tenants)
   * @returns {Promise} - API response
   */
  getTenantFormData: () => 
    apiService.request({
      method: 'GET',
      url: '/tenants/form-data'
    }),

  /**
   * Check if a domain is available
   * @param {string} domain - Domain to check
   * @returns {Promise} - API response
   */
  checkDomainAvailability: (domain) => 
    apiService.request({
      method: 'GET',
      url: `/tenants/check-domain/${domain}`
    }),

  /**
   * Validate if a tenant can be deleted
   * @param {string} id - Tenant ID
   * @returns {Promise} - API response
   */
  validateTenantDelete: (id) => 
    apiService.request({
      method: 'GET',
      url: `/tenants/${id}/validate-delete`
    }),

  /**
   * Update tenant status
   * @param {string} id - Tenant ID
   * @param {string} status - New status
   * @returns {Promise} - API response
   */
  updateTenantStatus: (id, status) => 
    apiService.request({
      method: 'PUT',
      url: `/tenants/${id}/status`,
      data: { status }
    }),

  /**
   * Get tenant theme settings
   * @param {string} id - Tenant ID
   * @returns {Promise} - API response
   */
  getTenantTheme: (id) => 
    apiService.request({
      method: 'GET',
      url: `/tenants/${id}/theme`
    }),

  /**
   * Update tenant theme settings
   * @param {string} id - Tenant ID
   * @param {Object} themeData - Theme data
   * @returns {Promise} - API response
   */
  updateTenantTheme: (id, themeData) => 
    apiService.request({
      method: 'PUT',
      url: `/tenants/${id}/theme`,
      data: themeData
    })
};

export default tenantService;
