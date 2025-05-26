/**
 * Base Video Provider Service
 * 
 * This abstract class defines the interface for all video provider services.
 * Each specific provider (YouTube, Vimeo, etc.) should extend this class
 * and implement its methods.
 */
class BaseVideoProviderService {
  constructor() {
    if (this.constructor === BaseVideoProviderService) {
      throw new Error('BaseVideoProviderService is an abstract class and cannot be instantiated directly');
    }
  }

  /**
   * Get provider name
   * @returns {string} The name of the provider
   */
  getName() {
    throw new Error('Method not implemented');
  }

  /**
   * Check if a URL belongs to this provider
   * @param {string} url - The URL to check
   * @returns {boolean} True if the URL belongs to this provider
   */
  canHandle(url) {
    throw new Error('Method not implemented');
  }

  /**
   * Extract video ID from URL
   * @param {string} url - The video URL
   * @returns {string} The video ID
   */
  extractVideoId(url) {
    throw new Error('Method not implemented');
  }

  /**
   * Get video details from provider API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Video details (title, duration, thumbnail, etc.)
   */
  async getVideoDetails(videoId) {
    throw new Error('Method not implemented');
  }

  /**
   * Generate embed code for the video
   * @param {string} videoId - The video ID
   * @param {Object} options - Provider-specific options
   * @returns {string} HTML embed code
   */
  generateEmbedCode(videoId, options = {}) {
    throw new Error('Method not implemented');
  }

  /**
   * Get analytics data from the provider
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Analytics data
   */
  async getAnalytics(videoId) {
    throw new Error('Method not implemented');
  }

  /**
   * Check if the current subscription tier has access to this provider
   * @param {string} subscriptionTierId - The subscription tier ID
   * @returns {boolean} True if the subscription tier has access
   */
  hasAccess(subscriptionTierId) {
    throw new Error('Method not implemented');
  }

  /**
   * Get provider settings schema
   * @returns {Object} JSON schema for provider settings
   */
  getSettingsSchema() {
    throw new Error('Method not implemented');
  }
}

module.exports = BaseVideoProviderService;
