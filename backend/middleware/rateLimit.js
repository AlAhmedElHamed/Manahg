/**
 * Rate limiting middleware for CourseFunnels API
 */
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const NodeCache = require('node-cache');
const redis = require('redis');

// Check if Redis URL is available in environment variables
const useRedis = process.env.REDIS_URL ? true : false;

// Create Redis client if Redis URL is available
const redisClient = useRedis 
  ? redis.createClient({ url: process.env.REDIS_URL })
  : null;

// Initialize local cache for non-Redis environments
const localCache = useRedis ? null : new NodeCache();

// Configure Redis client error handling if Redis is being used
if (useRedis && redisClient) {
  redisClient.on('error', (err) => {
    console.error('Redis client error:', err);
    console.warn('Falling back to in-memory rate limiting');
    // Switch to in-memory rate limiting if Redis connection fails
    useRedis = false;
  });
}

/**
 * Standard API rate limit middleware - 100 requests per minute
 */
const standardLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { message: 'Too many requests, please try again later.' },
  // Use Redis if available, otherwise fall back to the default in-memory store
  store: useRedis ? new RedisStore({
    client: redisClient,
    prefix: 'rl:standard:'
  }) : undefined
});

/**
 * Strict API rate limit middleware - 20 requests per minute
 * Used for more resource-intensive endpoints
 */
const strictLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
  store: useRedis ? new RedisStore({
    client: redisClient,
    prefix: 'rl:strict:'
  }) : undefined
});

/**
 * Auth-specific rate limit middleware - 5 failed attempts per 15 minutes
 * Used for login/register/password reset endpoints
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 failed attempts per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many failed attempts, please try again after 15 minutes.' },
  store: useRedis ? new RedisStore({
    client: redisClient,
    prefix: 'rl:auth:'
  }) : undefined,
  // Only count failed attempts (status >= 400)
  skipSuccessfulRequests: true
});

/**
 * Function to create custom rate limiter for specific routes
 * @param {Object} options - Options for rate limiter
 * @returns {Function} Express middleware
 */
const createCustomLimiter = (options = {}) => {
  const {
    windowMs = 60 * 1000, // Default 1 minute
    max = 100, // Default 100 requests
    message = 'Too many requests, please try again later.',
    prefix = 'rl:custom:',
    skipSuccessfulRequests = false
  } = options;

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
    store: useRedis ? new RedisStore({
      client: redisClient,
      prefix
    }) : undefined,
    skipSuccessfulRequests
  });
};

module.exports = {
  standardLimiter,
  strictLimiter,
  authLimiter,
  createCustomLimiter,
  redisClient,
  localCache
};
