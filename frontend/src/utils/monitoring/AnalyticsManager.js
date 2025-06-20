/**
 * Analytics Manager for Marketplace Performance Monitoring
 * Tracks user behavior, performance metrics, and business KPIs
 */

// Analytics configuration
const ANALYTICS_CONFIG = {
  endpoints: {
    events: '/api/analytics/events',
    performance: '/api/analytics/performance',
    errors: '/api/analytics/errors',
    business: '/api/analytics/business'
  },
  batchSize: 10,
  flushInterval: 30000, // 30 seconds
  retryAttempts: 3,
  retryDelay: 1000,
  enableDebug: process.env.NODE_ENV === 'development'
};

// Event types for tracking
export const EVENT_TYPES = {
  // User interactions
  SEARCH_PERFORMED: 'search_performed',
  ITEM_VIEWED: 'item_viewed',
  ITEM_CLICKED: 'item_clicked',
  CATEGORY_BROWSED: 'category_browsed',
  FILTER_APPLIED: 'filter_applied',
  RECOMMENDATION_CLICKED: 'recommendation_clicked',
  
  // Vendor actions
  LISTING_CREATED: 'listing_created',
  LISTING_UPDATED: 'listing_updated',
  VENDOR_DASHBOARD_VIEWED: 'vendor_dashboard_viewed',
  
  // Admin actions
  LISTING_APPROVED: 'listing_approved',
  LISTING_REJECTED: 'listing_rejected',
  VENDOR_MANAGED: 'vendor_managed',
  
  // Performance events
  PAGE_LOAD: 'page_load',
  COMPONENT_RENDER: 'component_render',
  API_CALL: 'api_call',
  ERROR_OCCURRED: 'error_occurred',
  
  // Business events
  PURCHASE_INITIATED: 'purchase_initiated',
  PURCHASE_COMPLETED: 'purchase_completed',
  REVENUE_GENERATED: 'revenue_generated'
};

// Performance metrics
export const PERFORMANCE_METRICS = {
  FCP: 'first-contentful-paint',
  LCP: 'largest-contentful-paint',
  FID: 'first-input-delay',
  CLS: 'cumulative-layout-shift',
  TTFB: 'time-to-first-byte'
};

// Main Analytics Manager
export class AnalyticsManager {
  static instance = null;
  static eventQueue = [];
  static performanceQueue = [];
  static errorQueue = [];
  static flushTimer = null;
  static sessionId = null;
  static userId = null;
  static deviceInfo = null;

  static getInstance() {
    if (!this.instance) {
      this.instance = new AnalyticsManager();
      this.initialize();
    }
    return this.instance;
  }

  static initialize() {
    this.sessionId = this.generateSessionId();
    this.deviceInfo = this.collectDeviceInfo();
    this.setupPerformanceObserver();
    this.setupErrorTracking();
    this.startFlushTimer();
    
    if (ANALYTICS_CONFIG.enableDebug) {
      console.log('Analytics Manager initialized', {
        sessionId: this.sessionId,
        deviceInfo: this.deviceInfo
      });
    }
  }

