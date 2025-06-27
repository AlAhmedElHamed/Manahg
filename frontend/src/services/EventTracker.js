/**
 * EventTracker.js
 * Core tracking service for CourseFunnels platform
 * Handles event tracking, data normalization, and integration with analytics providers
 */

import axios from 'axios';

class EventTracker {
  constructor() {
    this.initialized = false;
    this.userId = null;
    this.sessionId = null;
    this.trackingConfig = null;
    this.eventQueue = [];
    this.flushInterval = null;
    this.providers = {
      gtm: false,
      internal: true,
      customPixel: false
    };
  }

  /**
   * Initialize the event tracker with configuration
   * @param {Object} config - Configuration options
   * @param {string} config.userId - User ID for tracking
   * @param {Object} config.providers - Enabled tracking providers
   * @param {boolean} config.providers.gtm - Enable Google Tag Manager
   * @param {boolean} config.providers.internal - Enable internal tracking
   * @param {boolean} config.providers.customPixel - Enable custom pixel tracking
   * @param {number} config.flushInterval - Interval in ms to flush event queue
   */
  init(config = {}) {
    if (this.initialized) {
      console.warn('EventTracker already initialized');
      return;
    }

    this.trackingConfig = {
      ...config
    };

    // Set user ID or generate anonymous ID
    this.userId = config.userId || this.generateAnonymousId();
    
    // Generate session ID
    this.sessionId = this.generateSessionId();
    
    // Store session ID in sessionStorage
    try {
      sessionStorage.setItem('cf_session_id', this.sessionId);
    } catch (e) {
      console.warn('Failed to store session ID in sessionStorage', e);
    }

    // Configure providers
    if (config.providers) {
      this.providers = {
        ...this.providers,
        ...config.providers
      };
    }

    // Initialize Google Tag Manager if enabled
    if (this.providers.gtm && window.dataLayer) {
      window.dataLayer.push({
        'event': 'cf_init',
        'cf_user_id': this.userId,
        'cf_session_id': this.sessionId
      });
    }

    // Initialize custom pixel if enabled
    if (this.providers.customPixel && config.pixelId) {
      this.initCustomPixel(config.pixelId);
    }

    // Set up automatic event flushing
    const flushInterval = config.flushInterval || 10000; // Default 10 seconds
    this.flushInterval = setInterval(() => this.flushEvents(), flushInterval);

    // Set up beforeunload handler to flush events before page unload
    window.addEventListener('beforeunload', () => this.flushEvents(true));

    this.initialized = true;
    
    // Track initialization event
    this.track('system', 'tracker_initialized', {
      providers: this.providers
    });
  }

  /**
   * Initialize custom tracking pixel
   * @param {string} pixelId - Custom pixel ID
   */
  initCustomPixel(pixelId) {
    // Implementation would depend on the specific custom pixel service
    console.log(`Initializing custom pixel with ID: ${pixelId}`);
    
    // Example implementation for a hypothetical custom pixel
    const script = document.createElement('script');
    script.src = `https://pixel.coursefunnels.com/pixel.js?id=${pixelId}`;
    script.async = true;
    document.head.appendChild(script);
  }

  /**
   * Track an event
   * @param {string} category - Event category (e.g., 'funnel', 'page', 'user')
   * @param {string} action - Event action (e.g., 'view', 'click', 'submit')
   * @param {Object} properties - Additional event properties
   * @param {boolean} immediate - Whether to send the event immediately
   */
  track(category, action, properties = {}, immediate = false) {
    if (!this.initialized) {
      console.warn('EventTracker not initialized');
      return;
    }

    const event = {
      category,
      action,
      properties,
      userId: this.userId,
      sessionId: this.sessionId,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      referrer: document.referrer || null,
      userAgent: navigator.userAgent
    };

    // Send to Google Tag Manager if enabled
    if (this.providers.gtm && window.dataLayer) {
      window.dataLayer.push({
        'event': `cf_${category}_${action}`,
        'cf_category': category,
        'cf_action': action,
        'cf_properties': properties,
        'cf_user_id': this.userId,
        'cf_session_id': this.sessionId
      });
    }

    // Send to custom pixel if enabled
    if (this.providers.customPixel && window.cfPixel) {
      window.cfPixel('track', `${category}_${action}`, properties);
    }

    // Queue for internal tracking or send immediately
    if (this.providers.internal) {
      if (immediate) {
        this.sendEvent(event);
      } else {
        this.eventQueue.push(event);
        
        // If queue gets too large, flush it
        if (this.eventQueue.length >= 20) {
          this.flushEvents();
        }
      }
    }

    return event;
  }

