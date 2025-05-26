const axios = require('axios');
const BaseVideoProviderService = require('./base-provider.service');

/**
 * YouTube Video Provider Service
 * 
 * Handles integration with YouTube API for video embedding, analytics,
 * and other YouTube-specific features.
 */
class YouTubeProviderService extends BaseVideoProviderService {
  constructor(apiKey = process.env.YOUTUBE_API_KEY) {
    super();
    this.apiKey = apiKey;
    this.apiBaseUrl = 'https://www.googleapis.com/youtube/v3';
  }

  /**
   * Get provider name
   * @returns {string} The name of the provider
   */
  getName() {
    return 'youtube';
  }

  /**
   * Check if a URL belongs to this provider
   * @param {string} url - The URL to check
   * @returns {boolean} True if the URL belongs to this provider
   */
  canHandle(url) {
    return url.includes('youtube.com') || url.includes('youtu.be');
  }

  /**
   * Extract video ID from URL
   * @param {string} url - The video URL
   * @returns {string} The video ID
   */
  extractVideoId(url) {
    let videoId = '';
    
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1];
      const ampersandPosition = videoId.indexOf('&');
      if (ampersandPosition !== -1) {
        videoId = videoId.substring(0, ampersandPosition);
      }
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1];
      const questionMarkPosition = videoId.indexOf('?');
      if (questionMarkPosition !== -1) {
        videoId = videoId.substring(0, questionMarkPosition);
      }
    }
    
    return videoId;
  }

  /**
   * Get video details from YouTube API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Video details (title, duration, thumbnail, etc.)
   */
  async getVideoDetails(videoId) {
    try {
      if (!this.apiKey) {
        throw new Error('YouTube API key is required');
      }
      
      const response = await axios.get(`${this.apiBaseUrl}/videos`, {
        params: {
          id: videoId,
          part: 'snippet,contentDetails,statistics',
          key: this.apiKey
        }
      });
      
      if (!response.data.items || response.data.items.length === 0) {
        throw new Error('Video not found');
      }
      
      const videoData = response.data.items[0];
      const snippet = videoData.snippet;
      const contentDetails = videoData.contentDetails;
      const statistics = videoData.statistics;
      
      // Parse duration from ISO 8601 format
      let duration = 0;
      if (contentDetails.duration) {
        const match = contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (match) {
          const hours = parseInt(match[1] || 0);
          const minutes = parseInt(match[2] || 0);
          const seconds = parseInt(match[3] || 0);
          duration = hours * 3600 + minutes * 60 + seconds;
        }
      }
      
      return {
        title: snippet.title,
        description: snippet.description,
        publishedAt: snippet.publishedAt,
        thumbnailUrl: snippet.thumbnails.high.url,
        channelTitle: snippet.channelTitle,
        duration: duration,
        viewCount: statistics.viewCount,
        likeCount: statistics.likeCount,
        commentCount: statistics.commentCount
      };
    } catch (error) {
      console.error('Error fetching YouTube video details:', error);
      
      // Return basic details if API call fails
      return {
        title: 'YouTube Video',
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        duration: 0
      };
    }
  }

  /**
   * Generate embed code for the YouTube video
   * @param {string} videoId - The video ID
   * @param {Object} options - YouTube-specific options
   * @returns {string} HTML embed code
   */
  generateEmbedCode(videoId, options = {}) {
    const {
      width = '100%',
      height = '100%',
      autoplay = false,
      controls = true,
      showRelated = false,
      startTime = 0,
      endTime = 0,
      loop = false,
      mute = false,
      playlist = '',
      modestBranding = true
    } = options;
    
    let params = '?rel=' + (showRelated ? '1' : '0');
    params += '&modestbranding=' + (modestBranding ? '1' : '0');
    params += controls ? '' : '&controls=0';
    params += autoplay ? '&autoplay=1' : '';
    params += mute ? '&mute=1' : '';
    params += loop ? '&loop=1' : '';
    params += startTime ? `&start=${startTime}` : '';
    params += endTime ? `&end=${endTime}` : '';
    params += playlist ? `&playlist=${playlist}` : (loop ? `&playlist=${videoId}` : '');
    
    return `<iframe 
      width="${width}" 
      height="${height}" 
      src="https://www.youtube.com/embed/${videoId}${params}" 
      frameborder="0" 
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
      allowfullscreen>
    </iframe>`;
  }

  /**
   * Get analytics data from YouTube API
   * @param {string} videoId - The video ID
   * @returns {Promise<Object>} Analytics data
   */
  async getAnalytics(videoId) {
    try {
      if (!this.apiKey) {
        throw new Error('YouTube API key is required');
      }
      
      const response = await axios.get(`${this.apiBaseUrl}/videos`, {
        params: {
          id: videoId,
          part: 'statistics',
          key: this.apiKey
        }
      });
      
      if (!response.data.items || response.data.items.length === 0) {
        throw new Error('Video not found');
      }
      
      const statistics = response.data.items[0].statistics;
      
      return {
        views: parseInt(statistics.viewCount || 0),
        likes: parseInt(statistics.likeCount || 0),
        comments: parseInt(statistics.commentCount || 0)
      };
    } catch (error) {
      console.error('Error fetching YouTube analytics:', error);
      return {
        views: 0,
        likes: 0,
        comments: 0
      };
    }
  }

  /**
   * Check if the current subscription tier has access to YouTube provider
   * YouTube is available for all subscription tiers
   * @param {string} subscriptionTierId - The subscription tier ID
   * @returns {boolean} True if the subscription tier has access
   */
  hasAccess(subscriptionTierId) {
    // YouTube is available for all subscription tiers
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
        showRelated: {
          type: 'boolean',
          title: 'Show Related Videos',
          description: 'Show related videos when the video finishes'
        },
        startTime: {
          type: 'number',
          title: 'Start Time (seconds)',
          description: 'Start the video at a specific time'
        },
        endTime: {
          type: 'number',
          title: 'End Time (seconds)',
          description: 'End the video at a specific time'
        },
        loop: {
          type: 'boolean',
          title: 'Loop',
          description: 'Play the video repeatedly'
        },
        mute: {
          type: 'boolean',
          title: 'Mute',
          description: 'Mute the video by default'
        },
        playlist: {
          type: 'string',
          title: 'Playlist ID',
          description: 'YouTube playlist ID to play after the video'
        },
        modestBranding: {
          type: 'boolean',
          title: 'Modest Branding',
          description: 'Hide YouTube logo in the control bar'
        }
      }
    };
  }
}

module.exports = YouTubeProviderService;
