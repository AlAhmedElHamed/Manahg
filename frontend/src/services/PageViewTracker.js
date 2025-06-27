/**
 * PageViewTracker.js
 * Service for tracking page views in CourseFunnels platform
 * Tracks views for each funnel step, time spent, and entry/exit points
 */

import eventTracker from './EventTracker';

class PageViewTracker {
  constructor() {
    this.currentPageData = null;
    this.pageEntryTime = null;
    this.pageExitTime = null;
    this.scrollDepthMarkers = [25, 50, 75, 90, 100];
    this.trackedScrollDepths = new Set();
    this.initialized = false;
    this.visibilityChangeHandler = this.handleVisibilityChange.bind(this);
    this.scrollHandler = this.handleScroll.bind(this);
  }

  /**
   * Initialize the page view tracker
   * @param {Object} config - Configuration options
   * @param {boolean} config.trackScrollDepth - Whether to track scroll depth
   * @param {Array} config.scrollDepthMarkers - Custom scroll depth markers
   * @param {boolean} config.trackTimeOnPage - Whether to track time on page
   */
  init(config = {}) {
    if (this.initialized) {
      console.warn('PageViewTracker already initialized');
      return;
    }

    // Apply configuration
    if (config.scrollDepthMarkers) {
      this.scrollDepthMarkers = config.scrollDepthMarkers;
    }

    // Set up visibility change listener for time tracking
    if (config.trackTimeOnPage !== false) {
      document.addEventListener('visibilitychange', this.visibilityChangeHandler);
    }

    // Set up scroll depth tracking
    if (config.trackScrollDepth !== false) {
      window.addEventListener('scroll', this.scrollHandler, { passive: true });
    }

    // Set up navigation tracking
    this.setupNavigationTracking();

    this.initialized = true;
  }

  /**
   * Set up tracking for navigation events
   */
  setupNavigationTracking() {
    // Track navigation events using History API
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = (...args) => {
      originalPushState.apply(history, args);
      this.handleLocationChange();
    };

    history.replaceState = (...args) => {
      originalReplaceState.apply(history, args);
      this.handleLocationChange();
    };

    window.addEventListener('popstate', () => {
      this.handleLocationChange();
    });

    // Track initial page load
    this.handleLocationChange();
  }

  /**
   * Handle location/URL changes
   */
  handleLocationChange() {
    // Record exit time for previous page
    if (this.currentPageData) {
      this.recordPageExit();
    }

    // Reset scroll depth tracking
    this.trackedScrollDepths = new Set();

    // Set entry time for new page
    this.pageEntryTime = new Date();

    // Extract page data from URL or document
    const pageData = this.extractPageData();
    this.currentPageData = pageData;

    // Track the page view
    eventTracker.trackPageView(pageData);
  }

  /**
   * Extract page data from current page
   * @returns {Object} Page data
   */
  extractPageData() {
    // Get page metadata from document
    const metaTags = document.querySelectorAll('meta');
    const pageMetadata = {};

    metaTags.forEach(tag => {
      const name = tag.getAttribute('name') || tag.getAttribute('property');
      const content = tag.getAttribute('content');
      if (name && content) {
        pageMetadata[name] = content;
      }
    });

    // Extract funnel data from URL or data attributes
    const funnelId = this.extractDataAttribute('funnel-id') || 
                     this.getQueryParam('funnelId');
    const stepId = this.extractDataAttribute('step-id') || 
                   this.getQueryParam('stepId');
    const pageType = this.extractDataAttribute('page-type') || 
                     document.body.getAttribute('data-page-type');

    return {
      title: document.title,
      url: window.location.href,
      path: window.location.pathname,
      referrer: document.referrer,
      funnelId,
      stepId,
      pageType,
      metadata: pageMetadata
    };
  }

  /**
   * Extract data attribute from the document body or a specific element
   * @param {string} attribute - Attribute name
   * @param {HTMLElement} element - Element to extract from (defaults to document.body)
   * @returns {string|null} Attribute value
   */
  extractDataAttribute(attribute, element = document.body) {
    return element.getAttribute(`data-${attribute}`);
  }

  /**
   * Get query parameter value from URL
   * @param {string} param - Parameter name
   * @returns {string|null} Parameter value
   */
  getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  }

  /**
   * Track a funnel step view
   * @param {Object} stepData - Step data
   * @param {string} stepData.funnelId - Funnel ID
   * @param {string} stepData.stepId - Step ID
   * @param {string} stepData.stepType - Step type
   * @param {string} stepData.stepName - Step name
   */
  trackFunnelStep(stepData) {
    // Update current page data with funnel step info
    this.currentPageData = {
      ...this.currentPageData,
      ...stepData
    };

    // Track the funnel step view
    eventTracker.trackFunnelStep(stepData);
  }

  /**
   * Handle visibility change events for time tracking
   */
  handleVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      this.recordPageExit();
    } else if (document.visibilityState === 'visible') {
      this.pageEntryTime = new Date();
    }
  }

  /**
   * Record page exit and track time spent
   */
  recordPageExit() {
    if (!this.pageEntryTime || !this.currentPageData) {
      return;
    }

    this.pageExitTime = new Date();
    const timeSpentMs = this.pageExitTime - this.pageEntryTime;
    const timeSpentSeconds = Math.round(timeSpentMs / 1000);

    // Track time spent on page
    eventTracker.track('page', 'time_spent', {
      ...this.currentPageData,
      timeSpentSeconds,
      timeSpentMs
    });
  }

  /**
   * Handle scroll events for scroll depth tracking
   */
  handleScroll() {
    // Throttle scroll events
    if (this.scrollTimeout) {
      return;
    }

    this.scrollTimeout = setTimeout(() => {
      this.scrollTimeout = null;
      this.calculateScrollDepth();
    }, 200);
  }

  /**
   * Calculate and track scroll depth
   */
  calculateScrollDepth() {
    if (!this.currentPageData) {
      return;
    }

    // Calculate scroll depth percentage
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.documentElement.scrollHeight,
      document.documentElement.offsetHeight
    );

    if (docHeight <= windowHeight) {
      return; // No scrolling possible
    }

    const scrollPercent = Math.min(
      100,
      Math.round((scrollTop / (docHeight - windowHeight)) * 100)
    );

    // Track each depth marker once it's reached
    this.scrollDepthMarkers.forEach(marker => {
      if (scrollPercent >= marker && !this.trackedScrollDepths.has(marker)) {
        this.trackedScrollDepths.add(marker);
        
        eventTracker.track('page', 'scroll_depth', {
          ...this.currentPageData,
          scrollDepth: marker
        });
      }
    });
  }

  /**
   * Track a page exit event
   * @param {string} exitType - Exit type (link, button, navigation, etc.)
   * @param {string} destination - Destination URL
   */
  trackExit(exitType, destination) {
    if (!this.currentPageData) {
      return;
    }

    eventTracker.track('page', 'exit', {
      ...this.currentPageData,
      exitType,
      destination
    });
  }

  /**
   * Clean up resources used by the tracker
   */
  destroy() {
    // Record final page exit
    this.recordPageExit();

    // Remove event listeners
    document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
    window.removeEventListener('scroll', this.scrollHandler);

    this.initialized = false;
  }
}

// Create singleton instance
const pageViewTracker = new PageViewTracker();

export default pageViewTracker;
