import apiService from './apiService';

/**
 * Service for interacting with Help & Documentation API endpoints
 */
const helpDocumentService = {
  /**
   * Get all help documents with filtering and pagination
   * @param {Object} params - Query parameters
   * @returns {Promise} - API response
   */
  getHelpDocuments: (params) => 
    apiService.request({
      method: 'GET',
      url: '/help',
      params
    }),

  /**
   * Get a specific help document by ID
   * @param {string} id - Help document ID
   * @returns {Promise} - API response
   */
  getHelpDocumentById: (id) => 
    apiService.request({
      method: 'GET',
      url: `/help/${id}`
    }),

  /**
   * Search help documents
   * @param {string} query - Search term
   * @param {string} category - Optional category filter
   * @returns {Promise} - API response
   */
  searchHelpDocuments: (query, category) => 
    apiService.request({
      method: 'GET',
      url: '/help/search',
      params: { query, category }
    }),

  /**
   * Get help document categories
   * @returns {Promise} - API response
   */
  getHelpCategories: () => 
    apiService.request({
      method: 'GET',
      url: '/help/categories'
    }),

  /**
   * Create a new help document
   * @param {Object} data - Help document data
   * @returns {Promise} - API response
   */
  createHelpDocument: (data) => 
    apiService.request({
      method: 'POST',
      url: '/help',
      data
    }),

  /**
   * Update an existing help document
   * @param {string} id - Help document ID
   * @param {Object} data - Updated help document data
   * @returns {Promise} - API response
   */
  updateHelpDocument: (id, data) => 
    apiService.request({
      method: 'PUT',
      url: `/help/${id}`,
      data
    }),

  /**
   * Delete a help document
   * @param {string} id - Help document ID
   * @returns {Promise} - API response
   */
  deleteHelpDocument: (id) => 
    apiService.request({
      method: 'DELETE',
      url: `/help/${id}`
    }),

  /**
   * Mark a document as helpful
   * @param {string} id - Help document ID
   * @returns {Promise} - API response
   */
  markDocumentAsHelpful: (id) => 
    apiService.request({
      method: 'POST',
      url: `/help/${id}/helpful`
    }),

  /**
   * Mark a document as not helpful
   * @param {string} id - Help document ID
   * @returns {Promise} - API response
   */
  markDocumentAsNotHelpful: (id) => 
    apiService.request({
      method: 'POST',
      url: `/help/${id}/not-helpful`
    }),

  /**
   * Get featured help documents
   * @returns {Promise} - API response
   */
  getFeaturedDocuments: () => 
    apiService.request({
      method: 'GET',
      url: '/help/featured'
    }),

  /**
   * Get popular help documents
   * @returns {Promise} - API response
   */
  getPopularDocuments: () => 
    apiService.request({
      method: 'GET',
      url: '/help/popular'
    })
};

export default helpDocumentService;
