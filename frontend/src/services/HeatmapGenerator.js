/**
 * HeatmapGenerator.js
 * Service for generating heatmaps in CourseFunnels platform
 * Creates click, scroll, and attention heatmaps for user interaction analysis
 */

import eventTracker from './EventTracker';

class HeatmapGenerator {
  constructor() {
    this.initialized = false;
    this.recording = false;
    this.clickData = [];
    this.scrollData = [];
    this.attentionData = [];
    this.viewportWidth = 0;
    this.viewportHeight = 0;
    this.pageWidth = 0;
    this.pageHeight = 0;
    this.config = {
      clickHeatmapEnabled: true,
      scrollHeatmapEnabled: true,
      attentionHeatmapEnabled: true,
      sampleRate: 100, // Record 1 in 100 users
      gridSize: 20, // Grid size for attention tracking (px)
      attentionInterval: 1000, // Interval for attention tracking (ms)
      uploadInterval: 30000, // Upload data every 30 seconds
      maxDataPoints: 1000 // Maximum data points to collect before upload
    };
    
    // Bind event handlers
    this.handleClick = this.handleClick.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
    this.trackAttention = this.trackAttention.bind(this);
    this.handleResize = this.handleResize.bind(this);
  }

  /**
   * Initialize the heatmap generator
   * @param {Object} config - Configuration options
   */
  init(config = {}) {
    if (this.initialized) {
      console.warn('HeatmapGenerator already initialized');
      return;
    }

    // Apply configuration
    this.config = {
      ...this.config,
      ...config
    };

    // Check if this user should be sampled
    if (!this.shouldSample()) {
      console.log('User not sampled for heatmap data collection');
      return;
    }

    // Get initial viewport and page dimensions
    this.updateDimensions();

    // Attach event listeners
    this.attachEventListeners();

    // Start attention tracking
    if (this.config.attentionHeatmapEnabled) {
      this.attentionInterval = setInterval(this.trackAttention, this.config.attentionInterval);
    }

    // Set up periodic uploads
    this.uploadInterval = setInterval(() => {
      this.uploadData();
    }, this.config.uploadInterval);

    this.initialized = true;
    this.recording = true;

    // Log initialization
    console.log('Heatmap data collection started');
  }

  /**
   * Determine if this user should be sampled
   * @returns {boolean} True if user should be sampled
   */
  shouldSample() {
    // Use a consistent user ID for sampling
    const userId = localStorage.getItem('cf_anonymous_id') || 
                  sessionStorage.getItem('cf_session_id') || 
                  Math.random().toString(36).substring(2, 15);
    
    // Generate a hash of the user ID
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = ((hash << 5) - hash) + userId.charCodeAt(i);
      hash = hash & hash; // Convert to 32bit integer
    }
    
