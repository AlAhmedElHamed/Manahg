const axios = require('axios');
const BaseVideoProviderService = require('./base-provider.service');

/**
 * Wistia Video Provider Service
 * 
 * Handles integration with Wistia API for video embedding, analytics,
 * and other Wistia-specific features. Available for Enterprise Plan users.
 */
class WistiaProviderService extends BaseVideoProviderService {
  constructor(
    apiKey = process.env.WISTIA_API_KEY,
    accessToken = process.env.WISTIA_ACCESS_TOKEN
  ) {
    super();
    this.apiKey = apiKey;
    this.accessToken = accessToken;
    this.apiBaseUrl = 'https://api.wistia.com/v1';
    this.dataApiUrl = 'https://api.wistia.com/v1/medias';
    this.statsApiUrl = 'https://api.wistia.com/v1/stats';
    this.requiredSubscriptionTiers = ['enterprise'];
  }

  /**
   * Get provider name
   * @returns {string} The name of the provider
   */
  getName() {
    return 'wistia';
  }

  /**
   * Check if a URL belongs to this provider
   * @param {string} url - The URL to check
   * @returns {boolean} True if the URL belongs to this provider
   */
  canHandle(url) {
    return url.includes('wistia.com') || url.includes('wistia.net');
  }

  /**
   * Extract video ID from URL
   * @param {string} url - The video URL
   * @returns {string} The video ID
   */
  extractVideoId(url) {
    // Handle different Wistia URL formats
    let videoId = '';
    
    // Format: https://company.wistia.com/medias/abcdef12345
    const mediaRegex = /wistia\.com\/medias\/([a-zA-Z0-9]+)/;
    const mediaMatch = url.match(mediaRegex);
    
    if (mediaMatch && mediaMatch[1]) {
      videoId = mediaMatch[1];
    } else {
      // Format: https://fast.wistia.net/embed/iframe/abcdef12345
      const embedRegex = /wistia\.net\/embed\/(?:iframe|medias)\/([a-zA-Z0-9]+)/;
      const embedMatch = url.match(embedRegex);
      
      if (embedMatch && embedMatch[1]) {
        videoId = embedMatch[1];
      }
    }
    
    return videoId;
  }

  /**
   * Get video details from Wistia API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Video details (title, duration, thumbnail, etc.)
   */
  async getVideoDetails(videoId) {
    try {
      if (!this.apiKey) {
        throw new Error('Wistia API key is required');
      }
      
      const response = await axios.get(`${this.dataApiUrl}/${videoId}.json`, {
        params: {
          api_password: this.apiKey
        }
      });
      
      const videoData = response.data;
      
      // Get the best thumbnail
      let thumbnailUrl = '';
      if (videoData.thumbnail && videoData.thumbnail.url) {
        thumbnailUrl = videoData.thumbnail.url;
      }
      
      return {
        title: videoData.name,
        description: videoData.description,
        publishedAt: videoData.created,
        thumbnailUrl: thumbnailUrl,
        duration: videoData.duration, // in seconds
        width: videoData.width,
        height: videoData.height,
        heatmap: videoData.heatmap, // Wistia-specific engagement data
        status: videoData.status,
        createdBy: videoData.created_by
      };
    } catch (error) {
      console.error('Error fetching Wistia video details:', error);
      
      // Return basic details if API call fails
      return {
        title: 'Wistia Video',
        thumbnailUrl: '',
        duration: 0
      };
    }
  }

  /**
   * Generate embed code for the Wistia video
   * @param {string} videoId - The video ID
   * @param {Object} options - Wistia-specific options
   * @returns {string} HTML embed code
   */
  generateEmbedCode(videoId, options = {}) {
    const {
      width = '100%',
      height = '100%',
      autoplay = false,
      playerColor = '00adef',
      volumeControl = true,
      fullscreenButton = true,
      playButton = true,
      playbar = true,
      smallPlayButton = true,
      controlsVisibleOnLoad = true,
      email = false,
      endVideoBehavior = 'default',
      videoFoam = true
    } = options;
    
    let params = '?';
    params += autoplay ? 'autoPlay=true&' : '';
    params += playerColor ? `playerColor=${playerColor.replace('#', '')}&` : '';
    params += !volumeControl ? 'volumeControl=false&' : '';
    params += !fullscreenButton ? 'fullscreenButton=false&' : '';
    params += !playButton ? 'playButton=false&' : '';
    params += !playbar ? 'playbar=false&' : '';
    params += !smallPlayButton ? 'smallPlayButton=false&' : '';
    params += !controlsVisibleOnLoad ? 'controlsVisibleOnLoad=false&' : '';
    params += email ? 'email=true&' : '';
    params += endVideoBehavior !== 'default' ? `endVideoBehavior=${endVideoBehavior}&` : '';
    params += !videoFoam ? 'videoFoam=false&' : '';
    
    // Remove trailing ampersand
    params = params.endsWith('&') ? params.slice(0, -1) : params;
    
    // If params is just the question mark, remove it
    params = params === '?' ? '' : params;
    
    return `<iframe 
      src="https://fast.wistia.net/embed/iframe/${videoId}${params}" 
      width="${width}" 
      height="${height}" 
      frameborder="0" 
      allow="autoplay; fullscreen; picture-in-picture" 
      allowfullscreen>
    </iframe>
    <script src="https://fast.wistia.net/assets/external/E-v1.js" async></script>`;
  }

