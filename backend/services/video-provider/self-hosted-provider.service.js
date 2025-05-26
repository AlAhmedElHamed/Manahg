const BaseVideoProviderService = require('./base-provider.service');
const path = require('path');
const url = require('url');

/**
 * Self-Hosted Video Provider Service
 * 
 * Handles integration with self-hosted videos, including CDN support,
 * adaptive streaming, and secure delivery with token authentication.
 */
class SelfHostedProviderService extends BaseVideoProviderService {
  constructor(
    cdnBaseUrl = process.env.VIDEO_CDN_URL,
    tokenSecret = process.env.VIDEO_TOKEN_SECRET
  ) {
    super();
    this.cdnBaseUrl = cdnBaseUrl;
    this.tokenSecret = tokenSecret;
    this.allowedExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.m4v'];
  }

  /**
   * Get provider name
   * @returns {string} The name of the provider
   */
  getName() {
    return 'self-hosted';
  }

  /**
   * Check if a URL belongs to this provider
   * @param {string} url - The URL to check
   * @returns {boolean} True if the URL belongs to this provider
   */
  canHandle(videoUrl) {
    // If it's not a YouTube, Vimeo, or Wistia URL, assume it's self-hosted
    if (
      videoUrl.includes('youtube.com') || 
      videoUrl.includes('youtu.be') || 
      videoUrl.includes('vimeo.com') || 
      videoUrl.includes('wistia.com') ||
      videoUrl.includes('wistia.net')
    ) {
      return false;
    }
    
    // Check if it has a valid video extension
    const extension = path.extname(url.parse(videoUrl).pathname).toLowerCase();
    return this.allowedExtensions.includes(extension);
  }

  /**
   * Extract video ID from URL
   * @param {string} url - The video URL
   * @returns {string} The video ID (filename in this case)
   */
  extractVideoId(videoUrl) {
    // For self-hosted videos, we'll use the filename as the ID
    const parsedUrl = url.parse(videoUrl);
    const filename = path.basename(parsedUrl.pathname);
    return filename;
  }

  /**
   * Get video details from the file
   * @param {string} videoId - The video ID (filename)
   * @returns {Promise<Object>} Video details
   */
  async getVideoDetails(videoId) {
    try {
      // In a real implementation, this would fetch metadata from the server
      // For now, we'll return basic information based on the filename
      
      // Extract title from filename
      const title = videoId.split('.')[0].replace(/[-_]/g, ' ');
      
      return {
        title: title.charAt(0).toUpperCase() + title.slice(1), // Capitalize first letter
        description: '',
        thumbnailUrl: '', // Would be generated from the video
        duration: 0 // Would be extracted from the video metadata
      };
    } catch (error) {
      console.error('Error getting self-hosted video details:', error);
      
      return {
        title: 'Video',
        description: '',
        thumbnailUrl: '',
        duration: 0
      };
    }
  }

  /**
   * Generate embed code for the self-hosted video
   * @param {string} videoId - The video ID (not used for self-hosted)
   * @param {Object} options - Self-hosted video options
   * @returns {string} HTML embed code
   */
  generateEmbedCode(videoId, options = {}) {
    const {
      width = '100%',
      height = '100%',
      videoUrl,
      autoplay = false,
      controls = true,
      loop = false,
      muted = false,
      preload = 'metadata',
      poster = '',
      playsinline = true,
      crossorigin = 'anonymous',
      quality = 'auto'
    } = options;
    
    if (!videoUrl) {
      return '<p>Error: Video URL is required for self-hosted videos</p>';
    }
    
    // Generate secure URL with token if needed
    const secureUrl = this.generateSecureUrl(videoUrl);
    
    // Build the video element attributes
    let attributes = '';
    attributes += controls ? ' controls' : '';
    attributes += autoplay ? ' autoplay' : '';
    attributes += loop ? ' loop' : '';
    attributes += muted ? ' muted' : '';
    attributes += preload ? ` preload="${preload}"` : '';
    attributes += poster ? ` poster="${poster}"` : '';
    attributes += playsinline ? ' playsinline' : '';
    attributes += crossorigin ? ` crossorigin="${crossorigin}"` : '';
    
    // Add HLS/DASH support if available
    if (this.cdnBaseUrl && quality === 'auto') {
      // Extract the filename without extension
      const filename = path.basename(videoUrl, path.extname(videoUrl));
      
      // Construct HLS/DASH URLs
      const hlsUrl = `${this.cdnBaseUrl}/hls/${filename}/master.m3u8`;
      const dashUrl = `${this.cdnBaseUrl}/dash/${filename}/manifest.mpd`;
      
      return `
        <video width="${width}" height="${height}"${attributes}>
          <source src="${hlsUrl}" type="application/vnd.apple.mpegurl">
          <source src="${dashUrl}" type="application/dash+xml">
          <source src="${secureUrl}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      `;
    }
    
    // Simple video tag for direct file
    return `
      <video width="${width}" height="${height}"${attributes}>
        <source src="${secureUrl}" type="video/mp4">
        Your browser does not support the video tag.
      </video>
    `;
  }

