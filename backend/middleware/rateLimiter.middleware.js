/**
 * Rate Limiter Middleware for Manahg API
 * 
 * Provides rate limiting functionality to protect API endpoints from abuse.
 * Uses different rate limits based on the endpoint and user authentication status.
 */

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const logger = require('../utils/logger');
const config = require('../config');

// Check if Redis is configured
const useRedisStore = process.env.REDIS_URL && process.env.NODE_ENV !== 'test';

// Create store based on availability of Redis
const createStore = () => {
  if (useRedisStore) {
    const Redis = require('ioredis');
    const redisClient = new Redis(process.env.REDIS_URL);
    
    return new RedisStore({
      sendCommand: (...args) => redisClient.call(...args),
      prefix: 'manahg:ratelimit:'
    });
  }
  
  return undefined; // Use default memory store
};

/**
 * Create a rate limiter with specified options
 * 
 * @param {Object} options - Rate limiter options
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.max - Maximum number of requests in the time window
 * @param {string} options.message - Message to send when rate limit is exceeded
 * @param {boolean} options.skipSuccessfulRequests - Whether to skip counting successful requests
 * @returns {Function} Express middleware function
 */
const createRateLimiter = (options = {}) => {
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: 'Too many requests, please try again later.',
    skipSuccessfulRequests: false,
    store: createStore()
  };
  
  const limiterOptions = { ...defaultOptions, ...options };
  
  const limiter = rateLimit(limiterOptions);
  
  // Wrap the limiter to add logging
  return (req, res, next) => {
    limiter(req, res, (err) => {
      if (err) {
        logger.error(`Rate limit error: ${err.message}`);
        return next(err);
      }
      
      // Check if this request hit the rate limit
      if (res.statusCode === 429) {
        logger.warn(`Rate limit exceeded for IP ${req.ip} on ${req.path}`);
      }
      
      next();
    });
  };
};

/**
 * Standard API rate limiter (100 requests per 15 minutes)
 */
const standardLimiter = createRateLimiter();

/**
 * Strict rate limiter for sensitive endpoints (20 requests per 15 minutes)
 */
const strictLimiter = createRateLimiter({
  max: 20,
  message: 'Too many requests to sensitive endpoint, please try again later.'
});

/**
 * Very strict rate limiter for auth endpoints (5 requests per minute)
 */
const authLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: 'Too many authentication attempts, please try again later.'
});

/**
 * Lenient rate limiter for public endpoints (300 requests per 15 minutes)
 */
const publicLimiter = createRateLimiter({
  max: 300
});

/**
 * Custom rate limiter factory function
 * 
 * @param {number} max - Maximum number of requests
 * @param {number} windowMs - Time window in milliseconds
 * @param {string} message - Custom message
 * @returns {Function} Rate limiter middleware
 */
const customLimiter = (max, windowMs, message) => {
  return createRateLimiter({
    max,
    windowMs,
    message: message || `Too many requests, maximum ${max} requests per ${windowMs/1000/60} minutes.`
  });
};

module.exports = {
  standardLimiter,
  strictLimiter,
  authLimiter,
  publicLimiter,
  customLimiter
};
