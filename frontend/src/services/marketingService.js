import axios from 'axios';
import { getAuthToken } from '../utils/auth';

/**
 * Marketing Service for Phase 5.1 Implementation
 * Handles SEO optimization, social media tools, promotion management, and affiliate recruitment
 */
class MarketingService {
  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      timeout: 30000,
    });

    // Request interceptor for authentication
    this.api.interceptors.request.use(
      (config) => {
        const token = getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('Marketing Service API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  // Retry mechanism for failed requests
  async retryRequest(requestFn, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // ===== SEO OPTIMIZATION =====

  /**
   * Get SEO optimization data for instructor
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} SEO data
   */
  async getSEOOptimization(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/seo/${instructorId}`, { params });
      return response.data;
    });
  }

  /**
   * Update SEO settings
   * @param {string} instructorId - Instructor ID
   * @param {Object} seoData - SEO configuration data
   * @returns {Promise<Object>} Updated SEO data
   */
  async updateSEOSettings(instructorId, seoData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructor/marketing/seo/${instructorId}`, seoData);
      return response.data;
    });
  }

  /**
   * Get SEO analytics
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} SEO analytics data
   */
  async getSEOAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/seo/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  /**
   * Generate SEO recommendations
   * @param {string} instructorId - Instructor ID
   * @param {Object} contentData - Content to analyze
   * @returns {Promise<Object>} SEO recommendations
   */
  async generateSEORecommendations(instructorId, contentData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructor/marketing/seo/${instructorId}/recommendations`, contentData);
      return response.data;
    });
  }

  // ===== SOCIAL MEDIA TOOLS =====

  /**
   * Get social media integration settings
   * @param {string} instructorId - Instructor ID
   * @returns {Promise<Object>} Social media settings
   */
  async getSocialMediaSettings(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/social-media/${instructorId}`);
      return response.data;
    });
  }

  /**
   * Update social media integration
   * @param {string} instructorId - Instructor ID
   * @param {Object} socialMediaData - Social media configuration
   * @returns {Promise<Object>} Updated settings
   */
  async updateSocialMediaIntegration(instructorId, socialMediaData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructor/marketing/social-media/${instructorId}`, socialMediaData);
      return response.data;
    });
  }

  /**
   * Get social media analytics
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Social media analytics
   */
  async getSocialMediaAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/social-media/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  /**
   * Schedule social media post
   * @param {string} instructorId - Instructor ID
   * @param {Object} postData - Post content and scheduling data
   * @returns {Promise<Object>} Scheduled post data
   */
  async scheduleSocialMediaPost(instructorId, postData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructor/marketing/social-media/${instructorId}/schedule`, postData);
      return response.data;
    });
  }

  /**
   * Get scheduled social media posts
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Scheduled posts
   */
  async getScheduledPosts(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/social-media/${instructorId}/scheduled`, { params });
      return response.data;
    });
  }

  // ===== PROMOTION MANAGEMENT =====

  /**
   * Get promotions for instructor
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Promotions data
   */
  async getPromotions(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/promotions/${instructorId}`, { params });
      return response.data;
    });
  }

  /**
   * Create new promotion
   * @param {string} instructorId - Instructor ID
   * @param {Object} promotionData - Promotion details
   * @returns {Promise<Object>} Created promotion
   */
  async createPromotion(instructorId, promotionData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructor/marketing/promotions/${instructorId}`, promotionData);
      return response.data;
    });
  }

  /**
   * Update promotion
   * @param {string} instructorId - Instructor ID
   * @param {string} promotionId - Promotion ID
   * @param {Object} promotionData - Updated promotion data
   * @returns {Promise<Object>} Updated promotion
   */
  async updatePromotion(instructorId, promotionId, promotionData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructor/marketing/promotions/${instructorId}/${promotionId}`, promotionData);
      return response.data;
    });
  }

  /**
   * Delete promotion
   * @param {string} instructorId - Instructor ID
   * @param {string} promotionId - Promotion ID
   * @returns {Promise<Object>} Deletion result
   */
  async deletePromotion(instructorId, promotionId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/instructor/marketing/promotions/${instructorId}/${promotionId}`);
      return response.data;
    });
  }

  /**
   * Get promotion analytics
   * @param {string} instructorId - Instructor ID
   * @param {string} promotionId - Promotion ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Promotion analytics
   */
  async getPromotionAnalytics(instructorId, promotionId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/promotions/${instructorId}/${promotionId}/analytics`, { params });
      return response.data;
    });
  }

  // ===== AFFILIATE RECRUITMENT =====

  /**
   * Get affiliate recruitment settings
   * @param {string} instructorId - Instructor ID
   * @returns {Promise<Object>} Affiliate recruitment settings
   */
  async getAffiliateRecruitmentSettings(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/affiliate-recruitment/${instructorId}`);
      return response.data;
    });
  }

  /**
   * Update affiliate recruitment settings
   * @param {string} instructorId - Instructor ID
   * @param {Object} recruitmentData - Recruitment configuration
   * @returns {Promise<Object>} Updated settings
   */
  async updateAffiliateRecruitmentSettings(instructorId, recruitmentData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructor/marketing/affiliate-recruitment/${instructorId}`, recruitmentData);
      return response.data;
    });
  }

  /**
   * Get affiliate recruitment campaigns
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Recruitment campaigns
   */
  async getRecruitmentCampaigns(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/affiliate-recruitment/${instructorId}/campaigns`, { params });
      return response.data;
    });
  }

  /**
   * Create affiliate recruitment campaign
   * @param {string} instructorId - Instructor ID
   * @param {Object} campaignData - Campaign details
   * @returns {Promise<Object>} Created campaign
   */
  async createRecruitmentCampaign(instructorId, campaignData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructor/marketing/affiliate-recruitment/${instructorId}/campaigns`, campaignData);
      return response.data;
    });
  }

  /**
   * Get affiliate recruitment analytics
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Recruitment analytics
   */
  async getRecruitmentAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/affiliate-recruitment/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  // ===== GENERAL MARKETING TOOLS =====

  /**
   * Get marketing dashboard overview
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Marketing overview data
   */
  async getMarketingOverview(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/overview/${instructorId}`, { params });
      return response.data;
    });
  }

  /**
   * Get marketing recommendations
   * @param {string} instructorId - Instructor ID
   * @returns {Promise<Object>} Marketing recommendations
   */
  async getMarketingRecommendations(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/recommendations/${instructorId}`);
      return response.data;
    });
  }

  /**
   * Export marketing data
   * @param {string} instructorId - Instructor ID
   * @param {Object} exportParams - Export parameters
   * @returns {Promise<Blob>} Export file
   */
  async exportMarketingData(instructorId, exportParams) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructor/marketing/export/${instructorId}`, exportParams, {
        responseType: 'blob'
      });
      return response.data;
    });
  }
}

// Create and export singleton instance
const marketingService = new MarketingService();
export default marketingService;