    // Sample based on hash
    return Math.abs(hash % 100) < this.config.sampleRate;
  }

  /**
   * Update viewport and page dimensions
   */
  updateDimensions() {
    this.viewportWidth = window.innerWidth;
    this.viewportHeight = window.innerHeight;
    this.pageWidth = Math.max(
      document.body.scrollWidth,
      document.body.offsetWidth,
      document.documentElement.clientWidth,
      document.documentElement.scrollWidth,
      document.documentElement.offsetWidth
    );
    this.pageHeight = Math.max(
      document.body.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.documentElement.scrollHeight,
      document.documentElement.offsetHeight
    );
  }

  /**
   * Attach event listeners for data collection
   */
  attachEventListeners() {
    if (this.config.clickHeatmapEnabled) {
      document.addEventListener('click', this.handleClick, true);
    }
    
    if (this.config.scrollHeatmapEnabled) {
      window.addEventListener('scroll', this.handleScroll, { passive: true });
    }
    
    // Always listen for resize events to update dimensions
    window.addEventListener('resize', this.handleResize, { passive: true });
  }

  /**
   * Handle click events
   * @param {MouseEvent} e - Click event
   */
  handleClick(e) {
    if (!this.recording) {
      return;
    }
    
    // Skip if target is an interactive element (to reduce noise)
    const tagName = e.target.tagName.toLowerCase();
    if (tagName === 'a' || tagName === 'button' || tagName === 'input' || 
        tagName === 'select' || tagName === 'textarea') {
      return;
    }
    
    // Record click data
    const clickData = {
      x: e.pageX,
      y: e.pageY,
      relativeX: Math.round((e.pageX / this.pageWidth) * 1000) / 1000,
      relativeY: Math.round((e.pageY / this.pageHeight) * 1000) / 1000,
      timestamp: Date.now(),
      path: this.getElementPath(e.target),
      viewport: {
        width: this.viewportWidth,
        height: this.viewportHeight
      }
    };
    
    this.clickData.push(clickData);
    
    // Check if we need to upload due to max data points
    if (this.clickData.length >= this.config.maxDataPoints) {
      this.uploadData();
    }
  }

  /**
   * Handle scroll events (throttled)
   */
  handleScroll() {
    if (!this.recording || this.scrollTimeout) {
      return;
    }
    
    this.scrollTimeout = setTimeout(() => {
      this.scrollTimeout = null;
      
      // Record scroll position
      const scrollData = {
        x: window.pageXOffset,
        y: window.pageYOffset,
        relativeX: Math.round((window.pageXOffset / (this.pageWidth - this.viewportWidth)) * 1000) / 1000,
        relativeY: Math.round((window.pageYOffset / (this.pageHeight - this.viewportHeight)) * 1000) / 1000,
        timestamp: Date.now(),
        viewport: {
          width: this.viewportWidth,
          height: this.viewportHeight
        }
      };
      
      this.scrollData.push(scrollData);
    }, 200);
  }

  /**
   * Track user attention based on viewport position
   */
  trackAttention() {
    if (!this.recording || document.hidden) {
      return;
    }
    
    // Calculate current viewport area
    const scrollX = window.pageXOffset;
    const scrollY = window.pageYOffset;
    
    // Create a grid cell identifier for the current viewport
    const gridX = Math.floor(scrollX / this.config.gridSize);
    const gridY = Math.floor(scrollY / this.config.gridSize);
    const gridWidth = Math.ceil(this.viewportWidth / this.config.gridSize);
    const gridHeight = Math.ceil(this.viewportHeight / this.config.gridSize);
    
    // Record attention data
    const attentionData = {
      gridX,
      gridY,
      gridWidth,
      gridHeight,
      timestamp: Date.now(),
      viewport: {
        width: this.viewportWidth,
        height: this.viewportHeight
      }
    };
    
    this.attentionData.push(attentionData);
  }

  /**
   * Handle window resize events
   */
  handleResize() {
    if (this.resizeTimeout) {
      return;
    }
    
    this.resizeTimeout = setTimeout(() => {
      this.resizeTimeout = null;
      this.updateDimensions();
    }, 200);
  }

  /**
   * Get element path for identification
   * @param {HTMLElement} element - DOM element
   * @returns {string} Element CSS path
   */
  getElementPath(element) {
    if (!element || element === document.body) {
      return 'body';
    }
    
    let path = '';
    let current = element;
    
    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();
      
      if (current.id) {
        selector += `#${current.id}`;
        // ID is unique, so we can stop here
        path = selector + (path ? ' > ' + path : '');
        break;
      } else {
        // Add classes (limit to first 2 for brevity)
        const classes = current.className ? 
          current.className.split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(c => `.${c}`)
            .join('') : 
          '';
        
        selector += classes;
      }
      
      path = selector + (path ? ' > ' + path : '');
      current = current.parentNode;
      
      // Limit path depth for performance
      if (path.split(' > ').length >= 3) {
        break;
      }
    }
    
    return path;
  }

  /**
   * Upload collected data to the server
   * @returns {Promise} Promise resolving to the server response
   */
  async uploadData() {
    if (!this.clickData.length && !this.scrollData.length && !this.attentionData.length) {
      return;
    }
    
    const clickDataToUpload = [...this.clickData];
    const scrollDataToUpload = [...this.scrollData];
    const attentionDataToUpload = [...this.attentionData];
    
    this.clickData = [];
    this.scrollData = [];
    this.attentionData = [];
    
    const payload = {
      url: window.location.href,
      path: window.location.pathname,
      title: document.title,
      timestamp: Date.now(),
      pageSize: {
        width: this.pageWidth,
        height: this.pageHeight
      },
      clickData: clickDataToUpload,
      scrollData: scrollDataToUpload,
      attentionData: attentionDataToUpload
    };
    
    try {
      const response = await fetch('/api/analytics/heatmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      return response.json();
    } catch (error) {
      console.error('Failed to upload heatmap data', error);
      // Put data back in queues for retry
      this.clickData = [...clickDataToUpload, ...this.clickData];
      this.scrollData = [...scrollDataToUpload, ...this.scrollData];
      this.attentionData = [...attentionDataToUpload, ...this.attentionData];
      return null;
    }
  }

  /**
   * Generate a heatmap visualization from collected data
   * @param {string} type - Type of heatmap ('click', 'scroll', 'attention')
   * @param {HTMLElement} container - Container element for the heatmap
   * @param {Object} options - Visualization options
   */
  generateHeatmap(type, container, options = {}) {
    // This method would be implemented in a separate visualization module
    // that consumes the data collected by this service
    console.log(`Generating ${type} heatmap visualization`);
    
    // In a real implementation, this would:
    // 1. Fetch aggregated heatmap data from the server
    // 2. Use a library like heatmap.js to render the visualization
    // 3. Apply options for customization
    
    // Example implementation placeholder:
    if (!container) {
      console.error('Container element required for heatmap visualization');
      return;
    }
    
    // Create placeholder message
    const placeholder = document.createElement('div');
    placeholder.textContent = `${type.charAt(0).toUpperCase() + type.slice(1)} heatmap visualization would render here`;
    placeholder.style.padding = '20px';
    placeholder.style.textAlign = 'center';
    placeholder.style.backgroundColor = '#f0f0f0';
    
    container.appendChild(placeholder);
  }

  /**
   * Pause data collection
   */
  pause() {
    this.recording = false;
  }

  /**
   * Resume data collection
   */
  resume() {
    this.recording = true;
  }

  /**
   * Stop data collection and clean up
   */
  stop() {
    // Upload any remaining data
    this.uploadData();
    
    // Remove event listeners
    document.removeEventListener('click', this.handleClick, true);
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
    
    // Clear intervals
    if (this.attentionInterval) {
      clearInterval(this.attentionInterval);
    }
    
    if (this.uploadInterval) {
      clearInterval(this.uploadInterval);
    }
    
    this.recording = false;
    this.initialized = false;
    
    console.log('Heatmap data collection stopped');
  }
}

// Create singleton instance
const heatmapGenerator = new HeatmapGenerator();

export default heatmapGenerator;