  /**
   * Get analytics data from Wistia API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Analytics data
   */
  async getAnalytics(videoId) {
    try {
      if (!this.apiKey) {
        throw new Error('Wistia API key is required');
      }
      
      // Get basic video stats
      const mediaResponse = await axios.get(`${this.dataApiUrl}/${videoId}/stats.json`, {
        params: {
          api_password: this.apiKey
        }
      });
      
      // Get visitor data
      const visitorsResponse = await axios.get(`${this.statsApiUrl}/medias/${videoId}/visitors.json`, {
        params: {
          api_password: this.apiKey,
          per_page: 100
        }
      });
      
      // Get heatmap data
      const heatmapResponse = await axios.get(`${this.statsApiUrl}/medias/${videoId}/heatmaps.json`, {
        params: {
          api_password: this.apiKey
        }
      });
      
      const mediaStats = mediaResponse.data;
      const visitors = visitorsResponse.data;
      const heatmaps = heatmapResponse.data;
      
      // Process heatmap data to get engagement by second
      const engagementBySecond = {};
      if (heatmaps && heatmaps.length > 0) {
        const primaryHeatmap = heatmaps[0];
        if (primaryHeatmap && primaryHeatmap.data) {
          primaryHeatmap.data.forEach((point, index) => {
            engagementBySecond[index] = point;
          });
        }
      }
      
      return {
        plays: mediaStats.plays || 0,
        visitors: mediaStats.visitors || 0,
        averagePercentWatched: mediaStats.average_percent_watched || 0,
        totalTimeWatched: mediaStats.total_time_watched || 0,
        visitorData: visitors,
        engagementBySecond: engagementBySecond
      };
    } catch (error) {
      console.error('Error fetching Wistia analytics:', error);
      return {
        plays: 0,
        visitors: 0,
        averagePercentWatched: 0
      };
    }
  }

  /**
   * Check if the current subscription tier has access to Wistia provider
   * Wistia is available only for enterprise subscription tier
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
        playerColor: {
          type: 'string',
          title: 'Player Color',
          description: 'Set the color of the player controls (hex code without #)'
        },
        volumeControl: {
          type: 'boolean',
          title: 'Volume Control',
          description: 'Show volume control in the player'
        },
        fullscreenButton: {
          type: 'boolean',
          title: 'Fullscreen Button',
          description: 'Show fullscreen button in the player'
        },
        playButton: {
          type: 'boolean',
          title: 'Play Button',
          description: 'Show play button in the player'
        },
        playbar: {
          type: 'boolean',
          title: 'Playbar',
          description: 'Show playbar in the player'
        },
        smallPlayButton: {
          type: 'boolean',
          title: 'Small Play Button',
          description: 'Show small play button in the player'
        },
        controlsVisibleOnLoad: {
          type: 'boolean',
          title: 'Controls Visible on Load',
          description: 'Show controls when the video loads'
        },
        email: {
          type: 'boolean',
          title: 'Email Collection',
          description: 'Enable email collection before video playback'
        },
        endVideoBehavior: {
          type: 'string',
          title: 'End Video Behavior',
          description: 'What to do when the video ends',
          enum: ['default', 'reset', 'loop']
        },
        videoFoam: {
          type: 'boolean',
          title: 'Video Foam',
          description: 'Make the video responsive'
        }
      }
    };
  }

  /**
   * Create a lead generation form for the video
   * @param {string} videoId - The video ID
   * @param {Object} formOptions - Form options
   * @returns {Promise<Object>} Response data
   */
  async createLeadForm(videoId, formOptions) {
    try {
      if (!this.accessToken) {
        throw new Error('Wistia access token is required');
      }
      
      const response = await axios.post(`${this.apiBaseUrl}/medias/${videoId}/customizations`, {
        type: 'turnstile',
        options: formOptions
      }, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error creating Wistia lead form:', error);
      throw error;
    }
  }

  /**
   * Get A/B testing data for the video
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} A/B testing data
   */
  async getABTestingData(videoId) {
    try {
      if (!this.apiKey) {
        throw new Error('Wistia API key is required');
      }
      
      const response = await axios.get(`${this.apiBaseUrl}/medias/${videoId}/ab_tests.json`, {
        params: {
          api_password: this.apiKey
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching Wistia A/B testing data:', error);
      return [];
    }
  }
}

module.exports = WistiaProviderService;