  static generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static collectDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      screenResolution: `${screen.width}x${screen.height}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      connectionType: navigator.connection?.effectiveType || 'unknown'
    };
  }

  static setUserId(userId) {
    this.userId = userId;
  }

  // Track user events
  static trackEvent(eventType, properties = {}) {
    const event = {
      id: this.generateEventId(),
      type: eventType,
      properties,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      url: window.location.href,
      referrer: document.referrer
    };

    this.eventQueue.push(event);
    
    if (ANALYTICS_CONFIG.enableDebug) {
      console.log('Event tracked:', event);
    }

    // Flush immediately for critical events
    if (this.isCriticalEvent(eventType)) {
      this.flush();
    }
  }

  static generateEventId() {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static isCriticalEvent(eventType) {
    return [
      EVENT_TYPES.ERROR_OCCURRED,
      EVENT_TYPES.PURCHASE_COMPLETED,
      EVENT_TYPES.REVENUE_GENERATED
    ].includes(eventType);
  }

  // Track performance metrics
  static trackPerformance(metric, value, context = {}) {
    const performanceEvent = {
      id: this.generateEventId(),
      metric,
      value,
      context,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      deviceInfo: this.deviceInfo
    };

    this.performanceQueue.push(performanceEvent);
    
    if (ANALYTICS_CONFIG.enableDebug) {
      console.log('Performance tracked:', performanceEvent);
    }
  }

  // Track errors
  static trackError(error, context = {}) {
    const errorEvent = {
      id: this.generateEventId(),
      message: error.message,
      stack: error.stack,
      name: error.name,
      context,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    this.errorQueue.push(errorEvent);
    
    if (ANALYTICS_CONFIG.enableDebug) {
      console.log('Error tracked:', errorEvent);
    }

    // Flush errors immediately
    this.flushErrors();
  }

  // Setup performance observer for Web Vitals
  static setupPerformanceObserver() {
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.trackPerformance(PERFORMANCE_METRICS.LCP, lastEntry.startTime);
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          this.trackPerformance(PERFORMANCE_METRICS.FID, entry.processingStart - entry.startTime);
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift
      const clsObserver = new PerformanceObserver((list) => {
        let clsValue = 0;
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        this.trackPerformance(PERFORMANCE_METRICS.CLS, clsValue);
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
    }

    // First Contentful Paint
    window.addEventListener('load', () => {
      const paintEntries = performance.getEntriesByType('paint');
      const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
      if (fcpEntry) {
        this.trackPerformance(PERFORMANCE_METRICS.FCP, fcpEntry.startTime);
      }
    });
  }

  // Setup global error tracking
  static setupErrorTracking() {
    window.addEventListener('error', (event) => {
      this.trackError(event.error, {
        type: 'javascript_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.trackError(new Error(event.reason), {
        type: 'unhandled_promise_rejection'
      });
    });
  }

  // Start automatic flush timer
  static startFlushTimer() {
    this.flushTimer = setInterval(() => {
      this.flush();
    }, ANALYTICS_CONFIG.flushInterval);
  }

  // Flush all queued events
  static async flush() {
    await Promise.all([
      this.flushEvents(),
      this.flushPerformance(),
      this.flushErrors()
    ]);
  }

  // Flush events queue
  static async flushEvents() {
    if (this.eventQueue.length === 0) return;

    const events = this.eventQueue.splice(0, ANALYTICS_CONFIG.batchSize);
    
    try {
      await this.sendData(ANALYTICS_CONFIG.endpoints.events, { events });
      
      if (ANALYTICS_CONFIG.enableDebug) {
        console.log(`Flushed ${events.length} events`);
      }
    } catch (error) {
      console.error('Failed to flush events:', error);
      // Re-queue events for retry
      this.eventQueue.unshift(...events);
    }
  }

  // Flush performance queue
  static async flushPerformance() {
    if (this.performanceQueue.length === 0) return;

    const metrics = this.performanceQueue.splice(0, ANALYTICS_CONFIG.batchSize);
    
    try {
      await this.sendData(ANALYTICS_CONFIG.endpoints.performance, { metrics });
      
      if (ANALYTICS_CONFIG.enableDebug) {
        console.log(`Flushed ${metrics.length} performance metrics`);
      }
    } catch (error) {
      console.error('Failed to flush performance metrics:', error);
      this.performanceQueue.unshift(...metrics);
    }
  }

  // Flush errors queue
  static async flushErrors() {
    if (this.errorQueue.length === 0) return;

    const errors = this.errorQueue.splice(0, ANALYTICS_CONFIG.batchSize);
    
    try {
      await this.sendData(ANALYTICS_CONFIG.endpoints.errors, { errors });
      
      if (ANALYTICS_CONFIG.enableDebug) {
        console.log(`Flushed ${errors.length} errors`);
      }
    } catch (error) {
      console.error('Failed to flush errors:', error);
      this.errorQueue.unshift(...errors);
    }
  }

  // Send data to analytics endpoint
  static async sendData(endpoint, data, retryCount = 0) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data,
          sessionId: this.sessionId,
          deviceInfo: this.deviceInfo,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (retryCount < ANALYTICS_CONFIG.retryAttempts) {
        await this.delay(ANALYTICS_CONFIG.retryDelay * (retryCount + 1));
        return this.sendData(endpoint, data, retryCount + 1);
      }
      throw error;
    }
  }

  static delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Get analytics statistics
  static getStatistics() {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      queueSizes: {
        events: this.eventQueue.length,
        performance: this.performanceQueue.length,
        errors: this.errorQueue.length
      },
      deviceInfo: this.deviceInfo
    };
  }

  // Clean up
  static destroy() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    
    // Flush remaining data
    this.flush();
    
    this.instance = null;
  }
}

// Marketplace-specific analytics helpers
export class MarketplaceAnalytics {
  // Track search behavior
  static trackSearch(query, filters = {}, results = {}) {
    AnalyticsManager.trackEvent(EVENT_TYPES.SEARCH_PERFORMED, {
      query: query.toLowerCase(),
      queryLength: query.length,
      filters,
      resultCount: results.total || 0,
      hasResults: (results.total || 0) > 0,
      searchDuration: results.duration || 0
    });
  }

  // Track item interactions
  static trackItemView(itemId, itemData = {}) {
    AnalyticsManager.trackEvent(EVENT_TYPES.ITEM_VIEWED, {
      itemId,
      category: itemData.category,
      price: itemData.price,
      vendor: itemData.vendorId,
      viewDuration: 0 // Will be updated when user leaves
    });
  }

  static trackItemClick(itemId, context = {}) {
    AnalyticsManager.trackEvent(EVENT_TYPES.ITEM_CLICKED, {
      itemId,
      context: context.source || 'unknown', // search, recommendations, category, etc.
      position: context.position || 0
    });
  }

  // Track recommendation interactions
  static trackRecommendationClick(itemId, recommendationType, position) {
    AnalyticsManager.trackEvent(EVENT_TYPES.RECOMMENDATION_CLICKED, {
      itemId,
      recommendationType, // 'for_you', 'trending', 'similar', etc.
      position,
      algorithm: 'collaborative_filtering' // or whatever algorithm was used
    });
  }

  // Track vendor activities
  static trackVendorAction(action, data = {}) {
    const eventType = {
      'create_listing': EVENT_TYPES.LISTING_CREATED,
      'update_listing': EVENT_TYPES.LISTING_UPDATED,
      'view_dashboard': EVENT_TYPES.VENDOR_DASHBOARD_VIEWED
    }[action];

    if (eventType) {
      AnalyticsManager.trackEvent(eventType, data);
    }
  }

  // Track business metrics
  static trackRevenue(amount, itemId, vendorId) {
    AnalyticsManager.trackEvent(EVENT_TYPES.REVENUE_GENERATED, {
      amount,
      itemId,
      vendorId,
      currency: 'USD' // or get from config
    });
  }

  // Track conversion funnel
  static trackConversionStep(step, data = {}) {
    const steps = {
      'item_view': 'funnel_item_viewed',
      'add_to_cart': 'funnel_added_to_cart',
      'checkout_start': 'funnel_checkout_started',
      'payment_info': 'funnel_payment_info_added',
      'purchase': 'funnel_purchase_completed'
    };

    if (steps[step]) {
      AnalyticsManager.trackEvent(steps[step], data);
    }
  }
}

// Performance monitoring helpers
export class PerformanceMonitor {
  static timers = new Map();

  // Start timing an operation
  static startTimer(name) {
    this.timers.set(name, performance.now());
  }

  // End timing and track performance
  static endTimer(name, context = {}) {
    const startTime = this.timers.get(name);
    if (startTime) {
      const duration = performance.now() - startTime;
      AnalyticsManager.trackPerformance(`timer_${name}`, duration, context);
      this.timers.delete(name);
      return duration;
    }
    return null;
  }

  // Track API call performance
  static trackApiCall(endpoint, method, duration, status) {
    AnalyticsManager.trackPerformance('api_call', duration, {
      endpoint,
      method,
      status,
      success: status >= 200 && status < 300
    });
  }

  // Track component render performance
  static trackComponentRender(componentName, renderTime, props = {}) {
    AnalyticsManager.trackPerformance('component_render', renderTime, {
      componentName,
      propsCount: Object.keys(props).length,
      hasChildren: !!props.children
    });
  }

  // Track bundle loading performance
  static trackBundleLoad(bundleName, loadTime, size) {
    AnalyticsManager.trackPerformance('bundle_load', loadTime, {
      bundleName,
      size,
      loadSpeed: size / loadTime // bytes per ms
    });
  }
}

// Error tracking helpers
export class ErrorTracker {
  // Track React component errors
  static trackComponentError(error, errorInfo, componentName) {
    AnalyticsManager.trackError(error, {
      type: 'react_component_error',
      componentName,
      componentStack: errorInfo.componentStack
    });
  }

  // Track API errors
  static trackApiError(error, endpoint, method) {
    AnalyticsManager.trackError(error, {
      type: 'api_error',
      endpoint,
      method,
      status: error.status || 'unknown'
    });
  }

  // Track validation errors
  static trackValidationError(field, value, rule) {
    AnalyticsManager.trackError(new Error(`Validation failed for ${field}`), {
      type: 'validation_error',
      field,
      value: typeof value,
      rule
    });
  }
}

// Initialize analytics on module load
AnalyticsManager.getInstance();

// Export default analytics manager
export default {
  AnalyticsManager,
  MarketplaceAnalytics,
  PerformanceMonitor,
  ErrorTracker,
  EVENT_TYPES,
  PERFORMANCE_METRICS
};