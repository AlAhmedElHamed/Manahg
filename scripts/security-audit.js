#!/usr/bin/env node

/**
 * Security Audit Script
 * Comprehensive security auditing and vulnerability assessment for CourseFunnels
 * 
 * Usage:
 * node scripts/security-audit.js [options]
 * 
 * Options:
 * --type <audit_type>      Audit type (basic, comprehensive, custom)
 * --output <format>        Output format (json, html, console)
 * --save                   Save audit report to file
 * --fix                    Attempt to fix identified issues
 * --severity <level>       Minimum severity level (low, medium, high, critical)
 */

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');
const mongoose = require('mongoose');
require('dotenv').config();

// Import security audit service
const securityService = require('../backend/services/securityAudit.service');

class SecurityAudit {
  constructor(options = {}) {
    this.options = {
      type: options.type || 'basic',
      output: options.output || 'console',
      save: options.save || false,
      fix: options.fix || false,
      severity: options.severity || 'medium',
      ...options
    };
    
    this.auditReport = {
      auditId: this.generateAuditId(),
      timestamp: new Date().toISOString(),
      auditType: this.options.type,
      systemInfo: this.getSystemInfo(),
      securityChecks: {},
      vulnerabilities: [],
      recommendations: [],
      summary: {}
    };
    
    this.severityLevels = {
      low: 1,
      medium: 2,
      high: 3,
      critical: 4
    };
  }

  generateAuditId() {
    return 'audit_' + crypto.randomBytes(8).toString('hex');
  }

  getSystemInfo() {
    return {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      pid: process.pid,
      environment: process.env.NODE_ENV || 'development'
    };
  }

  async runAudit() {
    console.log('🔒 Starting Security Audit...');
    console.log(`🔍 Running ${this.options.type} security audit`);
    console.log('=' .repeat(60));

    try {
      // Run security checks based on audit type
      switch (this.options.type) {
        case 'basic':
          await this.runBasicAudit();
          break;
        case 'comprehensive':
          await this.runComprehensiveAudit();
          break;
        case 'custom':
          await this.runCustomAudit();
          break;
        default:
          throw new Error(`Unknown audit type: ${this.options.type}`);
      }

      // Generate summary
      this.generateSummary();

      // Output results
      await this.outputResults();

      // Save results if requested
      if (this.options.save) {
        await this.saveResults();
      }

      // Attempt fixes if requested
      if (this.options.fix) {
        await this.attemptFixes();
      }

    } catch (error) {
      console.error('❌ Security audit failed:', error.message);
      process.exit(1);
    }
  }

  async runBasicAudit() {
    const checks = [
      'environmentVariables',
      'dependencies',
      'filePermissions',
      'basicConfiguration'
    ];

    for (const check of checks) {
      await this.runSecurityCheck(check);
    }
  }

  async runComprehensiveAudit() {
    const checks = [
      'environmentVariables',
      'dependencies',
      'filePermissions',
      'basicConfiguration',
      'authenticationSecurity',
      'databaseSecurity',
      'apiSecurity',
      'inputValidation',
      'encryptionCheck',
      'accessControl',
      'loggingSecurity',
      'networkSecurity'
    ];

    for (const check of checks) {
      await this.runSecurityCheck(check);
    }
  }

  async runCustomAudit() {
    // Custom audit based on specific requirements
    const customChecks = this.options.checks || ['dependencies', 'basicConfiguration'];
    
    for (const check of customChecks) {
      await this.runSecurityCheck(check);
    }
  }

