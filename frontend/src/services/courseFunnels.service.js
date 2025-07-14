import apiClient from './apiClient';

/**
 * Phase 3 API Service
 * Handles all API calls for Enhanced Offer System features
 * Integrates with real backend endpoints instead of mock data
 */
class CourseFunnelsService {
  
  // ==================== COURSE INTEGRATION APIs ====================
  
  /**
   * Get all available courses for offer integration
   * @param {Object} params - Query parameters (search, category, level, etc.)
   * @returns {Promise} - Promise with courses data
   */
  async getCourses(params = {}) {
    try {
      const response = await apiClient.get('/api/instructor/courses/builder', { params });
      return {
        success: true,
        data: response.data.data || response.data,
        pagination: response.data.pagination
      };
    } catch (error) {
      console.error('Error fetching courses:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch courses'
      };
    }
  }
  
  /**
   * Get course details by ID
   * @param {string} courseId - Course ID
   * @returns {Promise} - Promise with course details
   */
  async getCourseDetails(courseId) {
    try {
      const response = await apiClient.get(`/api/instructor/courses/builder/${courseId}`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Error fetching course details:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch course details'
      };
    }
  }
  
  /**
   * Get user progress for courses
   * @param {string} userId - User ID
   * @param {Array} courseIds - Array of course IDs
   * @returns {Promise} - Promise with progress data
   */
  async getUserProgress(userId, courseIds = []) {
    try {
      const response = await apiClient.get('/api/student/dashboard/continue-learning', {
        params: { userId, courseIds: courseIds.join(',') }
      });
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Error fetching user progress:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch user progress'
      };
    }
  }
  
  /**
   * Get user enrollments
   * @param {string} userId - User ID
   * @returns {Promise} - Promise with enrollment data
   */
  async getUserEnrollments(userId) {
    try {
      const response = await apiClient.get('/api/student/dashboard/overview', {
        params: { userId }
      });
      return {
        success: true,
        data: response.data.data?.enrollments || []
      };
    } catch (error) {
      console.error('Error fetching user enrollments:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch user enrollments'
      };
    }
  }
  
  // ==================== BUNDLE RECOMMENDATION APIs ====================
  
  /**
   * Get available bundles
   * @param {Object} params - Query parameters (featured, category, etc.)
   * @returns {Promise} - Promise with bundles data
   */
  async getBundles(params = {}) {
    try {
      const response = await apiClient.get('/api/bundles', { params });
      return {
        success: true,
        data: response.data.bundles || response.data,
        pagination: response.data.pagination
      };
    } catch (error) {
      console.error('Error fetching bundles:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch bundles'
      };
    }
  }
  
  /**
   * Get bundle details by ID
   * @param {string} bundleId - Bundle ID
   * @returns {Promise} - Promise with bundle details
   */
  async getBundleDetails(bundleId) {
    try {
      const response = await apiClient.get(`/api/bundles/${bundleId}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching bundle details:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch bundle details'
      };
    }
  }
  
  /**
   * Get AI-powered bundle recommendations
   * @param {Object} userProfile - User profile data
   * @returns {Promise} - Promise with recommendations
   */
  async getBundleRecommendations(userProfile) {
    try {
      const response = await apiClient.post('/api/student/dashboard/recommendations', {
        userProfile,
        type: 'bundles'
      });
      return {
        success: true,
        data: response.data.data || response.data
      };
    } catch (error) {
      console.error('Error fetching bundle recommendations:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch bundle recommendations'
      };
    }
  }
  
  // ==================== OFFER MANAGEMENT APIs ====================
  
  /**
   * Get all offers
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with offers data
   */
  async getOffers(params = {}) {
    try {
      const response = await apiClient.get('/api/offers', { params });
      return {
        success: true,
        data: response.data.offers || response.data,
        pagination: response.data.pagination
      };
    } catch (error) {
      console.error('Error fetching offers:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch offers'
      };
    }
  }
  
  /**
   * Get offer details by ID
   * @param {string} offerId - Offer ID
   * @returns {Promise} - Promise with offer details
   */
  async getOfferDetails(offerId) {
    try {
      const response = await apiClient.get(`/api/offers/${offerId}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching offer details:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch offer details'
      };
    }
  }
  
  /**
   * Create a new offer
   * @param {Object} offerData - Offer data
   * @returns {Promise} - Promise with created offer
   */
  async createOffer(offerData) {
    try {
      const response = await apiClient.post('/api/offers', offerData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error creating offer:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create offer'
      };
    }
  }
  
  /**
   * Update an offer
   * @param {string} offerId - Offer ID
   * @param {Object} offerData - Updated offer data
   * @returns {Promise} - Promise with updated offer
   */
  async updateOffer(offerId, offerData) {
    try {
      const response = await apiClient.put(`/api/offers/${offerId}`, offerData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error updating offer:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update offer'
      };
    }
  }
  
  // ==================== ANALYTICS & PERFORMANCE APIs ====================
  
  /**
   * Get offer performance analytics
   * @param {string} offerId - Offer ID
   * @param {Object} params - Query parameters (dateRange, etc.)
   * @returns {Promise} - Promise with analytics data
   */
  async getOfferAnalytics(offerId, params = {}) {
    try {
      const response = await apiClient.get('/api/analytics/sales', {
        params: { ...params, offerId }
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching offer analytics:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch offer analytics'
      };
    }
  }
  
  /**
   * Get funnel performance data
   * @param {string} funnelId - Funnel ID
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with funnel analytics
   */
  async getFunnelAnalytics(funnelId, params = {}) {
    try {
      const response = await apiClient.get('/api/analytics/funnel', {
        params: { ...params, funnelId }
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching funnel analytics:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch funnel analytics'
      };
    }
  }
  
  /**
   * Get engagement analytics
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with engagement data
   */
  async getEngagementAnalytics(params = {}) {
    try {
      const response = await apiClient.get('/api/analytics/engagement', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching engagement analytics:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch engagement analytics'
      };
    }
  }
  
  /**
   * Get course performance analytics
   * @param {string} courseId - Course ID
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with course analytics
   */
  async getCourseAnalytics(courseId, params = {}) {
    try {
      const response = await apiClient.get('/api/analytics/course-performance', {
        params: { ...params, courseId }
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching course analytics:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch course analytics'
      };
    }
  }
  
  // ==================== AI RECOMMENDATION APIs ====================
  
  /**
   * Get AI-powered course recommendations
   * @param {Object} context - Context data (current offer, user profile, etc.)
   * @returns {Promise} - Promise with recommendations
   */
  async getCourseRecommendations(context) {
    try {
      const response = await apiClient.post('/api/student/dashboard/recommendations', {
        ...context,
        type: 'courses'
      });
      return {
        success: true,
        data: response.data.data || response.data
      };
    } catch (error) {
      console.error('Error fetching course recommendations:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch course recommendations'
      };
    }
  }
  
  /**
   * Get AI-powered offer recommendations
   * @param {Object} context - Context data
   * @returns {Promise} - Promise with offer recommendations
   */
  async getOfferRecommendations(context) {
    try {
      const response = await apiClient.post('/api/student/dashboard/recommendations', {
        ...context,
        type: 'offers'
      });
      return {
        success: true,
        data: response.data.data || response.data
      };
    } catch (error) {
      console.error('Error fetching offer recommendations:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch offer recommendations'
      };
    }
  }
  
  // ==================== A/B TESTING APIs ====================
  
  /**
   * Get A/B test results for offers
   * @param {string} offerId - Offer ID
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with A/B test data
   */
  async getABTestResults(offerId, params = {}) {
    try {
      const response = await apiClient.get('/api/ab-testing/results', {
        params: { ...params, offerId }
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching A/B test results:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch A/B test results'
      };
    }
  }
  
  // ==================== MARKETPLACE APIs ====================
  
  /**
   * Search marketplace items
   * @param {Object} params - Search parameters
   * @returns {Promise} - Promise with search results
   */
  async searchMarketplace(params = {}) {
    try {
      const response = await apiClient.get('/api/marketplace/search', { params });
      return {
        success: true,
        data: response.data.items || response.data,
        pagination: response.data.pagination
      };
    } catch (error) {
      console.error('Error searching marketplace:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to search marketplace'
      };
    }
  }
  
  // ==================== UTILITY METHODS ====================
  
  /**
   * Export analytics data
   * @param {string} type - Export type (csv, excel, pdf)
   * @param {Object} params - Export parameters
   * @returns {Promise} - Promise with export data
   */
  async exportAnalytics(type, params = {}) {
    try {
      const response = await apiClient.get('/api/analytics/export', {
        params: { ...params, format: type },
        responseType: 'blob'
      });
      return {
        success: true,
        data: response.data,
        filename: response.headers['content-disposition']?.split('filename=')[1] || `analytics.${type}`
      };
    } catch (error) {
      console.error('Error exporting analytics:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to export analytics'
      };
    }
  }
  
  /**
   * Validate offer configuration
   * @param {Object} offerConfig - Offer configuration data
   * @returns {Promise} - Promise with validation results
   */
  async validateOfferConfig(offerConfig) {
    try {
      const response = await apiClient.post('/api/offers/validate', offerConfig);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error validating offer config:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to validate offer configuration'
      };
    }
  }
}

// Export singleton instance
const courseFunnelsService = new CourseFunnelsService();
export default courseFunnelsService;

// Export the class for testing
export { CourseFunnelsService };