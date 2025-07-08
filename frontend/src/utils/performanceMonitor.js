/**
 * Performance monitoring utility for dashboard components
 * Helps track loading times, API response times, and component render performance
 */

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.isEnabled = process.env.NODE_ENV === 'development';
  }

  /**
   * Start timing a performance metric
   * @param {string} name - Name of the metric
   */
  startTiming(name) {
    if (!this.isEnabled) return;
    
    this.metrics.set(name, {
      startTime: performance.now(),
      endTime: null,
      duration: null
    });
  }

  /**
   * End timing a performance metric
   * @param {string} name - Name of the metric
   * @returns {number} Duration in milliseconds
   */
  endTiming(name) {
    if (!this.isEnabled) return 0;
    
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance metric '${name}' was not started`);
      return 0;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;
    
    metric.endTime = endTime;
    metric.duration = duration;
    
    // Log slow operations (> 1000ms)
    if (duration > 1000) {
      console.warn(`Slow operation detected: ${name} took ${duration.toFixed(2)}ms`);
    }
    
    return duration;
  }

  /**
   * Get performance metric
   * @param {string} name - Name of the metric
   * @returns {object|null} Metric data
   */
  getMetric(name) {
    return this.metrics.get(name) || null;
  }

  /**
   * Get all metrics
   * @returns {Map} All metrics
   */
  getAllMetrics() {
    return new Map(this.metrics);
  }

  /**
   * Clear all metrics
   */
  clearMetrics() {
    this.metrics.clear();
  }

  /**
   * Log performance summary
   */
  logSummary() {
    if (!this.isEnabled) return;
    
    console.group('Performance Summary');
    
    for (const [name, metric] of this.metrics) {
      if (metric.duration !== null) {
        console.log(`${name}: ${metric.duration.toFixed(2)}ms`);
      }
    }
    
    console.groupEnd();
  }

  /**
   * Monitor API call performance
   * @param {string} apiName - Name of the API
   * @param {Promise} apiCall - API call promise
   * @returns {Promise} Original promise with performance monitoring
   */
  async monitorApiCall(apiName, apiCall) {
    if (!this.isEnabled) return apiCall;
    
    this.startTiming(`api_${apiName}`);
    
    try {
      const result = await apiCall;
      this.endTiming(`api_${apiName}`);
      return result;
    } catch (error) {
      this.endTiming(`api_${apiName}`);
      throw error;
    }
  }

  /**
   * Monitor component render performance
   * @param {string} componentName - Name of the component
   * @param {Function} renderFunction - Render function
   * @returns {any} Render result
   */
  monitorRender(componentName, renderFunction) {
    if (!this.isEnabled) return renderFunction();
    
    this.startTiming(`render_${componentName}`);
    const result = renderFunction();
    this.endTiming(`render_${componentName}`);
    
    return result;
  }

  /**
   * Create a performance-monitored version of a function
   * @param {string} name - Name for the metric
   * @param {Function} fn - Function to monitor
   * @returns {Function} Monitored function
   */
  monitor(name, fn) {
    if (!this.isEnabled) return fn;
    
    return (...args) => {
      this.startTiming(name);
      try {
        const result = fn(...args);
        
        // Handle async functions
        if (result && typeof result.then === 'function') {
          return result.finally(() => {
            this.endTiming(name);
          });
        }
        
        this.endTiming(name);
        return result;
      } catch (error) {
        this.endTiming(name);
        throw error;
      }
    };
  }
}

// Create singleton instance
const performanceMonitor = new PerformanceMonitor();

// React hook for performance monitoring
export const usePerformanceMonitor = () => {
  return {
    startTiming: (name) => performanceMonitor.startTiming(name),
    endTiming: (name) => performanceMonitor.endTiming(name),
    monitorApiCall: (name, apiCall) => performanceMonitor.monitorApiCall(name, apiCall),
    getMetric: (name) => performanceMonitor.getMetric(name),
    logSummary: () => performanceMonitor.logSummary(),
    clearMetrics: () => performanceMonitor.clearMetrics()
  };
};

export default performanceMonitor;