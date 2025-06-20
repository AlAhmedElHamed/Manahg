/**
 * Security Manager for Marketplace
 * Implements security scanning, validation, and protection mechanisms
 */

// Security configuration
const SECURITY_CONFIG = {
  validation: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    allowedDocumentTypes: ['application/pdf', 'text/plain'],
    maxStringLength: 1000,
    maxArrayLength: 100
  },
  rateLimit: {
    searchRequests: { max: 100, window: 60000 }, // 100 requests per minute
    apiRequests: { max: 1000, window: 60000 }, // 1000 requests per minute
    uploadRequests: { max: 10, window: 60000 } // 10 uploads per minute
  },
  encryption: {
    algorithm: 'AES-GCM',
    keyLength: 256
  },
  csp: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'https:'],
    connectSrc: ["'self'"],
    fontSrc: ["'self'"],
    objectSrc: ["'none'"],
    mediaSrc: ["'self'"],
    frameSrc: ["'none'"]
  }
};

// Security threat patterns
const THREAT_PATTERNS = {
  xss: [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /<object[^>]*>.*?<\/object>/gi,
    /<embed[^>]*>/gi
  ],
  sqlInjection: [
    /('|(\-\-)|(;)|(\||\|)|(\*|\*))/gi,
    /(union|select|insert|delete|update|drop|create|alter|exec|execute)/gi
  ],
  pathTraversal: [
    /\.\.\/|\.\.\\/gi,
    /%2e%2e%2f|%2e%2e%5c/gi,
    /\.\.%2f|\.\.%5c/gi
  ],
  commandInjection: [
    /[;&|`$(){}\[\]]/gi,
    /(cat|ls|pwd|whoami|id|uname|ps|netstat|ifconfig)/gi
  ]
};

// Main Security Manager
export class SecurityManager {
  static rateLimitStore = new Map();
  static securityEvents = [];
  static encryptionKey = null;

  // Initialize security manager
  static initialize() {
    this.setupCSP();
    this.setupSecurityHeaders();
    this.startCleanupTimer();
    console.log('Security Manager initialized');
  }

  // Setup Content Security Policy
  static setupCSP() {
    const cspString = Object.entries(SECURITY_CONFIG.csp)
      .map(([directive, sources]) => `${this.camelToKebab(directive)} ${sources.join(' ')}`)
      .join('; ');

    const meta = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content = cspString;
    document.head.appendChild(meta);
  }

  static camelToKebab(str) {
    return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
  }

  // Setup security headers
  static setupSecurityHeaders() {
    // These would typically be set by the server, but we can add some client-side protections
    const headers = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    };

    // Store headers for API requests
    this.securityHeaders = headers;
  }

  // Input validation and sanitization
  static validateInput(input, type = 'string', options = {}) {
    const result = {
      isValid: true,
      sanitized: input,
      threats: [],
      errors: []
    };

    try {
      switch (type) {
        case 'string':
          result.sanitized = this.validateString(input, options, result);
          break;
        case 'email':
          result.sanitized = this.validateEmail(input, result);
          break;
        case 'url':
          result.sanitized = this.validateURL(input, result);
          break;
        case 'number':
          result.sanitized = this.validateNumber(input, options, result);
          break;
        case 'array':
          result.sanitized = this.validateArray(input, options, result);
          break;
        case 'object':
          result.sanitized = this.validateObject(input, options, result);
          break;
        case 'file':
          result.sanitized = this.validateFile(input, options, result);
          break;
        default:
          result.errors.push(`Unknown validation type: ${type}`);
          result.isValid = false;
      }
    } catch (error) {
      result.errors.push(error.message);
      result.isValid = false;
    }

    // Log security events
    if (result.threats.length > 0) {
      this.logSecurityEvent('threat_detected', {
        input: typeof input === 'string' ? input.substring(0, 100) : 'non-string',
        type,
        threats: result.threats
      });
    }

    return result;
  }

  // String validation and sanitization
  static validateString(input, options = {}, result) {
    if (typeof input !== 'string') {
      result.errors.push('Input must be a string');
      result.isValid = false;
      return '';
    }

    const maxLength = options.maxLength || SECURITY_CONFIG.validation.maxStringLength;
    if (input.length > maxLength) {
      result.errors.push(`String too long (max: ${maxLength})`);
      result.isValid = false;
      return input.substring(0, maxLength);
    }

    // Check for security threats
    let sanitized = input;
    
    // XSS detection and sanitization
    THREAT_PATTERNS.xss.forEach(pattern => {
      if (pattern.test(sanitized)) {
        result.threats.push('XSS');
        sanitized = sanitized.replace(pattern, '');
      }
    });

    // SQL injection detection
    THREAT_PATTERNS.sqlInjection.forEach(pattern => {
      if (pattern.test(sanitized)) {
        result.threats.push('SQL_INJECTION');
      }
    });

    // Path traversal detection
    THREAT_PATTERNS.pathTraversal.forEach(pattern => {
      if (pattern.test(sanitized)) {
        result.threats.push('PATH_TRAVERSAL');
      }
    });

    // Command injection detection
    THREAT_PATTERNS.commandInjection.forEach(pattern => {
      if (pattern.test(sanitized)) {
        result.threats.push('COMMAND_INJECTION');
      }
    });

    // HTML encode if requested
    if (options.htmlEncode) {
      sanitized = this.htmlEncode(sanitized);
    }

    // URL encode if requested
    if (options.urlEncode) {
      sanitized = encodeURIComponent(sanitized);
    }

    return sanitized;
  }

  // Email validation
  static validateEmail(input, result) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(input)) {
      result.errors.push('Invalid email format');
      result.isValid = false;
    }

    return input.toLowerCase().trim();
  }

  // URL validation
  static validateURL(input, result) {
    try {
      const url = new URL(input);
      
      // Only allow HTTP and HTTPS
      if (!['http:', 'https:'].includes(url.protocol)) {
        result.errors.push('Only HTTP and HTTPS URLs are allowed');
        result.isValid = false;
      }

      // Check for suspicious domains
      if (this.isSuspiciousDomain(url.hostname)) {
        result.threats.push('SUSPICIOUS_DOMAIN');
      }

      return url.toString();
    } catch (error) {
      result.errors.push('Invalid URL format');
      result.isValid = false;
      return '';
    }
  }

  // Number validation
  static validateNumber(input, options = {}, result) {
    const num = Number(input);
    
    if (isNaN(num)) {
      result.errors.push('Input must be a valid number');
      result.isValid = false;
      return 0;
    }

    if (options.min !== undefined && num < options.min) {
      result.errors.push(`Number must be at least ${options.min}`);
      result.isValid = false;
    }

    if (options.max !== undefined && num > options.max) {
      result.errors.push(`Number must be at most ${options.max}`);
      result.isValid = false;
    }

    if (options.integer && !Number.isInteger(num)) {
      result.errors.push('Number must be an integer');
      result.isValid = false;
    }

    return num;
  }

  // Array validation
  static validateArray(input, options = {}, result) {
    if (!Array.isArray(input)) {
      result.errors.push('Input must be an array');
      result.isValid = false;
      return [];
    }

    const maxLength = options.maxLength || SECURITY_CONFIG.validation.maxArrayLength;
    if (input.length > maxLength) {
      result.errors.push(`Array too long (max: ${maxLength})`);
      result.isValid = false;
      return input.slice(0, maxLength);
    }

    // Validate each item if itemType is specified
    if (options.itemType) {
      return input.map(item => {
        const itemResult = this.validateInput(item, options.itemType, options.itemOptions || {});
        if (!itemResult.isValid) {
          result.isValid = false;
          result.errors.push(...itemResult.errors);
        }
        result.threats.push(...itemResult.threats);
        return itemResult.sanitized;
      });
    }

    return input;
  }

  // Object validation
  static validateObject(input, options = {}, result) {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      result.errors.push('Input must be an object');
      result.isValid = false;
      return {};
    }

    const sanitized = {};
    const schema = options.schema || {};

    // Validate against schema if provided
    for (const [key, value] of Object.entries(input)) {
      if (schema[key]) {
        const fieldResult = this.validateInput(value, schema[key].type, schema[key].options || {});
        if (!fieldResult.isValid && schema[key].required) {
          result.isValid = false;
          result.errors.push(`Invalid value for required field: ${key}`);
        }
        result.threats.push(...fieldResult.threats);
        sanitized[key] = fieldResult.sanitized;
      } else if (!options.allowUnknownFields) {
        result.errors.push(`Unknown field: ${key}`);
        result.isValid = false;
      } else {
        sanitized[key] = value;
      }
    }

    // Check for required fields
    for (const [key, config] of Object.entries(schema)) {
      if (config.required && !(key in input)) {
        result.errors.push(`Missing required field: ${key}`);
        result.isValid = false;
      }
    }

    return sanitized;
  }

  // File validation
  static validateFile(file, options = {}, result) {
    if (!(file instanceof File)) {
      result.errors.push('Input must be a File object');
      result.isValid = false;
      return null;
    }

    // Check file size
    const maxSize = options.maxSize || SECURITY_CONFIG.validation.maxFileSize;
    if (file.size > maxSize) {
      result.errors.push(`File too large (max: ${maxSize} bytes)`);
      result.isValid = false;
    }

    // Check file type
    const allowedTypes = options.allowedTypes || [
      ...SECURITY_CONFIG.validation.allowedImageTypes,
      ...SECURITY_CONFIG.validation.allowedDocumentTypes
    ];
    
    if (!allowedTypes.includes(file.type)) {
      result.errors.push(`File type not allowed: ${file.type}`);
      result.isValid = false;
    }

    // Check file name for suspicious patterns
    if (this.hasSuspiciousFileName(file.name)) {
      result.threats.push('SUSPICIOUS_FILENAME');
    }

    return file;
  }

  // HTML encoding
  static htmlEncode(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Check for suspicious domains
  static isSuspiciousDomain(hostname) {
    const suspiciousDomains = [
      'bit.ly', 'tinyurl.com', 'goo.gl', 't.co',
      'localhost', '127.0.0.1', '0.0.0.0'
    ];
    
    return suspiciousDomains.some(domain => hostname.includes(domain));
  }

  // Check for suspicious file names
  static hasSuspiciousFileName(filename) {
    const suspiciousPatterns = [
      /\.(exe|bat|cmd|scr|pif|com)$/i,
      /\.(php|asp|jsp|cgi)$/i,
      /\.(sh|bash|zsh)$/i,
      /\.\./,
      /[<>:"|?*]/
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(filename));
  }

  // Rate limiting
  static checkRateLimit(identifier, type = 'apiRequests') {
    const config = SECURITY_CONFIG.rateLimit[type];
    if (!config) {
      return { allowed: true, remaining: Infinity };
    }

    const now = Date.now();
    const key = `${identifier}_${type}`;
    
    if (!this.rateLimitStore.has(key)) {
      this.rateLimitStore.set(key, {
        count: 1,
        resetTime: now + config.window
      });
      return { allowed: true, remaining: config.max - 1 };
    }

    const record = this.rateLimitStore.get(key);
    
    // Reset if window has passed
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + config.window;
      return { allowed: true, remaining: config.max - 1 };
    }

    // Check if limit exceeded
    if (record.count >= config.max) {
      this.logSecurityEvent('rate_limit_exceeded', {
        identifier,
        type,
        count: record.count,
        limit: config.max
      });
      return { allowed: false, remaining: 0, resetTime: record.resetTime };
    }

    record.count++;
    return { allowed: true, remaining: config.max - record.count };
  }

  // Encryption utilities
  static async generateEncryptionKey() {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Web Crypto API not supported');
    }

    const key = await window.crypto.subtle.generateKey(
      {
        name: SECURITY_CONFIG.encryption.algorithm,
        length: SECURITY_CONFIG.encryption.keyLength
      },
      true,
      ['encrypt', 'decrypt']
    );

    this.encryptionKey = key;
    return key;
  }

  static async encryptData(data) {
    if (!this.encryptionKey) {
      await this.generateEncryptionKey();
    }

    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(JSON.stringify(data));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await window.crypto.subtle.encrypt(
      {
        name: SECURITY_CONFIG.encryption.algorithm,
        iv: iv
      },
      this.encryptionKey,
      dataBuffer
    );

    return {
      encrypted: Array.from(new Uint8Array(encrypted)),
      iv: Array.from(iv)
    };
  }

  static async decryptData(encryptedData, iv) {
    if (!this.encryptionKey) {
      throw new Error('No encryption key available');
    }

    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: SECURITY_CONFIG.encryption.algorithm,
        iv: new Uint8Array(iv)
      },
      this.encryptionKey,
      new Uint8Array(encryptedData)
    );

    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(decrypted));
  }

  // Security event logging
  static logSecurityEvent(type, details) {
    const event = {
      id: this.generateEventId(),
      type,
      details,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      ip: 'client-side' // Would be set by server
    };

    this.securityEvents.push(event);
    
    // Keep only last 100 events
    if (this.securityEvents.length > 100) {
      this.securityEvents.shift();
    }

    console.warn('Security event:', event);
    
    // Send to server for analysis
    this.sendSecurityEvent(event);
  }

  static generateEventId() {
    return `sec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static async sendSecurityEvent(event) {
    try {
      await fetch('/api/security/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.securityHeaders
        },
        body: JSON.stringify(event)
      });
    } catch (error) {
      console.error('Failed to send security event:', error);
    }
  }

  // Get security statistics
  static getSecurityStatistics() {
    const threatCounts = {};
    this.securityEvents.forEach(event => {
      if (event.details.threats) {
        event.details.threats.forEach(threat => {
          threatCounts[threat] = (threatCounts[threat] || 0) + 1;
        });
      }
    });

    return {
      totalEvents: this.securityEvents.length,
      threatCounts,
      rateLimitEntries: this.rateLimitStore.size,
      recentEvents: this.securityEvents.slice(-10)
    };
  }

  // Cleanup expired rate limit entries
  static startCleanupTimer() {
    setInterval(() => {
      const now = Date.now();
      for (const [key, record] of this.rateLimitStore.entries()) {
        if (now > record.resetTime) {
          this.rateLimitStore.delete(key);
        }
      }
    }, 60000); // Clean up every minute
  }

  // Security audit
  static performSecurityAudit() {
    const audit = {
      timestamp: Date.now(),
      csp: this.auditCSP(),
      headers: this.auditHeaders(),
      encryption: this.auditEncryption(),
      rateLimit: this.auditRateLimit(),
      threats: this.auditThreats()
    };

    console.log('Security Audit:', audit);
    return audit;
  }

  static auditCSP() {
    const metaTags = document.querySelectorAll('meta[http-equiv="Content-Security-Policy"]');
    return {
      implemented: metaTags.length > 0,
      policies: Array.from(metaTags).map(tag => tag.content)
    };
  }

  static auditHeaders() {
    return {
      configured: Object.keys(this.securityHeaders || {}).length,
      headers: this.securityHeaders
    };
  }

  static auditEncryption() {
    return {
      webCryptoSupported: !!(window.crypto && window.crypto.subtle),
      keyGenerated: !!this.encryptionKey
    };
  }

  static auditRateLimit() {
    return {
      activeEntries: this.rateLimitStore.size,
      types: Object.keys(SECURITY_CONFIG.rateLimit)
    };
  }

  static auditThreats() {
    const recentThreats = this.securityEvents
      .filter(event => event.details.threats && event.details.threats.length > 0)
      .slice(-10);
    
    return {
      recentCount: recentThreats.length,
      types: [...new Set(recentThreats.flatMap(event => event.details.threats))]
    };
  }
}

// Marketplace-specific security helpers
export class MarketplaceSecurity {
  // Validate marketplace item data
  static validateItemData(itemData) {
    const schema = {
      title: { type: 'string', required: true, options: { maxLength: 100, htmlEncode: true } },
      description: { type: 'string', required: true, options: { maxLength: 2000, htmlEncode: true } },
      price: { type: 'number', required: true, options: { min: 0, max: 999999 } },
      category: { type: 'string', required: true, options: { maxLength: 50 } },
      tags: { type: 'array', required: false, options: { maxLength: 10, itemType: 'string' } },
      images: { type: 'array', required: false, options: { maxLength: 5, itemType: 'url' } }
    };

    return SecurityManager.validateInput(itemData, 'object', { schema });
  }

  // Validate search query
  static validateSearchQuery(query, filters = {}) {
    const queryResult = SecurityManager.validateInput(query, 'string', {
      maxLength: 200,
      htmlEncode: true
    });

    const filterSchema = {
      category: { type: 'string', options: { maxLength: 50 } },
      minPrice: { type: 'number', options: { min: 0 } },
      maxPrice: { type: 'number', options: { min: 0 } },
      tags: { type: 'array', options: { maxLength: 5, itemType: 'string' } }
    };

    const filterResult = SecurityManager.validateInput(filters, 'object', {
      schema: filterSchema,
      allowUnknownFields: false
    });

    return {
      query: queryResult,
      filters: filterResult,
      isValid: queryResult.isValid && filterResult.isValid
    };
  }

  // Validate vendor registration data
  static validateVendorData(vendorData) {
    const schema = {
      businessName: { type: 'string', required: true, options: { maxLength: 100, htmlEncode: true } },
      email: { type: 'email', required: true },
      phone: { type: 'string', required: false, options: { maxLength: 20 } },
      address: { type: 'string', required: true, options: { maxLength: 200, htmlEncode: true } },
      website: { type: 'url', required: false },
      description: { type: 'string', required: false, options: { maxLength: 1000, htmlEncode: true } }
    };

    return SecurityManager.validateInput(vendorData, 'object', { schema });
  }

  // Check user permissions
  static checkPermissions(user, action, resource) {
    const permissions = {
      admin: ['*'],
      vendor: ['create_listing', 'edit_own_listing', 'view_own_analytics'],
      user: ['view_listings', 'search', 'browse']
    };

    const userPermissions = permissions[user.role] || [];
    
    return userPermissions.includes('*') || userPermissions.includes(action);
  }
}

// Initialize security manager
SecurityManager.initialize();

// Export default security manager
export default {
  SecurityManager,
  MarketplaceSecurity,
  SECURITY_CONFIG,
  THREAT_PATTERNS
};