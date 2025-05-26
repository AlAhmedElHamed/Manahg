const User = require('../models/user.model');
const UserIdentity = require('../models/userIdentity.model');
const SSOProvider = require('../models/ssoProvider.model');
const AuditLog = require('../models/audit.model');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const qs = require('querystring');
const { Issuer, generators, custom } = require('openid-client');
const saml = require('saml2-js');

// JWT Secret from environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '24h';

// Frontend URL for redirects
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

/**
 * Controller for handling SSO callbacks
 */
const ssoCallbackController = {
  /**
   * Handle OAuth2 callback
   */
  async handleOAuth2Callback(req, res) {
    try {
      const { code, state } = req.query;
      const { ssoProviderId, oauthState } = req.session;
      
      // Validate state parameter
      if (!state || state !== oauthState) {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=invalid_state`);
      }
      
      // Find SSO provider
      const provider = await SSOProvider.findById(ssoProviderId);
      
      if (!provider || !provider.enabled || provider.type !== 'oauth2') {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=invalid_provider`);
      }
      
      // Exchange code for tokens
      const tokenResponse = await axios.post(
        provider.oauth2Config.tokenURL,
        qs.stringify({
          grant_type: 'authorization_code',
          code,
          redirect_uri: provider.callbackURL,
          client_id: provider.oauth2Config.clientId,
          client_secret: provider.oauth2Config.clientSecret
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      
      const { access_token, refresh_token, expires_in } = tokenResponse.data;
      
      // Get user info
      const userInfoResponse = await axios.get(provider.oauth2Config.userInfoURL, {
        headers: {
          Authorization: `Bearer ${access_token}`
        }
      });
      
      const userInfo = userInfoResponse.data;
      
      // Extract user data using field mappings
      const providerId = userInfo[provider.oauth2Config.fieldMappings.id];
      const email = userInfo[provider.oauth2Config.fieldMappings.email];
      const firstName = userInfo[provider.oauth2Config.fieldMappings.firstName] || '';
      const lastName = userInfo[provider.oauth2Config.fieldMappings.lastName] || '';
      const profileImage = userInfo[provider.oauth2Config.fieldMappings.profileImage] || null;
      
      if (!providerId || !email) {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=missing_user_info`);
      }
      
      // Check domain restrictions
      if (!provider.isValidDomain(email)) {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=domain_not_allowed`);
      }
      
      // Find existing identity
      let identity = await UserIdentity.findByProviderAndProviderId('oauth2', providerId);
      let user;
      
      if (identity) {
        // User already exists, update identity
        user = identity.user;
        
        // Update credentials
        identity.credentials = {
          accessToken: access_token,
          refreshToken: refresh_token,
          expiresAt: expires_in ? new Date(Date.now() + expires_in * 1000) : null
        };
        
        // Update profile data
        identity.profile = userInfo;
        
        // Update login info
        await identity.updateLoginInfo();
      } else {
        // Check if user with this email exists
        user = await User.findOne({ email });
        
        if (user) {
          // User exists, link identity
          if (provider.accountLinking.enabled) {
            // Create new identity
            identity = await UserIdentity.createOrUpdate(
              user._id,
              'oauth2',
              providerId,
              userInfo,
              {
                accessToken: access_token,
                refreshToken: refresh_token,
                expiresAt: expires_in ? new Date(Date.now() + expires_in * 1000) : null
              },
              provider._id
            );
          } else {
            return res.redirect(`${FRONTEND_URL}/auth/error?error=account_linking_disabled`);
          }
        } else {
          // User doesn't exist, check auto-provisioning
          if (provider.autoProvision.enabled) {
            // Create new user
            user = new User({
              email,
              firstName,
              lastName,
              profileImage,
              role: 'user',
              status: 'active',
              isVerified: true,
              createdAt: new Date(),
              updatedAt: new Date()
            });
            
            await user.save();
            
            // Create identity
            identity = await UserIdentity.createOrUpdate(
              user._id,
              'oauth2',
              providerId,
              userInfo,
              {
                accessToken: access_token,
                refreshToken: refresh_token,
                expiresAt: expires_in ? new Date(Date.now() + expires_in * 1000) : null
              },
              provider._id
            );
            
            // Log user creation
            await AuditLog.create({
              action: 'user_created',
              status: 'success',
              user: user._id,
              resourceType: 'user',
              resourceId: user._id,
              description: `User created via SSO (${provider.name})`,
              metadata: {
                provider: provider.name,
                providerId: provider._id
              },
              createdAt: new Date()
            });
          } else {
            return res.redirect(`${FRONTEND_URL}/auth/error?error=auto_provisioning_disabled`);
          }
        }
      }
      
      // Update provider stats
      await provider.updateLoginStats(true);
      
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
        action: 'sso_login',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: `User logged in via SSO (${provider.name})`,
        metadata: {
          provider: provider.name,
          providerId: provider._id
        },
        createdAt: new Date()
      });
      
      // Redirect to frontend with token
      res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error('OAuth2 callback error:', error);
      res.redirect(`${FRONTEND_URL}/auth/error?error=server_error`);
    }
  },

  /**
   * Handle OIDC callback
   */
  async handleOIDCCallback(req, res) {
    try {
      const { code, state } = req.query;
      const { ssoProviderId, oidcState, oidcNonce } = req.session;
      
      // Validate state parameter
      if (!state || state !== oidcState) {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=invalid_state`);
      }
      
      // Find SSO provider
      const provider = await SSOProvider.findById(ssoProviderId);
      
      if (!provider || !provider.enabled || provider.type !== 'oidc') {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=invalid_provider`);
      }
      
      // Initialize OIDC client
      const issuer = await Issuer.discover(provider.oidcConfig.issuer);
      const client = new issuer.Client({
        client_id: provider.oidcConfig.clientId,
        client_secret: provider.oidcConfig.clientSecret,
        redirect_uris: [provider.callbackURL],
        response_types: ['code']
      });
      
      // Exchange code for tokens
      const tokenSet = await client.callback(
        provider.callbackURL,
        { code, state },
        { nonce: oidcNonce }
      );
      
      // Get user info
      const userInfo = await client.userinfo(tokenSet.access_token);
      
      // Extract user data using field mappings
      const providerId = userInfo[provider.oidcConfig.fieldMappings.id];
      const email = userInfo[provider.oidcConfig.fieldMappings.email];
      const firstName = userInfo[provider.oidcConfig.fieldMappings.firstName] || '';
      const lastName = userInfo[provider.oidcConfig.fieldMappings.lastName] || '';
      const profileImage = userInfo[provider.oidcConfig.fieldMappings.profileImage] || null;
      
      if (!providerId || !email) {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=missing_user_info`);
      }
      
      // Check domain restrictions
      if (!provider.isValidDomain(email)) {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=domain_not_allowed`);
      }
      
      // Find existing identity
      let identity = await UserIdentity.findByProviderAndProviderId('oidc', providerId);
      let user;
      
      if (identity) {
        // User already exists, update identity
        user = identity.user;
        
        // Update credentials
        identity.credentials = {
          accessToken: tokenSet.access_token,
          refreshToken: tokenSet.refresh_token,
          idToken: tokenSet.id_token,
          expiresAt: tokenSet.expires_at ? new Date(tokenSet.expires_at * 1000) : null
        };
        
        // Update profile data
        identity.profile = userInfo;
        
        // Update login info
        await identity.updateLoginInfo();
      } else {
        // Check if user with this email exists
        user = await User.findOne({ email });
        
        if (user) {
          // User exists, link identity
          if (provider.accountLinking.enabled) {
            // Create new identity
            identity = await UserIdentity.createOrUpdate(
              user._id,
              'oidc',
              providerId,
              userInfo,
              {
                accessToken: tokenSet.access_token,
                refreshToken: tokenSet.refresh_token,
                idToken: tokenSet.id_token,
                expiresAt: tokenSet.expires_at ? new Date(tokenSet.expires_at * 1000) : null
              },
              provider._id
            );
          } else {
            return res.redirect(`${FRONTEND_URL}/auth/error?error=account_linking_disabled`);
          }
        } else {
          // User doesn't exist, check auto-provisioning
          if (provider.autoProvision.enabled) {
            // Create new user
            user = new User({
              email,
              firstName,
              lastName,
              profileImage,
              role: 'user',
              status: 'active',
              isVerified: true,
              createdAt: new Date(),
              updatedAt: new Date()
            });
            
            await user.save();
            
            // Create identity
            identity = await UserIdentity.createOrUpdate(
              user._id,
              'oidc',
              providerId,
              userInfo,
              {
                accessToken: tokenSet.access_token,
                refreshToken: tokenSet.refresh_token,
                idToken: tokenSet.id_token,
                expiresAt: tokenSet.expires_at ? new Date(tokenSet.expires_at * 1000) : null
              },
              provider._id
            );
            
            // Log user creation
            await AuditLog.create({
              action: 'user_created',
              status: 'success',
              user: user._id,
              resourceType: 'user',
              resourceId: user._id,
              description: `User created via SSO (${provider.name})`,
              metadata: {
                provider: provider.name,
                providerId: provider._id
              },
              createdAt: new Date()
            });
          } else {
            return res.redirect(`${FRONTEND_URL}/auth/error?error=auto_provisioning_disabled`);
          }
        }
      }
      
      // Update provider stats
      await provider.updateLoginStats(true);
      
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
        action: 'sso_login',
        status: 'success',
        user: user._id,
        resourceType: 'user',
        resourceId: user._id,
        description: `User logged in via SSO (${provider.name})`,
        metadata: {
          provider: provider.name,
          providerId: provider._id
        },
        createdAt: new Date()
      });
      
      // Redirect to frontend with token
      res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error('OIDC callback error:', error);
      res.redirect(`${FRONTEND_URL}/auth/error?error=server_error`);
    }
  },

  /**
   * Handle SAML callback
   */
  async handleSAMLCallback(req, res) {
    try {
      const { ssoProviderId } = req.session;
      
      // Find SSO provider
      const provider = await SSOProvider.findById(ssoProviderId);
      
      if (!provider || !provider.enabled || provider.type !== 'saml') {
        return res.redirect(`${FRONTEND_URL}/auth/error?error=invalid_provider`);
      }
      
      // Initialize SAML service provider
      const sp = new saml.ServiceProvider({
        entity_id: provider.samlConfig.issuer,
        private_key: provider.samlConfig.privateKey,
        certificate: provider.samlConfig.cert,
        assert_endpoint: provider.callbackURL,
        sign_get_request: true,
        allow_unencrypted_assertion: true
      });
      
      // Initialize SAML identity provider
      const idp = new saml.IdentityProvider({
        sso_login_url: provider.samlConfig.entryPoint,
        sso_logout_url: provider.samlConfig.logoutUrl,
        certificates: [provider.samlConfig.cert]
      });
      
      // Parse SAML response
      const options = { request_body: req.body };
      
      sp.post_assert(idp, options, async (err, samlResponse) => {
        if (err) {
          console.error('SAML assertion error:', err);
          return res.redirect(`${FRONTEND_URL}/auth/error?error=saml_assertion_failed`);
        }
        
        // Extract user data using field mappings
        const providerId = samlResponse.user[provider.samlConfig.fieldMappings.id];
        const email = samlResponse.user[provider.samlConfig.fieldMappings.email];
        const firstName = samlResponse.user[provider.samlConfig.fieldMappings.firstName] || '';
        const lastName = samlResponse.user[provider.samlConfig.fieldMappings.lastName] || '';
        
        if (!providerId || !email) {
          return res.redirect(`${FRONTEND_URL}/auth/error?error=missing_user_info`);
        }
        
        // Check domain restrictions
        if (!provider.isValidDomain(email)) {
          return res.redirect(`${FRONTEND_URL}/auth/error?error=domain_not_allowed`);
        }
        
        // Find existing identity
        let identity = await UserIdentity.findByProviderAndProviderId('saml', providerId);
        let user;
        
        if (identity) {
          // User already exists, update identity
          user = identity.user;
          
          // Update profile data
          identity.profile = samlResponse.user;
          
          // Update login info
          await identity.updateLoginInfo();
        } else {
          // Check if user with this email exists
          user = await User.findOne({ email });
          
          if (user) {
            // User exists, link identity
            if (provider.accountLinking.enabled) {
              // Create new identity
              identity = await UserIdentity.createOrUpdate(
                user._id,
                'saml',
                providerId,
                samlResponse.user,
                {},
                provider._id
              );
            } else {
              return res.redirect(`${FRONTEND_URL}/auth/error?error=account_linking_disabled`);
            }
          } else {
            // User doesn't exist, check auto-provisioning
            if (provider.autoProvision.enabled) {
              // Create new user
              user = new User({
                email,
                firstName,
                lastName,
                role: 'user',
                status: 'active',
                isVerified: true,
                createdAt: new Date(),
                updatedAt: new Date()
              });
              
              await user.save();
              
              // Create identity
              identity = await UserIdentity.createOrUpdate(
                user._id,
                'saml',
                providerId,
                samlResponse.user,
                {},
                provider._id
              );
              
              // Log user creation
              await AuditLog.create({
                action: 'user_created',
                status: 'success',
                user: user._id,
                resourceType: 'user',
                resourceId: user._id,
                description: `User created via SSO (${provider.name})`,
                metadata: {
                  provider: provider.name,
                  providerId: provider._id
                },
                createdAt: new Date()
              });
            } else {
              return res.redirect(`${FRONTEND_URL}/auth/error?error=auto_provisioning_disabled`);
            }
          }
        }
        
        // Update provider stats
        await provider.updateLoginStats(true);
        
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
          action: 'sso_login',
          status: 'success',
          user: user._id,
          resourceType: 'user',
          resourceId: user._id,
          description: `User logged in via SSO (${provider.name})`,
          metadata: {
            provider: provider.name,
            providerId: provider._id
          },
          createdAt: new Date()
        });
        
        // Redirect to frontend with token
        res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}`);
      });
    } catch (error) {
      console.error('SAML callback error:', error);
      res.redirect(`${FRONTEND_URL}/auth/error?error=server_error`);
    }
  }
};

module.exports = ssoCallbackController;
