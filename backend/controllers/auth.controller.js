const User = require('../models/user.model');
const UserIdentity = require('../models/userIdentity.model');
const SSOProvider = require('../models/ssoProvider.model');
const AuditLog = require('../models/audit.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');
const qs = require('querystring');
const { Issuer, generators } = require('openid-client');

// JWT Secret from environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '7d';

const authController = {
  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Check if user exists
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Check if password is correct
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Check if user is verified and active
      if (!user.isVerified) {
        return res.status(400).json({ message: 'Please verify your email before logging in' });
      }
      
      // Check if user is active - consider undefined as active for backward compatibility
      if (user.isActive === false) {
        return res.status(400).json({ message: 'Your account is not active. Please contact support.' });
      }

      // Create and sign JWT token
      const payload = {
        user: {
          id: user.id,
          role: user.role
        }
      };

      jwt.sign(
        payload,
        JWT_SECRET,
        { expiresIn: JWT_EXPIRATION },
        (err, token) => {
          if (err) throw err;
          res.json({ token, user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }});
        }
      );

      // Log successful login
      const auditLog = new AuditLog({
        user: user._id,
        action: 'login',
        resourceType: 'user',
        resourceId: user._id,
        description: `User logged in: ${user.email}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success'
      });
      await auditLog.save();

    } catch (err) {
      console.error('Login error:', err.message);
      res.status(500).json({ message: 'Server error during login' });
    }
  },

  // Register user
  async register(req, res) {
    try {
      const { name, email, password } = req.body;

      // Check if user already exists
      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Create verification token
      const verificationToken = crypto.randomBytes(20).toString('hex');
      const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

      // Create new user
      user = new User({
        name,
        email,
        password,
        verificationToken,
        verificationExpires
      });

      // Hash password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);

      await user.save();

      // TODO: Send verification email
      // For now, just return success
      res.status(201).json({ 
        message: 'User registered successfully. Please check your email to verify your account.',
        verificationToken // In production, this would be sent via email
      });

    } catch (err) {
      console.error('Registration error:', err.message);
      res.status(500).json({ message: 'Server error during registration' });
    }
  },

  // Verify email
  async verifyEmail(req, res) {
    try {
      const { token } = req.params;

      // Find user with this token
      const user = await User.findOne({
        verificationToken: token,
        verificationExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired verification token' });
      }

      // Update user
      user.isVerified = true;
      user.verificationToken = undefined;
      user.verificationExpires = undefined;
      await user.save();

      res.json({ message: 'Email verified successfully. You can now log in.' });

    } catch (err) {
      console.error('Email verification error:', err.message);
      res.status(500).json({ message: 'Server error during email verification' });
    }
  },

  // Get current user
  async getCurrentUser(req, res) {
    try {
      // User is already available in req.user from auth middleware
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (err) {
      console.error('Get current user error:', err.message);
      res.status(500).json({ message: 'Server error' });
    }
  },

  // Forgot password
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      // Find user by email
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(20).toString('hex');
      const resetExpires = Date.now() + 3600000; // 1 hour

      // Update user with reset token
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = resetExpires;
      await user.save();

      // TODO: Send password reset email
      // For now, just return success
      res.json({ 
        message: 'Password reset instructions sent to your email',
        resetToken // In production, this would be sent via email
      });

    } catch (err) {
      console.error('Forgot password error:', err.message);
      res.status(500).json({ message: 'Server error during password reset request' });
    }
  },

  // Reset password
  async resetPassword(req, res) {
    try {
      const { token } = req.params;
      const { password } = req.body;

      // Find user with this token
      const user = await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      res.json({ message: 'Password reset successful. You can now log in with your new password.' });

    } catch (err) {
      console.error('Reset password error:', err.message);
      res.status(500).json({ message: 'Server error during password reset' });
    }
  },

  // Google OAuth login
  async googleLogin(req, res) {
    try {
      const { idToken } = req.body;
      const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

      // Verify token
      const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID
      });

      const { email_verified, email, name, picture } = ticket.getPayload();

      // Check if email is verified
      if (!email_verified) {
        return res.status(400).json({ message: 'Google email not verified' });
      }

      // Find or create user
      let user = await User.findOne({ email });

      if (!user) {
        // Create new user
        const password = crypto.randomBytes(20).toString('hex');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
          name,
          email,
          password: hashedPassword,
          isVerified: true,
          profilePicture: picture
        });

        await user.save();
      }

      // Create token
      const payload = {
        user: {
          id: user.id,
          role: user.role
        }
      };

      jwt.sign(
        payload,
        JWT_SECRET,
        { expiresIn: JWT_EXPIRATION },
        (err, token) => {
          if (err) throw err;
          res.json({ token, user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }});
        }
      );

    } catch (err) {
      console.error('Google login error:', err.message);
      res.status(500).json({ message: 'Server error during Google authentication' });
    }
  }
};

module.exports = authController;
