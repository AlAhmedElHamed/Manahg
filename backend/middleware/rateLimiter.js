/**
 * Rate Limiting Middleware
 * 
 * This middleware implements rate limiting for API endpoints to prevent abuse.
 */

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

// Create Redis client if Redis is available
let redisClient;
try {
  redisClient = redis.createClient({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || '',
  });
} catch (error) {
  console.warn('Redis not available, using memory store for rate limiting');
}

// Default rate limit options
const defaultOptions = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the 'RateLimit-*' headers
  legacyHeaders: false, // Disable the 'X-RateLimit-*' headers
  message: {
    status: 429,
    error: 'Too many requests, please try again later.',
  },
  // Use Redis as store if available, otherwise use memory store
  store: redisClient
    ? new RedisStore({
        client: redisClient,
        prefix: 'rl:',
        expiry: 15 * 60, // 15 minutes in seconds
      })
    : undefined,
};

// Create different limiters for different routes
const createLimiter = (options = {}) => {
  return rateLimit({
    ...defaultOptions,
    ...options,
  });
};

// Predefined limiters
const limiters = {
  // API limiter (100 requests per 15 minutes)
  api: createLimiter(),
  
  // Authentication limiter (20 requests per 15 minutes)
  auth: createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
      status: 429,
      error: 'Too many authentication attempts, please try again later.',
    },
  }),
  
  // User account limiter (50 requests per 15 minutes)
  user: createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 50,
  }),
  
  // Content creation limiter (30 requests per 15 minutes)
  content: createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
  }),
};

module.exports = limiters;
