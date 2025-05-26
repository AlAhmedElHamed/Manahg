const YouTubeProviderService = require('./youtube-provider.service');
const VimeoProviderService = require('./vimeo-provider.service');
const WistiaProviderService = require('./wistia-provider.service');
const SelfHostedProviderService = require('./self-hosted-provider.service');

/**
 * Video Provider Factory Service
 * 
 * This service manages all video provider implementations and provides
 * methods to get the appropriate provider based on URL or subscription tier.
 */
class VideoProviderFactoryService {
  constructor() {
    this.providers = {};
    this.registerDefaultProviders();
  }

  /**
   * Register default video providers
   */
  registerDefaultProviders() {
    // Register all providers
    this.registerProvider(new YouTubeProviderService());
    this.registerProvider(new VimeoProviderService());
    this.registerProvider(new WistiaProviderService());
    this.registerProvider(new SelfHostedProviderService());
  }

  /**
   * Register a video provider
   * @param {BaseVideoProviderService} provider - The provider to register
   */
  registerProvider(provider) {
    const providerName = provider.getName();
    this.providers[providerName] = provider;
  }

  /**
   * Get all registered providers
   * @returns {Object} Map of provider names to provider instances
   */
  getAllProviders() {
    return this.providers;
  }

  /**
   * Get provider by name
   * @param {string} providerName - The name of the provider
   * @returns {BaseVideoProviderService} The provider instance
   */
  getProviderByName(providerName) {
    const provider = this.providers[providerName];
    if (!provider) {
      throw new Error(`Provider not found: ${providerName}`);
    }
    return provider;
  }

  /**
   * Get provider for URL
   * @param {string} url - The video URL
   * @returns {BaseVideoProviderService} The provider instance
   */
  getProviderForUrl(url) {
    for (const provider of Object.values(this.providers)) {
      if (provider.canHandle(url)) {
        return provider;
      }
    }
    
    // Default to YouTube if no provider can handle the URL
    // In a production environment, you might want to throw an error instead
    console.warn(`No provider found for URL: ${url}, defaulting to YouTube`);
    return this.getProviderByName('youtube');
  }

  /**
   * Get available providers for subscription tier
   * @param {string} subscriptionTierId - The subscription tier ID
   * @returns {Array<BaseVideoProviderService>} Array of available providers
   */
  getProvidersForSubscriptionTier(subscriptionTierId) {
    return Object.values(this.providers).filter(provider => 
      provider.hasAccess(subscriptionTierId)
    );
  }

  /**
   * Process video URL to extract provider-specific details
   * @param {string} url - The video URL
   * @returns {Object} Video details including provider, videoId, etc.
   */
  async processVideoUrl(url) {
    const provider = this.getProviderForUrl(url);
    const videoId = provider.extractVideoId(url);
    
    try {
      const videoDetails = await provider.getVideoDetails(videoId);
      
      return {
        provider: provider.getName(),
        videoId,
        videoUrl: url,
        embedCode: provider.generateEmbedCode(videoId),
        ...videoDetails
      };
    } catch (error) {
      console.error('Error processing video URL:', error);
      
      return {
        provider: provider.getName(),
        videoId,
        videoUrl: url,
        embedCode: provider.generateEmbedCode(videoId),
        title: 'Video',
        duration: 0
      };
    }
  }
}

// Create singleton instance
const videoProviderFactory = new VideoProviderFactoryService();

module.exports = videoProviderFactory;
