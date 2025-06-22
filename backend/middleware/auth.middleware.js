/**
 * Extended Authentication Middleware
 * 
 * This middleware extends the basic auth middleware with additional
 * functionality for handling different authentication scenarios
 * (e.g., API keys, session tokens, etc.)
 * 
 * Use this for routes that need special authentication handling.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const auth = async (req, res, next) => {
  try {
    // Get token from header (only use Authorization header)
    let token = req.header('Authorization')?.replace('Bearer ', '');
    
    console.log('Auth middleware - Headers:', {
      authorization: req.header('Authorization')
    });
    
    if (!token) {
      console.log('Auth middleware - No token provided');
      return res.status(401).json({ message: 'No token, authorization denied' });
    }
    
    console.log('Auth middleware - Token received:', token.substring(0, 10) + '...');

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    console.log('Auth middleware - Token verified, userId:', decoded.user.id);
    
    // Find user by id
    const user = await User.findById(decoded.user.id);
    
    if (!user) {
      console.log('Auth middleware - User not found for userId:', decoded.user.id);
      return res.status(401).json({ message: 'User not found' });
    }
    
    console.log('Auth middleware - User found:', user.email);
    
    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid', error: error.message });
  }
};

module.exports = auth;