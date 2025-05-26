/**
 * Rate Limiting Implementation Example
 * 
 * This file shows how to apply rate limiting middleware to Express routes.
 */

const express = require('express');
const limiters = require('./middleware/rateLimiter');

const app = express();

// Apply API rate limiting to all routes
app.use('/api', limiters.api);

// Apply authentication rate limiting to auth routes
app.use('/api/auth', limiters.auth);

// Apply user rate limiting to user routes
app.use('/api/users', limiters.user);

// Apply content rate limiting to content routes
app.use('/api/content', limiters.content);

// Example protected route
app.get('/api/protected', (req, res) => {
  res.json({ message: 'This route is protected by rate limiting' });
});

// Example auth route
app.post('/api/auth/login', (req, res) => {
  // Login logic here
  res.json({ message: 'Login endpoint with rate limiting' });
});

// Example user route
app.get('/api/users/:id', (req, res) => {
  // User retrieval logic here
  res.json({ message: 'User endpoint with rate limiting' });
});

// Example content route
app.post('/api/content/courses', (req, res) => {
  // Content creation logic here
  res.json({ message: 'Content creation endpoint with rate limiting' });
});

// Custom rate limiter for a specific route
const analyticsLimiter = limiters.createLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 500, // limit each IP to 500 requests per hour
  message: {
    status: 429,
    error: 'Too many analytics requests, please try again later.',
  }
});

// Apply custom rate limiter to analytics routes
app.use('/api/analytics', analyticsLimiter);

// Example analytics route
app.get('/api/analytics/dashboard', (req, res) => {
  // Analytics logic here
  res.json({ message: 'Analytics endpoint with custom rate limiting' });
});

module.exports = app;
