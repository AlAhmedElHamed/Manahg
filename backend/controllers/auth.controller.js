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
const JWT_EXPIRATION = process.env.JWT_EXPconst authController = mockData.auth_controller_authController;ing SSO authentication', error: error.message });
    }
  }
};

module.exports = authController;
