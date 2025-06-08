import axios from 'axios';
// Using browser-compatible approach for JWT instead of Node.js jsonwebtoken

/**
 * VideoAccessManager
 * 
 * Handles secure access to private and unlisted videos across different providers.
 * Implements token-based authentication and verification for restricted content.
 */
class VideoAccessManager {
  constructor() {
    this.apiBaseUrl = process.env.REACT_APP_API_URL || '/api';
    this.tokenCache = new Map();
  }

  /**
   * Get access token for a private/unlisted YouTube video
   * 
   * @param {string} videoId - YouTube video ID
   * @param {string} userId - Current user ID
   * @param {string} courseId - Course ID the video belongs to
   * @returns {Promise<string>} Access token for the video
   */
  async getYouTubeAccessToken(videoId, userId, courseId) {
    const cacheKey = `youtube_${videoId}_${userId}`;
    
    // Check if we have a valid cached token
    if (this.tokenCache.has(cacheKey)) {
      const cachedData = this.tokenCache.get(cacheKey);
      if (Date.now() < cachedData.expiresAt) {
        return cachedData.token;
      }
      // Token expired, remove from cache
      this.tokenCache.delete(cacheKey);
    }
    
    try {
      // Request new token from API
      const response = await axios.post(`${this.apiBaseUrl}/videos/access-token`, {
        videoId,
        provider: 'youtube',
        userId,
        courseId
      });
      
      const { token, expiresIn } = response.data;
      
      // Cache the token
      this.tokenCache.set(cacheKey, {
        token,
        expiresAt: Date.now() + (expiresIn * 1000) // Convert seconds to milliseconds
      });
      
      return token;
    } catch (error) {
      console.error('Failed to get YouTube access token:', error);
      throw new Error('Could not authenticate for private video access');
    }
  }
  
  /**
   * Verify if a user has access to a specific video
   * 
   * @param {Object} videoData - Video data object
   * @param {string} userId - Current user ID
   * @param {string} courseId - Course ID the video belongs to
   * @returns {Promise<boolean>} Whether user has access
   */
  async verifyAccess(videoData, userId, courseId) {
    if (!videoData.accessControl || !videoData.accessControl.restrictedTo) {
      // Video is not restricted
      return true;
    }
    
    try {
      const response = await axios.post(`${this.apiBaseUrl}/videos/verify-access`, {
        videoId: videoData.videoId,
        provider: videoData.provider,
        userId,
        courseId
      });
      
      return response.data.hasAccess;
    } catch (error) {
      console.error('Failed to verify video access:', error);
      return false;
    }
  }
  
  /**
   * Generate a secure embed URL for private/unlisted YouTube videos
   * 
   * @param {string} videoId - YouTube video ID
   * @param {string} userId - Current user ID
   * @param {string} courseId - Course ID the video belongs to
   * @returns {Promise<string>} Secure embed URL
   */
  async getSecureYouTubeEmbedUrl(videoId, userId, courseId) {
    try {
      const accessToken = await this.getYouTubeAccessToken(videoId, userId, courseId);
      
      // Create a secure embed URL with the access token
      // This URL will be validated by our backend proxy
      return `${this.apiBaseUrl}/videos/secure-embed/youtube/${videoId}?token=${accessToken}`;
    } catch (error) {
      console.error('Failed to generate secure YouTube embed URL:', error);
      throw new Error('Could not create secure video access');
    }
  }
  
  /**
   * Decode and validate a video access token
   * 
   * @param {string} token - JWT token to validate
   * @returns {Object|null} Decoded token payload or null if invalid
   */
  validateAccessToken(token) {
    try {
      // In a real implementation, we would verify the token signature
      // using a secret key shared with the backend
      // Browser-compatible JWT decoding (base64url decode)
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(window.atob(base64));
      
      // Check if token is expired
      if (decoded.exp && decoded.exp < Date.now() / 1000) {
        return null;
      }
      
      return decoded;
    } catch (error) {
      console.error('Invalid access token:', error);
      return null;
    }
  }
}

// Export as singleton
export default new VideoAccessManager();
