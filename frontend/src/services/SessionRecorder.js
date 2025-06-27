/**
 * SessionRecorder.js
 * Service for recording user sessions in CourseFunnels platform
 * Records user interactions for session replay and analysis
 */

import eventTracker from './EventTracker';

class SessionRecorder {
  constructor() {
    this.initialized = false;
    this.recording = false;
    this.sessionId = null;
    this.events = [];
    this.startTime = null;
    this.config = {
      recordClicks: true,
      recordMouseMovements: true,
      recordScrolls: true,
      recordFormInteractions: true,
      recordConsoleErrors: true,
      samplingRate: 50, // Record mouse movements at 50ms intervals
      privacyElements: ['input[type=password]', '.privacy-mask', '[data-privacy=true]'],
      maxEvents: 10000, // Maximum number of events to record before auto-upload
      compressionEnabled: true
    };
    
    // Bind event handlers
    this.handleClick = this.handleClick.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
    this.handleInput = this.handleInput.bind(this);
    this.handleFocus = this.handleFocus.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleError = this.handleError.bind(this);
    this.handleResize = this.handleResize.bind(this);
  }

  /**
   * Initialize the session recorder
   * @param {Object} config - Configuration options
   */
  init(config = {}) {
    if (this.initialized) {
      console.warn('SessionRecorder already initialized');
      return;
    }

    // Apply configuration
    this.config = {
      ...this.config,
      ...config
    };

    // Generate session ID
    this.sessionId = this.generateSessionId();

    // Record initial page state
    this.recordPageState();

    // Attach event listeners
    this.attachEventListeners();

    this.initialized = true;
    this.recording = true;
    this.startTime = Date.now();

    // Schedule periodic uploads if needed
    if (this.config.uploadInterval) {
      this.uploadInterval = setInterval(() => {
        this.uploadEvents();
      }, this.config.uploadInterval);
    }

    // Log initialization
    console.log(`Session recording started: ${this.sessionId}`);
  }

  /**
   * Generate a unique session ID
   * @returns {string} Session ID
   */
  generateSessionId() {
    return 'rec_' + Math.random().toString(36).substring(2, 15) + 
           '_' + Date.now();
  }

  /**
   * Attach event listeners for recording
   */
  attachEventListeners() {
    if (this.config.recordClicks) {
      document.addEventListener('click', this.handleClick, true);
    }
    
    if (this.config.recordMouseMovements) {
      document.addEventListener('mousemove', this.handleMouseMove, { passive: true });
    }
    
    if (this.config.recordScrolls) {
      document.addEventListener('scroll', this.handleScroll, { passive: true });
    }
    
    if (this.config.recordFormInteractions) {
      document.addEventListener('input', this.handleInput, true);
      document.addEventListener('focus', this.handleFocus, true);
      document.addEventListener('blur', this.handleBlur, true);
      document.addEventListener('change', this.handleInput, true);
    }
    
    if (this.config.recordConsoleErrors) {
      window.addEventListener('error', this.handleError);
    }
    
    // Always record resize events for viewport changes
    window.addEventListener('resize', this.handleResize, { passive: true });
  }

  /**
   * Record the initial page state
   */
  recordPageState() {
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };
    
    const docSize = {
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight
    };
    