  /**
   * Track a page view
   * @param {Object} pageData - Page data
   * @param {string} pageData.pageId - Page ID
   * @param {string} pageData.pageName - Page name
   * @param {string} pageData.pageType - Page type
   * @param {string} pageData.funnelId - Funnel ID
   * @param {string} pageData.funnelStepId - Funnel step ID
   */
  trackPageView(pageData = {}) {
    const properties = {
      title: document.title,
      path: window.location.pathname,
      ...pageData
    };

    return this.track('page', 'view', properties, true);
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
    return this.track('funnel', 'step_view', stepData, true);
  }

  /**
   * Track a conversion event
   * @param {Object} conversionData - Conversion data
   * @param {string} conversionData.funnelId - Funnel ID
   * @param {string} conversionData.stepId - Step ID where conversion occurred
   * @param {string} conversionData.conversionType - Type of conversion
   * @param {number} conversionData.value - Monetary value (if applicable)
   */
  trackConversion(conversionData) {
    return this.track('conversion', 'complete', conversionData, true);
  }

  /**
   * Track a user interaction
   * @param {string} element - Element identifier
   * @param {string} action - Interaction action (click, submit, etc.)
   * @param {Object} data - Additional interaction data
   */
  trackInteraction(element, action, data = {}) {
    return this.track('interaction', action, {
      element,
      ...data
    });
  }

  /**
   * Send a single event to the server
   * @param {Object} event - Event data
   * @returns {Promise} - Promise resolving to the server response
   */
  async sendEvent(event) {
    try {
      const response = await axios.post('/api/analytics/events', event);
      return response.data;
    } catch (error) {
      console.error('Failed to send event', error);
      return null;
    }
  }

  /**
   * Flush queued events to the server
   * @param {boolean} sync - Whether to send synchronously (for beforeunload)
   */
  async flushEvents(sync = false) {
    if (!this.eventQueue.length) {
      return;
    }

    const events = [...this.eventQueue];
    this.eventQueue = [];

    if (sync) {
      // Use synchronous XHR for beforeunload
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/analytics/events/batch', false);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.send(JSON.stringify({ events }));
    } else {
      try {
        await axios.post('/api/analytics/events/batch', { events });
      } catch (error) {
        console.error('Failed to flush events', error);
        // Put events back in queue
        this.eventQueue = [...events, ...this.eventQueue];
      }
    }
  }

  /**
   * Generate an anonymous user ID
   * @returns {string} - Anonymous user ID
   */
  generateAnonymousId() {
    // Check if we already have an anonymous ID stored
    const storedId = localStorage.getItem('cf_anonymous_id');
    if (storedId) {
      return storedId;
    }

    // Generate a new ID
    const newId = 'anon_' + Math.random().toString(36).substring(2, 15) + 
                  Math.random().toString(36).substring(2, 15);
    
    // Store it for future use
    try {
      localStorage.setItem('cf_anonymous_id', newId);
    } catch (e) {
      console.warn('Failed to store anonymous ID in localStorage', e);
    }
    
    return newId;
  }

  /**
   * Generate a session ID
   * @returns {string} - Session ID
   */
  generateSessionId() {
    // Check if we already have a session ID for this session
    const storedSessionId = sessionStorage.getItem('cf_session_id');
    if (storedSessionId) {
      return storedSessionId;
    }

    // Generate a new session ID
    return 'sess_' + Math.random().toString(36).substring(2, 15) + 
           '_' + Date.now();
  }

  /**
   * Clean up resources used by the tracker
   */
  destroy() {
    // Flush any remaining events
    this.flushEvents(true);
    
    // Clear the flush interval
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }
    
    // Remove event listeners
    window.removeEventListener('beforeunload', () => this.flushEvents(true));
    
    this.initialized = false;
  }
}

// Create singleton instance
const eventTracker = new EventTracker();

export default eventTracker;
