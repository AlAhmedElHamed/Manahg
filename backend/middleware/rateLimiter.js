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
let redisStore;

try {
  redisClient = redis.createClient({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || '',
  });
  
  redisStore = new RedisStore({
    client: redisClient,
    prefix: 'rl:',
    expiry: 15 * 60, // 15 minutes in seconds
  });
  
  console.log('Redis store initialized for rate limiting');
} catch (error) {
  console.warn('Redis not available, using memory store for rate limiting:', error.message);
  redisStore = undefined;
}

// Default options for rate limiters
const defaultOptions = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  store: redisStore,
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  }
};

// Create different limiters for different routes
const createLimiter = (options = {}) => {
  return rateLimit({
    ...defaultOptions,
    ...options,
  });
};

// Define specific limiters for different endpoints
const limiters = {
  // General API limiter
  api: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes
  }),
  
  // Authentication endpoints (login, register)
  auth: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // 30 requests per 15 minutes
  }),
  
  // Early Access application submission
  earlyAccessApplication: createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // 5 applications per hour per IP
    message: {
      success: false,
      message: 'Too many early access applications submitted. Please try again later.'
    }
  }),
  
  // Invitation code verification
  invitationCodeVerify: createLimiter({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 15, // 15 attempts per 10 minutes
    message: {
      success: false,
      message: 'Too many invitation code verification attempts. Please try again later.'
    }
  }),
  
  // Strict limiter for sensitive operations
  sensitive: createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per hour
  }),
};

module.exports = limiters;