  /**
   * Generate a secure URL with token authentication
   * @param {string} videoUrl - The original video URL
   * @returns {string} Secure URL with token
   */
  generateSecureUrl(videoUrl) {
    // If no token secret is set, return the original URL
    if (!this.tokenSecret) {
      return videoUrl;
    }
    
    try {
      // In a real implementation, this would generate a signed URL with expiration
      // For example, using JSON Web Tokens (JWT)
      
      // Generate a token that expires in 24 hours
      const expiresAt = Math.floor(Date.now() / 1000) + 86400; // 24 hours
      const parsedUrl = url.parse(videoUrl, true);
      
      // Add token parameters to the URL
      parsedUrl.search = null; // Remove existing search to rebuild it
      parsedUrl.query = {
        ...parsedUrl.query,
        expires: expiresAt,
        token: 'SAMPLE_TOKEN' // In real implementation, this would be a signed JWT
      };
      
      return url.format(parsedUrl);
    } catch (error) {
      console.error('Error generating secure URL:', error);
      return videoUrl;
    }
  }

  /**
   * Get analytics data for the self-hosted video
   * @param {string} videoId - The video ID (not used for self-hosted)
   * @returns {Promise<Object>} Analytics data
   */
  async getAnalytics(videoId) {
    try {
      // In a real implementation, this would fetch analytics from the server
      // For now, we'll return empty analytics
      
      return {
        views: 0,
        uniqueViews: 0,
        completions: 0,
        averageWatchTime: 0,
        bandwidth: 0
      };
    } catch (error) {
      console.error('Error fetching self-hosted video analytics:', error);
      return {
        views: 0,
        uniqueViews: 0,
        completions: 0
      };
    }
  }

  /**
   * Check if the current subscription tier has access to self-hosted provider
   * Self-hosted is available for all subscription tiers with different storage limits
   * @param {string} subscriptionTierId - The subscription tier ID
   * @returns {boolean} True if the subscription tier has access
   */
  hasAccess(subscriptionTierId) {
    // Self-hosted videos are available for all subscription tiers
    // In a real implementation, this would check storage limits
    return true;
  }

  /**
   * Get provider settings schema
   * @returns {Object} JSON schema for provider settings
   */
  getSettingsSchema() {
    return {
      type: 'object',
      properties: {
        autoplay: {
          type: 'boolean',
          title: 'Autoplay',
          description: 'Automatically start playing the video'
        },
        controls: {
          type: 'boolean',
          title: 'Show Controls',
          description: 'Display video player controls'
        },
        loop: {
          type: 'boolean',
          title: 'Loop',
          description: 'Play the video repeatedly'
        },
        muted: {
          type: 'boolean',
          title: 'Mute',
          description: 'Mute the video by default'
        },
        preload: {
          type: 'string',
          title: 'Preload',
          description: 'How the video should be loaded',
          enum: ['auto', 'metadata', 'none']
        },
        poster: {
          type: 'string',
          title: 'Poster Image',
          description: 'URL to an image to show before the video plays'
        },
        playsinline: {
          type: 'boolean',
          title: 'Plays Inline',
          description: 'Play the video inline on mobile devices'
        },
        crossorigin: {
          type: 'string',
          title: 'Cross Origin',
          description: 'CORS setting for the video',
          enum: ['anonymous', 'use-credentials']
        },
        quality: {
          type: 'string',
          title: 'Quality',
          description: 'Video quality setting',
          enum: ['auto', '240p', '360p', '480p', '720p', '1080p', '4k']
        }
      }
    };
  }

  /**
   * Get storage usage for the account
   * @returns {Promise<Object>} Storage usage data
   */
  async getStorageUsage() {
    try {
      // In a real implementation, this would fetch storage usage from the server
      // For now, we'll return mock data
      
      return {
        totalStorage: 1000 * 1024 * 1024 * 1024, // 1TB in bytes
        usedStorage: 250 * 1024 * 1024 * 1024,  // 250GB in bytes
        percentUsed: 25,
        videoCount: 150
      };
    } catch (error) {
      console.error('Error fetching storage usage:', error);
      return {
        totalStorage: 0,
        usedStorage: 0,
        percentUsed: 0,
        videoCount: 0
      };
    }
  }
}

module.exports = SelfHostedProviderService;
