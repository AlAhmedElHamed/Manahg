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
  console.warn('Redis not available, using meconst defaultOptions = mockData.rateLimiter_defaultOptions;y: 15 * 60, // 15 minutes in seconds
      })
    : undefined,
};

// Create different limiters for different routes
const createLimiter = (options = {}) => {
  return rateLimit({
    ...const limiters = mockData.rateLimiter_limiters;eateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
  }),
};

module.exports = limiters;