    this.addEvent('meta', 'page_state', {
      url: window.location.href,
      title: document.title,
      viewport,
      docSize,
      userAgent: navigator.userAgent,
      timestamp: Date.now()
    });
  }

  /**
   * Add an event to the recording
   * @param {string} type - Event type
   * @param {string} name - Event name
   * @param {Object} data - Event data
   */
  addEvent(type, name, data = {}) {
    if (!this.recording) {
      return;
    }
    
    const event = {
      type,
      name,
      data,
      timestamp: Date.now() - this.startTime // Relative timestamp
    };
    
    this.events.push(event);
    
    // Check if we need to upload due to max events
    if (this.events.length >= this.config.maxEvents) {
      this.uploadEvents();
    }
  }

  /**
   * Handle click events
   * @param {MouseEvent} e - Click event
   */
  handleClick(e) {
    // Skip if target is a privacy element
    if (this.isPrivacyElement(e.target)) {
      return;
    }
    
    const target = this.getElementData(e.target);
    
    this.addEvent('interaction', 'click', {
      target,
      position: {
        x: e.clientX,
        y: e.clientY
      },
      button: e.button
    });
  }

  /**
   * Handle mouse movement events (throttled)
   * @param {MouseEvent} e - Mouse move event
   */
  handleMouseMove(e) {
    if (this.mouseMoveTimeout) {
      return;
    }
    
    this.mouseMoveTimeout = setTimeout(() => {
      this.mouseMoveTimeout = null;
      
      this.addEvent('interaction', 'mouse_move', {
        position: {
          x: e.clientX,
          y: e.clientY
        }
      });
    }, this.config.samplingRate);
  }

  /**
   * Handle scroll events (throttled)
   */
  handleScroll() {
    if (this.scrollTimeout) {
      return;
    }
    
    this.scrollTimeout = setTimeout(() => {
      this.scrollTimeout = null;
      
      this.addEvent('interaction', 'scroll', {
        position: {
          x: window.scrollX,
          y: window.scrollY
        }
      });
    }, this.config.samplingRate);
  }

  /**
   * Handle input events
   * @param {Event} e - Input event
   */
  handleInput(e) {
    // Skip if target is a privacy element
    if (this.isPrivacyElement(e.target)) {
      return;
    }
    
    const target = this.getElementData(e.target);
    let value = e.target.value;
    
    // Mask input values for privacy
    if (e.target.type === 'text' || e.target.tagName.toLowerCase() === 'textarea') {
      value = value ? '•'.repeat(Math.min(value.length, 10)) : '';
    } else if (e.target.type === 'email' || e.target.type === 'tel') {
      value = '•••@•••';
    } else if (e.target.type === 'checkbox' || e.target.type === 'radio') {
      value = e.target.checked;
    } else if (e.target.type === 'select-one' || e.target.tagName.toLowerCase() === 'select') {
      value = e.target.selectedIndex;
    }
    
    this.addEvent('interaction', 'input', {
      target,
      value
    });
  }

  /**
   * Handle focus events
   * @param {FocusEvent} e - Focus event
   */
  handleFocus(e) {
    // Skip if target is a privacy element
    if (this.isPrivacyElement(e.target)) {
      return;
    }
    
    const target = this.getElementData(e.target);
    
    this.addEvent('interaction', 'focus', {
      target
    });
  }

  /**
   * Handle blur events
   * @param {FocusEvent} e - Blur event
   */
  handleBlur(e) {
    // Skip if target is a privacy element
    if (this.isPrivacyElement(e.target)) {
      return;
    }
    
    const target = this.getElementData(e.target);
    
    this.addEvent('interaction', 'blur', {
      target
    });
  }

  /**
   * Handle JavaScript errors
   * @param {ErrorEvent} e - Error event
   */
  handleError(e) {
    this.addEvent('error', 'js_error', {
      message: e.message,
      filename: e.filename,
      lineno: e.lineno,
      colno: e.colno,
      stack: e.error ? e.error.stack : null
    });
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
      
      this.addEvent('meta', 'resize', {
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        }
      });
    }, 100);
  }

  /**
   * Check if an element should be treated as private
   * @param {HTMLElement} element - DOM element to check
   * @returns {boolean} True if element is private
   */
  isPrivacyElement(element) {
    if (!element || !element.tagName) {
      return false;
    }
    
    // Check against privacy selectors
    return this.config.privacyElements.some(selector => {
      return element.matches(selector);
    });
  }

  /**
   * Get sanitized element data for recording
   * @param {HTMLElement} element - DOM element
   * @returns {Object} Element data
   */
  getElementData(element) {
    if (!element || !element.tagName) {
      return { type: 'unknown' };
    }
    
    // Get element path for identification
    const path = this.getElementPath(element);
    
    return {
      tag: element.tagName.toLowerCase(),
      id: element.id || null,
      classes: element.className ? element.className.split(' ').filter(Boolean) : [],
      type: element.type || null,
      name: element.name || null,
      path,
      text: this.getElementText(element)
    };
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
        
        // Add position among siblings
        const siblings = Array.from(current.parentNode.children);
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          selector += `:nth-child(${index})`;
        }
      }
      
      path = selector + (path ? ' > ' + path : '');
      current = current.parentNode;
      
      // Limit path depth for performance
      if (path.split(' > ').length >= 4) {
        break;
      }
    }
    
    return path;
  }

  /**
   * Get sanitized text content from element
   * @param {HTMLElement} element - DOM element
   * @returns {string} Sanitized text content
   */
  getElementText(element) {
    if (!element || !element.textContent) {
      return '';
    }
    
    // Get only direct text content, not including children
    let text = '';
    for (let i = 0; i < element.childNodes.length; i++) {
      const node = element.childNodes[i];
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      }
    }
    
    // Trim and limit length
    text = text.trim();
    if (text.length > 50) {
      text = text.substring(0, 47) + '...';
    }
    
    return text;
  }

  /**
   * Upload recorded events to the server
   * @returns {Promise} Promise resolving to the server response
   */
  async uploadEvents() {
    if (!this.events.length) {
      return;
    }
    
    const eventsToUpload = [...this.events];
    this.events = [];
    
    // Compress events if enabled
    let payload = {
      sessionId: this.sessionId,
      events: eventsToUpload,
      url: window.location.href,
      timestamp: Date.now()
    };
    
    if (this.config.compressionEnabled && window.pako) {
      try {
        const compressed = window.pako.deflate(JSON.stringify(payload));
        payload = { compressed: true, data: compressed };
      } catch (e) {
        console.error('Failed to compress session data', e);
      }
    }
    
    try {
      const response = await fetch('/api/analytics/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      return response.json();
    } catch (error) {
      console.error('Failed to upload session events', error);
      // Put events back in queue for retry
      this.events = [...eventsToUpload, ...this.events];
      return null;
    }
  }

  /**
   * Pause recording
   */
  pause() {
    this.recording = false;
  }

  /**
   * Resume recording
   */
  resume() {
    this.recording = true;
  }

  /**
   * Stop recording and clean up
   */
  stop() {
    // Upload any remaining events
    this.uploadEvents();
    
    // Remove event listeners
    document.removeEventListener('click', this.handleClick, true);
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('scroll', this.handleScroll);
    document.removeEventListener('input', this.handleInput, true);
    document.removeEventListener('focus', this.handleFocus, true);
    document.removeEventListener('blur', this.handleBlur, true);
    document.removeEventListener('change', this.handleInput, true);
    window.removeEventListener('error', this.handleError);
    window.removeEventListener('resize', this.handleResize);
    
    // Clear intervals
    if (this.uploadInterval) {
      clearInterval(this.uploadInterval);
    }
    
    this.recording = false;
    this.initialized = false;
    
    console.log(`Session recording stopped: ${this.sessionId}`);
  }
}

// Create singleton instance
const sessionRecorder = new SessionRecorder();

export default sessionRecorder;
