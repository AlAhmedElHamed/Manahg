/**
 * Global configuration settings for CourseFunnels platform
 */

require('dotenv').config();

module.exports = {
  // Server configuration
  server: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret',
    jwtExpiration: '24h',
  },
  
  // Database configuration
  database: {
    mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels',
    postgresURI: process.env.POSTGRES_URI || 'postgres://postgres:postgres@localhost:5432/coursefunnels',
  },
  
  // Email configuration
  email: {
    from: process.env.EMAIL_FROM || 'noreply@coursefunnels.com',
    sendgridKey: process.env.SENDGRID_API_KEY,
  },
  
  // AWS configuration
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1',
    s3Bucket: process.env.AWS_S3_BUCKET || 'coursefunnels-uploads',
  },
  
  // OAuth providers
  oauth: {
    google: {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
    },
    facebook: {
      clientID: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      callbackURL: process.env.FACEBOOK_CALLBACK_URL || '/api/auth/facebook/callback',
    },
  },
  
  // LTI configuration
  lti: {
    keyId: process.env.LTI_KEY_ID || 'coursefunnels_lti_key',
    issuer: process.env.LTI_ISSUER || 'https://coursefunnels.com',
    tokenLifetime: 3600,
  },
  
  // Blockchain configuration for certificates
  blockchain: {
    networkUrl: process.env.BLOCKCHAIN_NETWORK_URL || 'https://polygon-mumbai.infura.io/v3/your-infura-key',
    contractAddress: process.env.CERTIFICATE_CONTRACT_ADDRESS,
    privateKey: process.env.BLOCKCHAIN_PRIVATE_KEY,
  },
  
  // AI services configuration
  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY,
    defaultModel: 'gpt-4',
  },
  
  // Redis configuration for caching and rate limiting
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
  },
  
  // Payment gateways
  payment: {
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    },
    paypal: {
      clientId: process.env.PAYPAL_CLIENT_ID,
      clientSecret: process.env.PAYPAL_CLIENT_SECRET,
      environment: process.env.PAYPAL_ENVIRONMENT || 'sandbox',
    },
  },
  
  // Media storage and processing
  media: {
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
    maxFileSize: process.env.MAX_FILE_SIZE || 50 * 1024 * 1024, // 50MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'video/mp4'],
  },
  
  // Live sessions configuration
  liveSessions: {
    apiKey: process.env.LIVE_SESSION_API_KEY,
    maxParticipants: 100,
    defaultDuration: 60, // minutes
  }
};
