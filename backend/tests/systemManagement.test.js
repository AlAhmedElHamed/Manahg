/**
 * System Management Tests
 * Tests for performance monitoring, security audits, and documentation generation
 */

const request = require('supertest');
const app = require('../app');
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const fs = require('fs').promises;
const path = require('path');

describe('System Management API', () => {
  let adminToken;
  let adminUser;

  beforeAll(async () => {
    // Create admin user for testing
    adminUser = new User({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin',
      school: 'test-school-id'
    });
    await adminUser.save();

    // Generate admin token
    adminToken = jwt.sign(
      { userId: adminUser._id, role: 'admin', school: 'test-school-id' },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    // Clean up test data
    await User.findByIdAndDelete(adminUser._id);
  });

  describe('Performance Monitoring', () => {
    describe('GET /api/system-management/performance/metrics', () => {
      it('should get performance metrics for admin', async () => {
        const response = await request(app)
          .get('/api/system-management/performance/metrics')
          .set('Authorization', `Bearer ${adminToken}`)
          .query({ timeframe: '1h', includeSystemMetrics: true });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('performanceStats');
        expect(response.body.data).toHaveProperty('systemMetrics');
        expect(response.body.data).toHaveProperty('thresholdAlerts');
      });

      it('should reject unauthorized access', async () => {
        const response = await request(app)
          .get('/api/system-management/performance/metrics');

        expect(response.status).toBe(401);
      });
    });

    describe('POST /api/system-management/performance/benchmarks', () => {
      it('should run performance benchmarks for admin', async () => {
        const response = await request(app)
          .post('/api/system-management/performance/benchmarks')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            benchmarkTypes: ['database', 'memory']
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('benchmarkResults');
        expect(response.body.data.benchmarkResults).toHaveProperty('database');
        expect(response.body.data.benchmarkResults).toHaveProperty('memory');
      });

      it('should validate benchmark types', async () => {
        const response = await request(app)
          .post('/api/system-management/performance/benchmarks')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            benchmarkTypes: ['invalid-type']
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });

    describe('GET /api/system-management/performance/export', () => {
      it('should export performance data in JSON format', async () => {
        const response = await request(app)
          .get('/api/system-management/performance/export')
          .set('Authorization', `Bearer ${adminToken}`)
          .query({ format: 'json', timeframe: '1h' });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('exportData');
        expect(response.body.data).toHaveProperty('format', 'json');
      });

      it('should export performance data in CSV format', async () => {
        const response = await request(app)
          .get('/api/system-management/performance/export')
          .set('Authorization', `Bearer ${adminToken}`)
          .query({ format: 'csv', timeframe: '1h' });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('exportData');
        expect(response.body.data).toHaveProperty('format', 'csv');
      });
    });
  });

  describe('Security Audit', () => {
    describe('POST /api/system-management/security/audit', () => {
      it('should run basic security audit for admin', async () => {
        const response = await request(app)
          .post('/api/system-management/security/audit')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            auditType: 'basic',
            includeVulnerabilityScans: false
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('auditReport');
        expect(response.body.data.auditReport).toHaveProperty('auditId');
        expect(response.body.data.auditReport).toHaveProperty('auditType', 'basic');
        expect(response.body.data.auditReport).toHaveProperty('securityScore');
      });

      it('should run comprehensive security audit', async () => {
        const response = await request(app)
          .post('/api/system-management/security/audit')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            auditType: 'comprehensive',
            includeVulnerabilityScans: true
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.auditReport).toHaveProperty('auditType', 'comprehensive');
        expect(response.body.data.auditReport).toHaveProperty('vulnerabilityScans');
      });
    });

    describe('GET /api/system-management/security/monitoring', () => {
      it('should get security monitoring data for admin', async () => {
        const response = await request(app)
          .get('/api/system-management/security/monitoring')
          .set('Authorization', `Bearer ${adminToken}`)
          .query({ timeframe: '24h', includeThreats: true });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('securityMetrics');
        expect(response.body.data).toHaveProperty('threatAnalysis');
        expect(response.body.data).toHaveProperty('securityEvents');
      });
    });
  });

  describe('Documentation Generation', () => {
    describe('POST /api/system-management/documentation/api', () => {
      it('should generate API documentation for admin', async () => {
        const response = await request(app)
          .post('/api/system-management/documentation/api')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('documentation');
        expect(response.body.data.documentation).toHaveProperty('openapi');
        expect(response.body.data.documentation).toHaveProperty('markdown');
        expect(response.body.data.documentation).toHaveProperty('postman');
      });
    });

    describe('POST /api/system-management/documentation/training', () => {
      it('should generate user training materials for admin', async () => {
        const response = await request(app)
          .post('/api/system-management/documentation/training')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('trainingMaterials');
        expect(response.body.data.trainingMaterials).toHaveProperty('quickStartGuide');
        expect(response.body.data.trainingMaterials).toHaveProperty('userManual');
        expect(response.body.data.trainingMaterials).toHaveProperty('videoScripts');
        expect(response.body.data.trainingMaterials).toHaveProperty('interactiveTutorials');
      });
    });

    describe('PUT /api/system-management/documentation/update', () => {
      it('should update all documentation for admin', async () => {
        const response = await request(app)
          .put('/api/system-management/documentation/update')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('updatedDocumentation');
        expect(response.body.data.updatedDocumentation).toHaveProperty('changelog');
        expect(response.body.data.updatedDocumentation).toHaveProperty('readme');
        expect(response.body.data.updatedDocumentation).toHaveProperty('roleGuides');
      });
    });
  });

  describe('System Health Overview', () => {
    describe('GET /api/system-management/health', () => {
      it('should get comprehensive system health overview for admin', async () => {
        const response = await request(app)
          .get('/api/system-management/health')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('systemHealth');
        expect(response.body.data.systemHealth).toHaveProperty('overallScore');
        expect(response.body.data.systemHealth).toHaveProperty('performanceHealth');
        expect(response.body.data.systemHealth).toHaveProperty('securityHealth');
        expect(response.body.data.systemHealth).toHaveProperty('systemMetrics');
        expect(response.body.data.systemHealth).toHaveProperty('recommendations');
      });
    });
  });

  describe('Rate Limiting', () => {
    it('should apply rate limiting to system management endpoints', async () => {
      // Make multiple requests to test rate limiting
      const requests = [];
      for (let i = 0; i < 60; i++) {
        requests.push(
          request(app)
            .get('/api/system-management/performance/metrics')
            .set('Authorization', `Bearer ${adminToken}`)
        );
      }

      const responses = await Promise.all(requests);
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });

    it('should apply intensive operation rate limiting', async () => {
      // Make multiple intensive operation requests
      const requests = [];
      for (let i = 0; i < 15; i++) {
        requests.push(
          request(app)
            .post('/api/system-management/performance/benchmarks')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ benchmarkTypes: ['database'] })
        );
      }

      const responses = await Promise.all(requests);
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle validation errors properly', async () => {
      const response = await request(app)
        .post('/api/system-management/performance/benchmarks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({}); // Missing required fields

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('validation');
    });

    it('should handle unauthorized access properly', async () => {
      const response = await request(app)
        .get('/api/system-management/health');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should handle forbidden access for non-admin users', async () => {
      // Create a regular user token
      const regularUser = new User({
        name: 'Regular User',
        email: 'user@test.com',
        password: 'password123',
        role: 'student',
        school: 'test-school-id'
      });
      await regularUser.save();

      const userToken = jwt.sign(
        { userId: regularUser._id, role: 'student', school: 'test-school-id' },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/system-management/health')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);

      // Clean up
      await User.findByIdAndDelete(regularUser._id);
    });
  });
});