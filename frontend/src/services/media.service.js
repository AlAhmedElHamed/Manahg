import api from '../utils/api';
import { handleApiError } from '../utils/errorHandler';

/**
 * Service for media-related API calls
 */
class MediaService {
  /**
   * Get available video providers based on subscription tier
   * @param {string} subscriptionTier - User's subscription tier
   * @returns {Promise<Object>} Available video providers
   */
  async getVideoProviders(subscriptionTier) {
    try {
      const response = await api.get('/media/video-providers', { 
        params: { tier: subscriptionTier } 
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get video provider features for comparison
   * @returns {Promise<Array>} Video provider features
   */
  async getVideoProviderFeatures() {
    try {
      const response = await api.get('/media/video-provider-features');
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Update user's preferred video provider
   * @param {string} providerId - ID of the selected provider
   * @returns {Promise<Object>} Updated user preferences
   */
  async updateVideoProvider(providerId) {
    try {
      const response = await api.put('/media/preferences/video-provider', { providerId });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get media upload settings
   * @returns {Promise<Object>} Media upload settings
   */
  async getMediaUploadSettings() {
    try {
      const response = await api.get('/media/upload-settings');
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }
}

export default new MediaService();
