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
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '24h';

/**
 * Controller for authentication
 */
const authController = {
  /**
   * Login with email and password
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      // Validate input
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }
      
      // Find user by email
      const user = await User.findOne({ email });
      
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Check if user is active
      if (user.status !== 'active') {
        return res.status(401).json({ message: 'Account is not active' });
      }
      
      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      
      if (!isMatch) {
        // Log failed login attempt
        await AuditLog.create({
          action: 'login',
          status: 'failure',
          user: user._id,
          resourceType: 'user',
          resourceId: user._id,
          description: 'Failed login attempt',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          createdAt: new Date()
        });
        
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Find or create local identity
      let identity = await UserIdentity.findOne({ 
        user: user._id, 
        provider: 'local',
        providerId: user.email
      });
      
      if (!identity) {
        identity = await UserIdentity.create({
          user: user._id,
          provider: 'local',
          providerId: user.email,
          isPrimary: true,
          isVerified: user.isVerified,
          lastLoginAt: new Date(),
          loginCount: 1,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } else {
        // Update login information
        identity.lastLoginAt = new Date();
        identity.loginCount += 1;
        await identity.save();
      }
      
      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user._id,
          email: user.email,
          role: user.role
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRATION }
      );
      
      // Log successful login
      await AuditLog.create({
        action: 'login',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User logged in',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      // Return user info and token
      res.status(200).json({
        token,
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          profileImage: user.profileImage
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Error during login', error: error.message });
    }
  },

  /**
   * Register a new user
   */
  async register(req, res) {
    try {
      const { email, password, firstName, lastName } = req.body;
      
      // Validate input
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }
      
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // Create new user
      const user = new User({
        email,
        password: hashedPassword,
        firstName: firstName || '',
        lastName: lastName || '',
        role: 'user',
        status: 'active',
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await user.save();
      
      // Create local identity
      await UserIdentity.create({
        user: user._id,
        provider: 'local',
        providerId: user.email,
        isPrimary: true,
        isVerified: false,
        lastLoginAt: new Date(),
        loginCount: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      // Generate verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      user.verificationToken = verificationToken;
      await user.save();
      
      // TODO: Send verification email
      
      // Log registration
      await AuditLog.create({
        action: 'register',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User registered',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user._id,
          email: user.email,
          role: user.role
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRATION }
      );
      
      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Error during registration', error: error.message });
    }
  },

  /**
   * Verify email
   */
  async verifyEmail(req, res) {
    try {
      const { token } = req.params;
      
      // Find user with this verification token
      const user = await User.findOne({ verificationToken: token });
      
      if (!user) {
        return res.status(400).json({ message: 'Invalid verification token' });
      }
      
      // Mark user as verified
      user.isVerified = true;
      user.verificationToken = undefined;
      await user.save();
      
      // Update identity
      const identity = await UserIdentity.findOne({ 
        user: user._id, 
        provider: 'local',
        providerId: user.email
      });
      
      if (identity) {
        identity.isVerified = true;
        await identity.save();
      }
      
      // Log verification
      await AuditLog.create({
        action: 'verify_email',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User verified email',
        createdAt: new Date()
      });
      
      res.status(200).json({ message: 'Email verified successfully' });
    } catch (error) {
      console.error('Email verification error:', error);
      res.status(500).json({ message: 'Error during email verification', error: error.message });
    }
  },

  /**
   * Request password reset
   */
  async requestPasswordReset(req, res) {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }
      
      // Find user by email
      const user = await User.findOne({ email });
      
      if (!user) {
        // Don't reveal that the user doesn't exist
        return res.status(200).json({ message: 'If your email is registered, you will receive a password reset link' });
      }
      
      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpiry = Date.now() + 3600000; // 1 hour
      
      // Save token to user
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = resetTokenExpiry;
      await user.save();
      
      // TODO: Send password reset email
      
      // Log password reset request
      await AuditLog.create({
        action: 'request_password_reset',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User requested password reset',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      res.status(200).json({ message: 'If your email is registered, you will receive a password reset link' });
    } catch (error) {
      console.error('Password reset request error:', error);
      res.status(500).json({ message: 'Error during password reset request', error: error.message });
    }
  },

  /**
   * Reset password
   */
  async resetPassword(req, res) {
    try {
      const { token, password } = req.body;
      
      if (!token || !password) {
        return res.status(400).json({ message: 'Token and password are required' });
      }
      
      // Find user with this reset token
      const user = await User.findOne({ 
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() }
      });
      
      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }
      
      // Hash new password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // Update user password
      user.password = hashedPassword;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      
      // Log password reset
      await AuditLog.create({
        action: 'reset_password',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User reset password',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
      console.error('Password reset error:', error);
      res.status(500).json({ message: 'Error during password reset', error: error.message });
    }
  },

  /**
   * Get user profile
   */
  async getProfile(req, res) {
    try {
      const userId = req.user.id;
      
      // Find user
      const user = await User.findById(userId).select('-password');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Get linked identities
      const identities = await UserIdentity.find({ user: userId })
        .select('provider isPrimary isVerified lastLoginAt')
        .populate('ssoProvider', 'name type');
      
      res.status(200).json({
        user,
        identities
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Error fetching user profile', error: error.message });
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const { firstName, lastName, profileImage } = req.body;
      
      // Find user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Update fields
      if (firstName !== undefined) user.firstName = firstName;
      if (lastName !== undefined) user.lastName = lastName;
      if (profileImage !== undefined) user.profileImage = profileImage;
      
      user.updatedAt = new Date();
      
      await user.save();
      
      // Log profile update
      await AuditLog.create({
        action: 'update_profile',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User updated profile',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      res.status(200).json({
        message: 'Profile updated successfully',
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          profileImage: user.profileImage
        }
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Error updating user profile', error: error.message });
    }
  },

  /**
   * Change password
   */
  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current password and new password are required' });
      }
      
      // Find user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check current password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
      
      // Hash new password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      
      // Update password
      user.password = hashedPassword;
      user.updatedAt = new Date();
      
      await user.save();
      
      // Log password change
      await AuditLog.create({
        action: 'change_password',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: 'User changed password',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ message: 'Error changing password', error: error.message });
    }
  },

  /**
   * Initiate SSO authentication
   */
  async initiateSSO(req, res) {
    try {
      const { providerId } = req.params;
      
      // Find SSO provider
      const provider = await SSOProvider.findById(providerId);
      
      if (!provider || !provider.enabled) {
        return res.status(404).json({ message: 'SSO provider not found or disabled' });
      }
      
      // Store provider ID in session for callback
      req.session.ssoProviderId = providerId;
      
      // Handle based on provider type
      switch (provider.type) {
        case 'oauth2':
          // Generate state parameter for security
          const state = crypto.randomBytes(16).toString('hex');
          req.session.oauthState = state;
          
          // Build authorization URL
          const authUrl = new URL(provider.oauth2Config.authorizationURL);
          authUrl.searchParams.append('client_id', provider.oauth2Config.clientId);
          authUrl.searchParams.append('redirect_uri', provider.callbackURL);
          authUrl.searchParams.append('response_type', 'code');
          authUrl.searchParams.append('scope', provider.oauth2Config.scope);
          authUrl.searchParams.append('state', state);
          
          // Redirect to authorization URL
          return res.redirect(authUrl.toString());
          
        case 'oidc':
          // Will be implemented in the next function
          return res.status(501).json({ message: 'OIDC authentication not implemented yet' });
          
        case 'saml':
          // Will be implemented in the next function
          return res.status(501).json({ message: 'SAML authentication not implemented yet' });
          
        case 'custom':
          // Will be implemented in the next function
          return res.status(501).json({ message: 'Custom authentication not implemented yet' });
          
        default:
          return res.status(400).json({ message: 'Unsupported SSO provider type' });
      }
    } catch (error) {
      console.error('SSO initiation error:', error);
      res.status(500).json({ message: 'Error initiating SSO authentication', error: error.message });
    }
  }
};

module.exports = authController;
