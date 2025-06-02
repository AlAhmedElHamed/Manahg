/**
 * API Authentication Middleware
 * Handles authentication for API requests using API keys or OAuth tokens
 */

const APIKey = require('../models/apiKey.model');
const OAuthToken = require('../models/oauthToken.model');
const jwt = require('jsonwebtoken');

/**
 * Authenticate API requests using API key or OAuth token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const apiAuth = async (req, res, next) => {
  try {
    // Check for API key in header
    const apiKey = req.header('X-API-Key');
    if (apiKey) {
      const key = await APIKey.findOne({ key: apiKey, active: true });
      
      if (!key) {
        return res.status(401).json({ message: 'Invalid API key' });
      }
      
      // Check if the key has expired
      if (key.expiresAt && new Date(key.expiresAt) < new Date()) {
        return res.status(401).json({ message: 'API key has expired' });
      }
      
      // Check rate limits
      if (key.rateLimit) {
        // Implementation of rate limiting would go here
        // This could use Redis or another in-memory store to track request counts
      }
      
      // Update last used timestamp
      key.lastUsed = new Date();
      await key.save();
      
      // Attach key info to request object
      req.apiKey = key;
      req.user = { _id: key.userId, role: 'api' };
      
      return next();
    }
    
    // Check for OAuth token in Authorization header
    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      // Verify the token
      const oauthToken = await OAuthToken.findOne({ 
        accessToken: token,
        expiresAt: { $gt: new Date() }
      }).populate('client');
      
      if (!oauthToken) {
        return res.status(401).json({ message: 'Invalid or expired OAuth token' });
      }
      
      // Attach token info to request object
      req.oauthToken = oauthToken;
      req.user = { _id: oauthToken.userId, role: 'oauth' };
      
      return next();
    }
    
    // Check for JWT token (fallback to regular auth)
    const token = req.header('x-auth-token');
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        return next();
      } catch (err) {
        return res.status(401).json({ message: 'Token is not valid' });
      }
    }
    
    // No authentication provided
    return res.status(401).json({ message: 'Authentication required' });
  } catch (error) {
    console.error('API authentication error:', error);
    res.status(500).json({ message: 'Server error during authentication' });
  }
};

module.exports = apiAuth;
