const axios = require('axios');
const BaseVideoProviderService = require('./base-provider.service');

/**
 * Vimeo Video Provider Service
 * 
 * Handles integration with Vimeo API for video embedding, analytics,
 * and other Vimeo-specific features. Available for Professional Plan users.
 */
class VimeoProviderService extends BaseVideoProviderService {
  constructor(
    accessToken = process.env.VIMEO_ACCESS_TOKEN,
    clientId = process.env.VIMEO_CLIENT_ID,
    clientSecret = process.env.VIMEO_CLIENT_SECRET
  ) {
    super();
    this.accessToken = accessToken;
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.apiBaseUrl = 'https://api.vimeo.com';
    this.requiredSubscriptionTiers = ['professional', 'enterprise'];
  }

  /**
   * Get provider name
   * @returns {string} The name of the provider
   */
  getName() {
    return 'vimeo';
  }

  /**
   * Check if a URL belongs to this provider
   * @param {string} url - The URL to check
   * @returns {boolean} True if the URL belongs to this provider
   */
  canHandle(url) {
    return url.includes('vimeo.com');
  }

  /**
   * Extract video ID from URL
   * @param {string} url - The video URL
   * @returns {string} The video ID
   */
  extractVideoId(url) {
    const vimeoRegex = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|)(\d+)(?:|\/\?)/;
    const match = url.match(vimeoRegex);
    if (match && match[1]) {
      return match[1];
    }
    return '';
  }

  /**
   * Get video details from Vimeo API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Video details (title, duration, thumbnail, etc.)
   */
  async getVideoDetails(videoId) {
    try {
      if (!this.accessToken) {
        throw new Error('Vimeo access token is required');
      }
      
      const response = await axios.get(`${this.apiBaseUrl}/videos/${videoId}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.vimeo.*+json;version=3.4'
        }
      });
      
      const videoData = response.data;
      
      // Get the best thumbnail
      let thumbnailUrl = '';
      if (videoData.pictures && videoData.pictures.sizes && videoData.pictures.sizes.length > 0) {
        // Sort by width and get the largest
        const sortedSizes = [...videoData.pictures.sizes].sort((a, b) => b.width - a.width);
        thumbnailUrl = sortedSizes[0].link;
      }
      
      return {
        title: videoData.name,
        description: videoData.description,
        publishedAt: videoData.created_time,
        thumbnailUrl: thumbnailUrl,
        duration: videoData.duration, // in seconds
        viewCount: videoData.stats.plays || 0,
        likeCount: videoData.metadata.connections.likes.total || 0,
        commentCount: videoData.metadata.connections.comments.total || 0,
        width: videoData.width,
        height: videoData.height,
        privacy: videoData.privacy.view
      };
    } catch (error) {
      console.error('Error fetching Vimeo video details:', error);
      
      // Return basic details if API call fails
      return {
        title: 'Vimeo Video',
        thumbnailUrl: '',
        duration: 0
      };
    }
  }

  /**
   * Generate embed code for the Vimeo video
   * @param {string} videoId - The video ID
   * @param {Object} options - Vimeo-specific options
   * @returns {string} HTML embed code
   */
  generateEmbedCode(videoId, options = {}) {
    const {
      width = '100%',
      height = '100%',
      autoplay = false,
      loop = false,
      muted = false,
      title = true,
      byline = true,
      portrait = true,
      speed = true,
      color = '00adef',
      background = false,
      transparent = true
    } = options;
    
    let params = '?dnt=1'; // Do Not Track by default
    params += autoplay ? '&autoplay=1' : '';
    params += loop ? '&loop=1' : '';
    params += muted ? '&muted=1' : '';
    params += !title ? '&title=0' : '';
    params += !byline ? '&byline=0' : '';
    params += !portrait ? '&portrait=0' : '';
    params += !speed ? '&speed=0' : '';
    params += color ? `&color=${color.replace('#', '')}` : '';
    params += background ? '&background=1' : '';
    params += !transparent ? '&transparent=0' : '';
    
    return `<iframe 
      src="https://player.vimeo.com/video/${videoId}${params}" 
      width="${width}" 
      height="${height}" 
      frameborder="0" 
      allow="autoplay; fullscreen; picture-in-picture" 
      allowfullscreen>
    </iframe>`;
  }

  /**
   * Get analytics data from Vimeo API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Analytics data
   */
  async getAnalytics(videoId) {
    try {
      if (!this.accessToken) {
        throw new Error('Vimeo access token is required');
      }
      
      // Get basic video stats
      const videoResponse = await axios.get(`${this.apiBaseUrl}/videos/${videoId}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.vimeo.*+json;version=3.4'
        }
      });
      
      // Get detailed analytics
      const analyticsResponse = await axios.get(`${this.apiBaseUrl}/videos/${videoId}/stats`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.vimeo.*+json;version=3.4'
        }
      });
      
      const videoData = videoResponse.data;
      const analyticsData = analyticsResponse.data;
      
      return {
        views: videoData.stats.plays || 0,
        likes: videoData.metadata.connections.likes.total || 0,
        comments: videoData.metadata.connections.comments.total || 0,
        finishes: analyticsData.finishes || 0,
        uniqueViewers: analyticsData.unique_viewers || 0,
        averagePercentWatched: analyticsData.average_percent_watched || 0,
        totalTime: analyticsData.total_time || 0,
        plays: analyticsData.plays || 0,
        loadTime: analyticsData.load_time || 0
      };
    } catch (error) {
      console.error('Error fetching Vimeo analytics:', error);
      return {
        views: 0,
        likes: 0,
        comments: 0
      };
    }
  }

  /**
   * Check if the current subscription tier has access to Vimeo provider
   * Vimeo is available for professional and enterprise subscription tiers
   * @param {string} subscriptionTierId - The subscription tier ID
   * @returns {boolean} True if the subscription tier has access
   */
  hasAccess(subscriptionTierId) {
    // In a real implementation, this would check the subscription tier in the database
    // For now, we'll use a simple array of allowed tiers
    return this.requiredSubscriptionTiers.includes(subscriptionTierId);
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
        title: {
          type: 'boolean',
          title: 'Show Title',
          description: 'Show the video title in the player'
        },
        byline: {
          type: 'boolean',
          title: 'Show Byline',
          description: 'Show the video byline in the player'
        },
        portrait: {
          type: 'boolean',
          title: 'Show Portrait',
          description: 'Show the user portrait in the player'
        },
        speed: {
          type: 'boolean',
          title: 'Show Speed Controls',
          description: 'Show playback speed controls in the player'
        },
        color: {
          type: 'string',
          title: 'Player Color',
          description: 'Set the color of the player controls (hex code without #)'
        },
        background: {
          type: 'boolean',
          title: 'Background Mode',
          description: 'Play the video in the background'
        },
        transparent: {
          type: 'boolean',
          title: 'Transparent Background',
          description: 'Make the player background transparent'
        }
      }
    };
  }

  /**
   * Set domain restrictions for the video
   * @param {string} videoId - The video ID
   * @param {Array<string>} domains - Array of allowed domains
   * @returns {Promise<Object>} Response data
   */
  async setDomainRestrictions(videoId, domains) {
    try {
      if (!this.accessToken) {
        throw new Error('Vimeo access token is required');
      }
      
      const response = await axios.put(`${this.apiBaseUrl}/videos/${videoId}/privacy/domains`, {
        domains: domains
      }, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.vimeo.*+json;version=3.4'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error setting Vimeo domain restrictions:', error);
      throw error;
    }
  }

  /**
   * Add review notes to a video
   * @param {string} videoId - The video ID
   * @param {string} note - The review note
   * @param {number} timecode - The timecode in seconds
   * @returns {Promise<Object>} Response data
   */
  async addReviewNote(videoId, note, timecode) {
    try {
      if (!this.accessToken) {
        throw new Error('Vimeo access token is required');
      }
      
      const response = await axios.post(`${this.apiBaseUrl}/videos/${videoId}/comments`, {
        text: note,
        timecode: timecode
      }, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.vimeo.*+json;version=3.4'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error adding Vimeo review note:', error);
      throw error;
    }
  }
}

module.exports = VimeoProviderService;