  async runSecurityCheck(checkType) {
    console.log(`\n🔍 Running ${checkType} check...`);
    
    try {
      let result;
      switch (checkType) {
        case 'environmentVariables':
          result = await this.checkEnvironmentVariables();
          break;
        case 'dependencies':
          result = await this.checkDependencies();
          break;
        case 'filePermissions':
          result = await this.checkFilePermissions();
          break;
        case 'basicConfiguration':
          result = await this.checkBasicConfiguration();
          break;
        case 'authenticationSecurity':
          result = await this.checkAuthenticationSecurity();
          break;
        case 'databaseSecurity':
          result = await this.checkDatabaseSecurity();
          break;
        case 'apiSecurity':
          result = await this.checkApiSecurity();
          break;
        case 'inputValidation':
          result = await this.checkInputValidation();
          break;
        case 'encryptionCheck':
          result = await this.checkEncryption();
          break;
        case 'accessControl':
          result = await this.checkAccessControl();
          break;
        case 'loggingSecurity':
          result = await this.checkLoggingSecurity();
          break;
        case 'networkSecurity':
          result = await this.checkNetworkSecurity();
          break;
        default:
          throw new Error(`Unknown security check: ${checkType}`);
      }
      
      this.auditReport.securityChecks[checkType] = result;
      
      // Add vulnerabilities and recommendations
      if (result.vulnerabilities) {
        this.auditReport.vulnerabilities.push(...result.vulnerabilities);
      }
      if (result.recommendations) {
        this.auditReport.recommendations.push(...result.recommendations);
      }
      
      console.log(`✅ ${checkType} check completed`);
      
    } catch (error) {
      console.error(`❌ ${checkType} check failed:`, error.message);
      this.auditReport.securityChecks[checkType] = {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkEnvironmentVariables() {
    const vulnerabilities = [];
    const recommendations = [];
    const issues = [];

    // Check for sensitive data in environment variables
    const sensitivePatterns = [
      /password/i,
      /secret/i,
      /key/i,
      /token/i,
      /api[_-]?key/i
    ];

    const envVars = Object.keys(process.env);
    const sensitiveVars = [];

    envVars.forEach(varName => {
      if (sensitivePatterns.some(pattern => pattern.test(varName))) {
        sensitiveVars.push(varName);
        
        // Check if the value looks like it might be exposed
        const value = process.env[varName];
        if (value && (value.length < 10 || value === 'password' || value === 'secret')) {
          vulnerabilities.push({
            type: 'weak_credentials',
            severity: 'high',
            description: `Weak or default value for environment variable: ${varName}`,
            location: 'Environment Variables',
            recommendation: `Use a strong, unique value for ${varName}`
          });
        }
      }
    });

    // Check for missing critical environment variables
    const requiredVars = ['JWT_SECRET', 'MONGODB_URI', 'NODE_ENV'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    missingVars.forEach(varName => {
      vulnerabilities.push({
        type: 'missing_configuration',
        severity: 'critical',
        description: `Missing required environment variable: ${varName}`,
        location: 'Environment Variables',
        recommendation: `Set the ${varName} environment variable`
      });
    });

    // Check NODE_ENV setting
    if (process.env.NODE_ENV === 'development' && this.isProductionEnvironment()) {
      vulnerabilities.push({
        type: 'insecure_configuration',
        severity: 'high',
        description: 'NODE_ENV set to development in production environment',
        location: 'Environment Variables',
        recommendation: 'Set NODE_ENV to production in production environments'
      });
    }

    return {
      status: vulnerabilities.length === 0 ? 'passed' : 'failed',
      timestamp: new Date().toISOString(),
      details: {
        sensitiveVarsFound: sensitiveVars.length,
        missingRequiredVars: missingVars,
        nodeEnv: process.env.NODE_ENV
      },
      vulnerabilities,
      recommendations
    };
  }

  async checkDependencies() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Read package.json
      const packageJsonPath = path.join(process.cwd(), 'backend', 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      
      // Check for known vulnerable packages (simplified check)
      const knownVulnerablePackages = {
        'lodash': { versions: ['<4.17.21'], severity: 'high' },
        'moment': { versions: ['<2.29.4'], severity: 'medium' },
        'axios': { versions: ['<0.21.2'], severity: 'high' }
      };

      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
      
      Object.entries(dependencies).forEach(([packageName, version]) => {
        if (knownVulnerablePackages[packageName]) {
          const vulnInfo = knownVulnerablePackages[packageName];
          vulnerabilities.push({
            type: 'vulnerable_dependency',
            severity: vulnInfo.severity,
            description: `Potentially vulnerable package: ${packageName}@${version}`,
            location: 'package.json',
            recommendation: `Update ${packageName} to a secure version`
          });
        }
      });

      // Check for outdated packages (simplified)
      const outdatedPackages = [];
      
      // Try to run npm audit if available
      try {
        const auditResult = execSync('npm audit --json', { 
          cwd: path.join(process.cwd(), 'backend'),
          encoding: 'utf8',
          timeout: 30000
        });
        
        const audit = JSON.parse(auditResult);
        if (audit.vulnerabilities) {
          Object.entries(audit.vulnerabilities).forEach(([packageName, vulnData]) => {
            vulnerabilities.push({
              type: 'npm_audit_vulnerability',
              severity: vulnData.severity || 'medium',
              description: `NPM audit found vulnerability in ${packageName}`,
              location: 'Dependencies',
              recommendation: vulnData.fixAvailable ? 'Run npm audit fix' : 'Update package manually'
            });
          });
        }
      } catch (auditError) {
        // NPM audit failed, continue with other checks
        console.log('  ⚠️  NPM audit not available or failed');
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          totalDependencies: Object.keys(dependencies).length,
          vulnerablePackages: vulnerabilities.length
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkFilePermissions() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check critical file permissions
      const criticalFiles = [
        '.env',
        'backend/.env',
        'backend/package.json',
        'backend/app.js'
      ];

      for (const filePath of criticalFiles) {
        try {
          const fullPath = path.join(process.cwd(), filePath);
          const stats = await fs.stat(fullPath);
          const mode = stats.mode;
          
          // Check if file is world-readable (simplified check)
          if (mode & 0o004) {
            vulnerabilities.push({
              type: 'insecure_file_permissions',
              severity: 'medium',
              description: `File ${filePath} is world-readable`,
              location: filePath,
              recommendation: `Restrict permissions for ${filePath}`
            });
          }
          
          // Check if sensitive files are world-writable
          if ((mode & 0o002) && (filePath.includes('.env') || filePath.includes('package.json'))) {
            vulnerabilities.push({
              type: 'insecure_file_permissions',
              severity: 'high',
              description: `Sensitive file ${filePath} is world-writable`,
              location: filePath,
              recommendation: `Remove write permissions for others on ${filePath}`
            });
          }
          
        } catch (fileError) {
          // File doesn't exist or can't be accessed
          if (filePath.includes('.env')) {
            recommendations.push({
              type: 'missing_file',
              description: `Environment file ${filePath} not found`,
              recommendation: 'Ensure environment files are properly configured'
            });
          }
        }
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          filesChecked: criticalFiles.length,
          permissionIssues: vulnerabilities.length
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkBasicConfiguration() {
    const vulnerabilities = [];
    const recommendations = [];

    // Check JWT secret strength
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret) {
      if (jwtSecret.length < 32) {
        vulnerabilities.push({
          type: 'weak_jwt_secret',
          severity: 'high',
          description: 'JWT secret is too short (less than 32 characters)',
          location: 'JWT Configuration',
          recommendation: 'Use a JWT secret with at least 32 characters'
        });
      }
      
      if (jwtSecret === 'your-secret-key' || jwtSecret === 'secret') {
        vulnerabilities.push({
          type: 'default_jwt_secret',
          severity: 'critical',
          description: 'JWT secret is using a default or common value',
          location: 'JWT Configuration',
          recommendation: 'Generate a strong, unique JWT secret'
        });
      }
    }

    // Check database connection security
    const mongoUri = process.env.MONGODB_URI;
    if (mongoUri) {
      if (mongoUri.includes('localhost') && this.isProductionEnvironment()) {
        vulnerabilities.push({
          type: 'insecure_database_config',
          severity: 'medium',
          description: 'Using localhost database connection in production',
          location: 'Database Configuration',
          recommendation: 'Use a secure, remote database connection in production'
        });
      }
      
      if (!mongoUri.includes('ssl=true') && this.isProductionEnvironment()) {
        recommendations.push({
          type: 'database_ssl',
          description: 'Database connection may not be using SSL',
          recommendation: 'Enable SSL for database connections in production'
        });
      }
    }

    return {
      status: vulnerabilities.length === 0 ? 'passed' : 'failed',
      timestamp: new Date().toISOString(),
      details: {
        jwtSecretConfigured: !!jwtSecret,
        databaseConfigured: !!mongoUri
      },
      vulnerabilities,
      recommendations
    };
  }

  async checkAuthenticationSecurity() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check authentication middleware
      const authMiddlewarePath = path.join(process.cwd(), 'backend', 'middleware', 'auth.js');
      const authCode = await fs.readFile(authMiddlewarePath, 'utf8');
      
      // Check for common authentication issues
      if (!authCode.includes('jwt.verify')) {
        vulnerabilities.push({
          type: 'missing_jwt_verification',
          severity: 'critical',
          description: 'JWT verification not found in authentication middleware',
          location: 'Authentication Middleware',
          recommendation: 'Implement proper JWT token verification'
        });
      }
      
      if (!authCode.includes('Bearer')) {
        recommendations.push({
          type: 'bearer_token',
          description: 'Bearer token pattern not found',
          recommendation: 'Ensure proper Bearer token handling'
        });
      }

      // Check for rate limiting
      const rateLimitPath = path.join(process.cwd(), 'backend', 'middleware');
      const middlewareFiles = await fs.readdir(rateLimitPath);
      const hasRateLimit = middlewareFiles.some(file => file.includes('rateLimit') || file.includes('rate-limit'));
      
      if (!hasRateLimit) {
        vulnerabilities.push({
          type: 'missing_rate_limiting',
          severity: 'medium',
          description: 'Rate limiting middleware not found',
          location: 'Middleware',
          recommendation: 'Implement rate limiting to prevent brute force attacks'
        });
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          authMiddlewareExists: true,
          rateLimitingFound: hasRateLimit
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkDatabaseSecurity() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Connect to database for security checks
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coursefunnels', {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });

      // Check database connection security
      const db = mongoose.connection.db;
      
      // Check for default database name
      if (db.databaseName === 'test' || db.databaseName === 'admin') {
        vulnerabilities.push({
          type: 'insecure_database_name',
          severity: 'medium',
          description: `Using default database name: ${db.databaseName}`,
          location: 'Database Configuration',
          recommendation: 'Use a specific database name for your application'
        });
      }

      // Check for proper indexing on sensitive fields
      const collections = await db.listCollections().toArray();
      for (const collection of collections) {
        if (collection.name === 'users') {
          const indexes = await db.collection('users').indexes();
          const hasEmailIndex = indexes.some(index => index.key && index.key.email);
          
          if (!hasEmailIndex) {
            recommendations.push({
              type: 'missing_index',
              description: 'Email field in users collection is not indexed',
              recommendation: 'Add index on email field for better performance and security'
            });
          }
        }
      }

      await mongoose.disconnect();

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          databaseName: db.databaseName,
          collectionsChecked: collections.length
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkApiSecurity() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check app.js for security middleware
      const appPath = path.join(process.cwd(), 'backend', 'app.js');
      const appCode = await fs.readFile(appPath, 'utf8');
      
      // Check for helmet middleware
      if (!appCode.includes('helmet')) {
        vulnerabilities.push({
          type: 'missing_security_headers',
          severity: 'medium',
          description: 'Helmet middleware not found - missing security headers',
          location: 'Express Configuration',
          recommendation: 'Add helmet middleware for security headers'
        });
      }
      
      // Check for CORS configuration
      if (!appCode.includes('cors')) {
        vulnerabilities.push({
          type: 'missing_cors',
          severity: 'medium',
          description: 'CORS middleware not found',
          location: 'Express Configuration',
          recommendation: 'Configure CORS properly to prevent cross-origin attacks'
        });
      }
      
      // Check for body parser limits
      if (!appCode.includes('limit')) {
        recommendations.push({
          type: 'body_parser_limits',
          description: 'Body parser limits not configured',
          recommendation: 'Set appropriate limits for request body size'
        });
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          helmetFound: appCode.includes('helmet'),
          corsFound: appCode.includes('cors')
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkInputValidation() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check for validation middleware
      const middlewarePath = path.join(process.cwd(), 'backend', 'middleware');
      const middlewareFiles = await fs.readdir(middlewarePath);
      
      const hasValidation = middlewareFiles.some(file => 
        file.includes('validation') || file.includes('validate')
      );
      
      if (!hasValidation) {
        vulnerabilities.push({
          type: 'missing_input_validation',
          severity: 'high',
          description: 'Input validation middleware not found',
          location: 'Middleware',
          recommendation: 'Implement input validation to prevent injection attacks'
        });
      }

      // Check models for validation
      const modelsPath = path.join(process.cwd(), 'backend', 'models');
      const modelFiles = await fs.readdir(modelsPath);
      
      for (const modelFile of modelFiles.slice(0, 3)) { // Check first 3 models
        const modelPath = path.join(modelsPath, modelFile);
        const modelCode = await fs.readFile(modelPath, 'utf8');
        
        if (!modelCode.includes('required:') && !modelCode.includes('validate:')) {
          recommendations.push({
            type: 'model_validation',
            description: `Model ${modelFile} may lack proper validation`,
            recommendation: 'Add validation rules to model schemas'
          });
        }
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          validationMiddlewareFound: hasValidation,
          modelsChecked: Math.min(modelFiles.length, 3)
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkEncryption() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check for bcrypt usage in user model
      const userModelPath = path.join(process.cwd(), 'backend', 'models', 'user.model.js');
      const userModelCode = await fs.readFile(userModelPath, 'utf8');
      
      if (!userModelCode.includes('bcrypt')) {
        vulnerabilities.push({
          type: 'missing_password_hashing',
          severity: 'critical',
          description: 'Password hashing not found in user model',
          location: 'User Model',
          recommendation: 'Implement bcrypt for password hashing'
        });
      }
      
      // Check for HTTPS enforcement
      const appPath = path.join(process.cwd(), 'backend', 'app.js');
      const appCode = await fs.readFile(appPath, 'utf8');
      
      if (!appCode.includes('https') && this.isProductionEnvironment()) {
        vulnerabilities.push({
          type: 'missing_https_enforcement',
          severity: 'high',
          description: 'HTTPS enforcement not found in production',
          location: 'Express Configuration',
          recommendation: 'Enforce HTTPS in production environment'
        });
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          passwordHashingFound: userModelCode.includes('bcrypt'),
          httpsEnforcement: appCode.includes('https')
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkAccessControl() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check for role-based access control
      const middlewarePath = path.join(process.cwd(), 'backend', 'middleware');
      const middlewareFiles = await fs.readdir(middlewarePath);
      
      const hasRoleAuth = middlewareFiles.some(file => 
        file.includes('role') || file.includes('auth')
      );
      
      if (!hasRoleAuth) {
        vulnerabilities.push({
          type: 'missing_access_control',
          severity: 'high',
          description: 'Role-based access control middleware not found',
          location: 'Middleware',
          recommendation: 'Implement role-based access control'
        });
      }

      // Check routes for authentication
      const routesPath = path.join(process.cwd(), 'backend', 'routes');
      const routeFiles = await fs.readdir(routesPath);
      
      let unprotectedRoutes = 0;
      for (const routeFile of routeFiles.slice(0, 3)) { // Check first 3 route files
        const routePath = path.join(routesPath, routeFile);
        const routeCode = await fs.readFile(routePath, 'utf8');
        
        if (!routeCode.includes('auth') && !routeFile.includes('auth')) {
          unprotectedRoutes++;
        }
      }
      
      if (unprotectedRoutes > 0) {
        recommendations.push({
          type: 'route_protection',
          description: `${unprotectedRoutes} route files may lack authentication`,
          recommendation: 'Ensure all sensitive routes are protected with authentication'
        });
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          roleAuthFound: hasRoleAuth,
          routesChecked: Math.min(routeFiles.length, 3),
          unprotectedRoutes
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkLoggingSecurity() {
    const vulnerabilities = [];
    const recommendations = [];

    try {
      // Check for logging configuration
      const loggerPath = path.join(process.cwd(), 'backend', 'utils', 'logger.js');
      const loggerCode = await fs.readFile(loggerPath, 'utf8');
      
      if (!loggerCode.includes('winston') && !loggerCode.includes('console.log')) {
        vulnerabilities.push({
          type: 'missing_logging',
          severity: 'medium',
          description: 'Proper logging configuration not found',
          location: 'Logging Configuration',
          recommendation: 'Implement comprehensive logging for security monitoring'
        });
      }
      
      // Check for sensitive data in logs
      if (loggerCode.includes('password') || loggerCode.includes('secret')) {
        vulnerabilities.push({
          type: 'sensitive_data_logging',
          severity: 'high',
          description: 'Potential sensitive data logging detected',
          location: 'Logger Configuration',
          recommendation: 'Ensure sensitive data is not logged'
        });
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          loggingConfigured: true,
          winstonFound: loggerCode.includes('winston')
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkNetworkSecurity() {
    const vulnerabilities = [];
    const recommendations = [];

    // Check for security headers
    const securityHeaders = [
      'X-Content-Type-Options',
      'X-Frame-Options',
      'X-XSS-Protection',
      'Strict-Transport-Security'
    ];

    try {
      const appPath = path.join(process.cwd(), 'backend', 'app.js');
      const appCode = await fs.readFile(appPath, 'utf8');
      
      securityHeaders.forEach(header => {
        if (!appCode.includes(header) && !appCode.includes('helmet')) {
          recommendations.push({
            type: 'missing_security_header',
            description: `Security header ${header} not configured`,
            recommendation: `Configure ${header} header for better security`
          });
        }
      });

      // Check for proper error handling
      if (!appCode.includes('error') || !appCode.includes('catch')) {
        vulnerabilities.push({
          type: 'insufficient_error_handling',
          severity: 'medium',
          description: 'Insufficient error handling may expose sensitive information',
          location: 'Express Configuration',
          recommendation: 'Implement comprehensive error handling'
        });
      }

      return {
        status: vulnerabilities.length === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        details: {
          securityHeadersChecked: securityHeaders.length,
          errorHandlingFound: appCode.includes('error')
        },
        vulnerabilities,
        recommendations
      };
      
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  isProductionEnvironment() {
    return process.env.NODE_ENV === 'production' || 
           process.env.ENVIRONMENT === 'production' ||
           process.env.ENV === 'prod';
  }

  generateSummary() {
    const totalChecks = Object.keys(this.auditReport.securityChecks).length;
    const passedChecks = Object.values(this.auditReport.securityChecks)
      .filter(check => check.status === 'passed').length;
    const failedChecks = Object.values(this.auditReport.securityChecks)
      .filter(check => check.status === 'failed').length;
    const errorChecks = Object.values(this.auditReport.securityChecks)
      .filter(check => check.status === 'error').length;

    const vulnerabilitiesBySeverity = {
      critical: this.auditReport.vulnerabilities.filter(v => v.severity === 'critical').length,
      high: this.auditReport.vulnerabilities.filter(v => v.severity === 'high').length,
      medium: this.auditReport.vulnerabilities.filter(v => v.severity === 'medium').length,
      low: this.auditReport.vulnerabilities.filter(v => v.severity === 'low').length
    };

    const securityScore = Math.round((passedChecks / totalChecks) * 100);
    
    this.auditReport.summary = {
      securityScore,
      totalChecks,
      passedChecks,
      failedChecks,
      errorChecks,
      totalVulnerabilities: this.auditReport.vulnerabilities.length,
      vulnerabilitiesBySeverity,
      totalRecommendations: this.auditReport.recommendations.length,
      riskLevel: this.calculateRiskLevel(vulnerabilitiesBySeverity)
    };
  }

  calculateRiskLevel(vulnerabilities) {
    if (vulnerabilities.critical > 0) return 'Critical';
    if (vulnerabilities.high > 2) return 'High';
    if (vulnerabilities.high > 0 || vulnerabilities.medium > 3) return 'Medium';
    if (vulnerabilities.medium > 0 || vulnerabilities.low > 5) return 'Low';
    return 'Minimal';
  }

  async outputResults() {
    switch (this.options.output) {
      case 'json':
        console.log(JSON.stringify(this.auditReport, null, 2));
        break;
      case 'html':
        console.log(this.formatHTML());
        break;
      default:
        this.formatConsole();
    }
  }

  formatConsole() {
    console.log('\n' + '='.repeat(60));
    console.log('🔒 SECURITY AUDIT REPORT');
    console.log('='.repeat(60));
    
    console.log(`\n🎯 Security Score: ${this.auditReport.summary.securityScore}/100`);
    console.log(`⚠️  Risk Level: ${this.auditReport.summary.riskLevel}`);
    console.log(`✅ Passed Checks: ${this.auditReport.summary.passedChecks}/${this.auditReport.summary.totalChecks}`);
    console.log(`❌ Failed Checks: ${this.auditReport.summary.failedChecks}`);
    console.log(`🔍 Total Vulnerabilities: ${this.auditReport.summary.totalVulnerabilities}`);
    
    // Vulnerabilities by severity
    const vuln = this.auditReport.summary.vulnerabilitiesBySeverity;
    console.log(`\n📊 Vulnerabilities by Severity:`);
    console.log(`   🔴 Critical: ${vuln.critical}`);
    console.log(`   🟠 High: ${vuln.high}`);
    console.log(`   🟡 Medium: ${vuln.medium}`);
    console.log(`   🟢 Low: ${vuln.low}`);
    
    // Show critical and high vulnerabilities
    const criticalVulns = this.auditReport.vulnerabilities
      .filter(v => v.severity === 'critical' || v.severity === 'high');
    
    if (criticalVulns.length > 0) {
      console.log(`\n🚨 CRITICAL & HIGH SEVERITY VULNERABILITIES:`);
      criticalVulns.forEach((vuln, index) => {
        console.log(`\n${index + 1}. ${vuln.description}`);
        console.log(`   Severity: ${vuln.severity.toUpperCase()}`);
        console.log(`   Location: ${vuln.location}`);
        console.log(`   Recommendation: ${vuln.recommendation}`);
      });
    }
    
    // Show top recommendations
    if (this.auditReport.recommendations.length > 0) {
      console.log(`\n💡 TOP RECOMMENDATIONS:`);
      this.auditReport.recommendations.slice(0, 5).forEach((rec, index) => {
        console.log(`${index + 1}. ${rec.recommendation}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
  }

  formatHTML() {
    // Basic HTML report format
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Security Audit Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #f4f4f4; padding: 20px; border-radius: 5px; }
        .vulnerability { margin: 10px 0; padding: 10px; border-left: 4px solid #ff6b6b; }
        .critical { border-left-color: #ff3838; }
        .high { border-left-color: #ff6b6b; }
        .medium { border-left-color: #ffa726; }
        .low { border-left-color: #66bb6a; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Security Audit Report</h1>
        <p>Audit ID: ${this.auditReport.auditId}</p>
        <p>Timestamp: ${this.auditReport.timestamp}</p>
        <p>Security Score: ${this.auditReport.summary.securityScore}/100</p>
        <p>Risk Level: ${this.auditReport.summary.riskLevel}</p>
    </div>
    
    <h2>Vulnerabilities</h2>
    ${this.auditReport.vulnerabilities.map(vuln => `
        <div class="vulnerability ${vuln.severity}">
            <h3>${vuln.description}</h3>
            <p><strong>Severity:</strong> ${vuln.severity}</p>
            <p><strong>Location:</strong> ${vuln.location}</p>
            <p><strong>Recommendation:</strong> ${vuln.recommendation}</p>
        </div>
    `).join('')}
    
    <h2>Recommendations</h2>
    <ul>
        ${this.auditReport.recommendations.map(rec => `<li>${rec.recommendation}</li>`).join('')}
    </ul>
</body>
</html>`;
  }

  async saveResults() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `security-audit-${timestamp}.json`;
    const filepath = path.join(__dirname, '..', 'logs', filename);
    
    try {
      // Ensure logs directory exists
      await fs.mkdir(path.dirname(filepath), { recursive: true });
      
      // Save results
      await fs.writeFile(filepath, JSON.stringify(this.auditReport, null, 2));
      console.log(`\n💾 Audit report saved to: ${filepath}`);
      
      // Also save HTML report if requested
      if (this.options.output === 'html') {
        const htmlFilename = `security-audit-${timestamp}.html`;
        const htmlFilepath = path.join(__dirname, '..', 'logs', htmlFilename);
        await fs.writeFile(htmlFilepath, this.formatHTML());
        console.log(`💾 HTML report saved to: ${htmlFilepath}`);
      }
      
    } catch (error) {
      console.error(`❌ Failed to save audit report: ${error.message}`);
    }
  }

  async attemptFixes() {
    console.log('\n🔧 ATTEMPTING AUTOMATIC FIXES...');
    console.log('='.repeat(60));
    
    let fixesApplied = 0;
    
    for (const vulnerability of this.auditReport.vulnerabilities) {
      if (this.canAutoFix(vulnerability)) {
        try {
          await this.applyFix(vulnerability);
          console.log(`✅ Fixed: ${vulnerability.description}`);
          fixesApplied++;
        } catch (error) {
          console.log(`❌ Failed to fix: ${vulnerability.description} - ${error.message}`);
        }
      } else {
        console.log(`⚠️  Manual fix required: ${vulnerability.description}`);
      }
    }
    
    console.log(`\n🎯 Fixes applied: ${fixesApplied}/${this.auditReport.vulnerabilities.length}`);
  }

  canAutoFix(vulnerability) {
    // Only attempt to fix low-risk, file-based issues
    return vulnerability.severity === 'low' && 
           vulnerability.type === 'insecure_file_permissions';
  }

  async applyFix(vulnerability) {
    switch (vulnerability.type) {
      case 'insecure_file_permissions':
        // This would require platform-specific implementation
        throw new Error('File permission fixes require manual intervention');
      default:
        throw new Error('No automatic fix available');
    }
  }
}

// CLI handling
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--type':
        options.type = args[++i];
        break;
      case '--output':
        options.output = args[++i];
        break;
      case '--save':
        options.save = true;
        break;
      case '--fix':
        options.fix = true;
        break;
      case '--severity':
        options.severity = args[++i];
        break;
      case '--help':
        console.log(`
Security Audit Tool

Usage: node scripts/security-audit.js [options]

Options:
  --type <type>        Audit type (basic, comprehensive, custom)
  --output <format>    Output format (console, json, html)
  --save               Save audit report to file
  --fix                Attempt to fix identified issues
  --severity <level>   Minimum severity level (low, medium, high, critical)
  --help               Show this help message
`);
        process.exit(0);
    }
  }
  
  const audit = new SecurityAudit(options);
  audit.runAudit().catch(error => {
    console.error('❌ Security audit failed:', error);
    process.exit(1);
  });
}

module.exports = SecurityAudit;