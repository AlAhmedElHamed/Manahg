/**
 * CourseFunnels Test Configuration
 * 
 * Central configuration for all test types across the platform.
 * This file provides settings for:
 * - Unit tests (Jest)
 * - Integration tests (Mocha)
 * - End-to-end tests (Cypress)
 * - Performance tests (Artillery)
 * - Security tests
 * 
 * Configuration can be overridden by environment variables or command line arguments.
 */

const path = require('path');

// Base paths
const rootDir = path.resolve(__dirname, '..');
const testDir = path.resolve(__dirname);
const logsDir = path.resolve(rootDir, 'logs', 'tests');
const reportsDir = path.resolve(rootDir, 'reports');
const coverageDir = path.resolve(rootDir, 'coverage');

// Environment-specific configurations
const environments = {
  development: {
    apiBaseUrl: 'http://localhost:3000/api',
    frontendUrl: 'http://localhost:3001',
    dbUri: 'mongodb://localhost:27017/coursefunnels_test',
    logLevel: 'debug'
  },
  staging: {
    apiBaseUrl: 'https://staging-api.coursefunnels.com',
    frontendUrl: 'https://staging.coursefunnels.com',
    dbUri: 'mongodb://db-server:27017/coursefunnels_test',
    logLevel: 'info'
  },
  production: {
    apiBaseUrl: 'https://api.coursefunnels.com',
    frontendUrl: 'https://coursefunnels.com',
    dbUri: 'mongodb://production-db:27017/coursefunnels_test',
    logLevel: 'warn'
  },
  ci: {
    apiBaseUrl: 'http://api:3000/api',
    frontendUrl: 'http://frontend:3001',
    dbUri: 'mongodb://mongodb:27017/coursefunnels_test',
    logLevel: 'info'
  }
};

// Test types configuration
const testTypes = {
  unit: {
    dir: path.resolve(testDir, 'unit'),
    command: 'npx jest',
    pattern: '.spec.js',
    config: {
      setupFiles: [path.resolve(testDir, 'unit/setup.js')],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1'
      },
      coverageDirectory: path.resolve(coverageDir, 'unit'),
      coverageReporters: ['json', 'lcov', 'text', 'clover'],
      reporters: [
        'default',
        ['jest-junit', {
          outputDirectory: reportsDir,
          outputName: 'unit-test-results.xml'
        }]
      ]
    }
  },
  integration: {
    dir: path.resolve(testDir, 'integration'),
    command: 'npx mocha',
    pattern: '.test.js',
    config: {
      timeout: 60000,
      exit: true,
      reporter: 'spec',
      reporterOptions: {
        reportDir: reportsDir,
        reportFilename: 'integration-test-results'
      }
    }
  },
  e2e: {
    dir: path.resolve(testDir, 'e2e'),
    command: 'npx cypress run',
    pattern: '.cy.js',
    config: {
      baseUrl: environments[process.env.NODE_ENV || 'development'].frontendUrl,
      screenshotsFolder: path.resolve(reportsDir, 'screenshots'),
      videosFolder: path.resolve(reportsDir, 'videos'),
      videoUploadOnPass: false,
      defaultCommandTimeout: 10000,
      viewportWidth: 1280,
      viewportHeight: 720
    }
  },
  performance: {
    dir: path.resolve(testDir, 'performance'),
    command: 'npx artillery run',
    pattern: '.perf.yaml',
    config: {
      environment: process.env.NODE_ENV || 'development',
      outputDir: path.resolve(reportsDir, 'performance'),
      phases: [
        { duration: 60, arrivalRate: 5, name: 'Warm up' },
        { duration: 120, arrivalRate: 10, rampTo: 50, name: 'Ramp up load' },
        { duration: 300, arrivalRate: 50, name: 'Sustained load' }
      ]
    }
  },
  security: {
    dir: path.resolve(testDir, 'security'),
    command: 'npx zap-cli quick-scan',
    pattern: '.sec.js',
    config: {
      targetUrl: environments[process.env.NODE_ENV || 'development'].frontendUrl,
      reportPath: path.resolve(reportsDir, 'security'),
      alertThreshold: 'Medium'
    }
  }
};

// User credentials for testing
const testUsers = {
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@test.com',
    password: process.env.ADMIN_PASSWORD || 'adminPassword123!'
  },
  schoolAdmin: {
    email: process.env.SCHOOL_ADMIN_EMAIL || 'school-admin@test.com',
    password: process.env.SCHOOL_ADMIN_PASSWORD || 'schoolAdminPassword123!'
  },
  teacher: {
    email: process.env.TEACHER_EMAIL || 'teacher@test.com',
    password: process.env.TEACHER_PASSWORD || 'teacherPassword123!'
  },
  student: {
    email: process.env.STUDENT_EMAIL || 'student@test.com',
    password: process.env.STUDENT_PASSWORD || 'studentPassword123!'
  }
};

// Seed data configuration
const seedData = {
  schoolCount: 2,
  coursesPerSchool: 3,
  teachersPerSchool: 5,
  studentsPerSchool: 20,
  enrollmentsPerStudent: 2
};

// Browser configurations for cross-browser testing
const browserConfigs = [
  { name: 'chrome', version: 'latest', platform: 'Windows 10' },
  { name: 'firefox', version: 'latest', platform: 'Windows 10' },
  { name: 'safari', version: 'latest', platform: 'macOS 10.15' },
  { name: 'edge', version: 'latest', platform: 'Windows 10' },
  { name: 'chrome', version: 'latest', platform: 'macOS 10.15' },
  { name: 'iPhone', version: 'latest', platform: 'iOS' },
  { name: 'android', version: 'latest', platform: 'Android' }
];

// Viewport configurations for responsive testing
const viewportConfigs = [
  { width: 1920, height: 1080, name: 'desktop-large' },
  { width: 1366, height: 768, name: 'desktop-small' },
  { width: 1024, height: 768, name: 'tablet-landscape' },
  { width: 768, height: 1024, name: 'tablet-portrait' },
  { width: 414, height: 896, name: 'mobile-large' },
  { width: 375, height: 667, name: 'mobile-medium' },
  { width: 320, height: 568, name: 'mobile-small' }
];

// Export configurations
module.exports = {
  rootDir,
  testDir,
  logsDir,
  reportsDir,
  coverageDir,
  environments,
  testTypes,
  testUsers,
  seedData,
  browserConfigs,
  viewportConfigs,
  
  // Helper function to get environment config
  getEnvironmentConfig: (env = process.env.NODE_ENV) => {
    return environments[env || 'development'];
  },
  
  // Helper function to get test type config
  getTestTypeConfig: (type) => {
    return testTypes[type];
  }
};
