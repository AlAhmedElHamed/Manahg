const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const passport = require('passport');
const User = require('../models/user.model');
const { sendEmail } = require('../config/email');
const auth = require('../middleware/auth.middleware');
const { validatePassword, calculatePasswordStrength } = require('../utils/passwordValidator');

// Login user
router.post('/login', async (req, res) => {
  try {
    console.log('Login attempt with:', req.body);
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if password is correct
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch ? 'Yes' : 'No');
    
    if (!isMatch) {
      console.log('Password does not match for user:', email);
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if user is verified and active
    console.log('User verification status:', user.isVerified);
    console.log('User active status:', user.isActive);
    
    if (!user.isVerified) {
      console.log('User not verified:', email);
      return res.status(400).json({ message: 'Please verify your email before logging in' });
    }
    
    // Check if user is active - consider undefined as active for backward compatibility
    if (user.isActive === false) {
      console.log('User not active:', email);
      return res.status(400).json({ message: 'Your account is not active. Please contact support.' });
    }

    // Create and sign JWT token
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    console.log('Creating token for user:', email, 'with role:', user.role);
    
    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'coursefunnels-secret-key',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        console.log('Token created successfully');
        res.json({ 
          success: true,
          token, 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
          }
        });
      }
    );
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    console.log('GET /me request received with userId:', req.user.id);
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      console.log('User not found for id:', req.user.id);
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('User found:', user.email);
    res.json(user);
  } catch (err) {
    console.error('Error in /me endpoint:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Register user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'student' } = req.body;
    
    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Validate password strength
    const { isValid, errors } = validatePassword(password);
    if (!isValid) {
      return res.status(400).json({ message: 'Password does not meet requirements', errors });
    }
    
    // Create verification token
    const verificationToken = crypto.randomBytes(20).toString('hex');
    
    // Create user
    user = new User({
      name,
      email,
      password,
      role,
      verificationToken,
      isVerified: false,
      isActive: true
    });
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    await user.save();
    
    // Send verification email
    const verificationUrl = `${req.protocol}://${req.get('host')}/verify-email/${verificationToken}`;
    
    try {
      await sendEmail({
        to: email,
        subject: 'Verify your CourseFunnels account',
        html: `<p>Please verify your email by clicking <a href="${verificationUrl}">here</a></p>`
      });
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
      // Continue with registration even if email fails
    }
    
    res.status(201).json({ 
      success: true,
      message: 'User registered successfully. Please check your email to verify your account.' 
    });
    
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
