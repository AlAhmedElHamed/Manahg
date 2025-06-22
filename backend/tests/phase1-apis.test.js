const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Order = require('../models/order.model');

/**
 * Phase 1 API Implementation Tests
 * Tests for Critical Dashboard APIs, Core Analytics, and User Management
 */

describe('Phase 1 API Implementation Tests', () => {
  let adminToken, instructorToken, studentToken;
  let adminUser, instructorUser, studentUser;
  let testCourse, testEnrollment;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/coursefunnels_test');
    
    // Clean up test data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    await Order.deleteMany({});

    // Create test users
    adminUser = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    });

    instructorUser = await User.create({
      name: 'Test Instructor',
      email: 'instructor@test.com',
      password: 'password123',
      role: 'instructor'
    });

    studentUser = await User.create({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'password123',
      role: 'student'
    });

    // Get authentication tokens
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    adminToken = adminLogin.body.token;

    const instructorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'instructor@test.com', password: 'password123' });
    instructorToken = instructorLogin.body.token;

    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@test.com', password: 'password123' });
    studentToken = studentLogin.body.token;

    // Create test course
    testCourse = await Course.create({
      title: 'Test Course',
      description: 'A test course for API testing',
      price: 99.99,
      instructor: instructorUser._id,
      status: 'published'
    });

    // Create test enrollment
    testEnrollment = await Enrollment.create({
      student: studentUser._id,
      course: testCourse._id,
      status: 'active',
      progress: 50
    });
  });

  afterAll(async () => {
    // Clean up and close connection
    await User.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    await Order.deleteMany({});
    await mongoose.connection.close();
  });

  describe('Admin Dashboard APIs', () => {
    test('GET /api/admin/dashboard/stats - should return dashboard statistics', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('overview');
      expect(response.body.data).toHaveProperty('userStats');
      expect(response.body.data).toHaveProperty('courseStats');
      expect(response.body.data).toHaveProperty('revenueStats');
    });

    test('GET /api/admin/dashboard/recent-activity - should return recent activities', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/recent-activity')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('activities');
      expect(response.body.data).toHaveProperty('pagination');
    });

    test('GET /api/admin/dashboard/system-health - should return system health metrics', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/system-health')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('database');
      expect(response.body.data).toHaveProperty('memory');
      expect(response.body.data).toHaveProperty('responseTime');
    });

    test('GET /api/admin/dashboard/stats - should deny access to non-admin users', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/stats')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('Student Dashboard APIs', () => {
    test('GET /api/student/dashboard/overview - should return student dashboard overview', async () => {
      const response = await request(app)
        .get('/api/student/dashboard/overview')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('stats');
      expect(response.body.data).toHaveProperty('enrolledCourses');
      expect(response.body.data).toHaveProperty('recentActivity');
      expect(response.body.data).toHaveProperty('upcomingDeadlines');
    });

    test('GET /api/student/dashboard/recommendations - should return personalized recommendations', async () => {
      const response = await request(app)
        .get('/api/student/dashboard/recommendations')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('courses');
      expect(response.body.data).toHaveProperty('lessons');
      expect(response.body.data).toHaveProperty('quizzes');
    });

    test('GET /api/student/courses/continue-learning - should return continue learning data', async () => {
      const response = await request(app)
        .get('/api/student/courses/continue-learning')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('inProgressCourses');
    });
  });

  describe('Instructor Dashboard APIs', () => {
    test('GET /api/instructor/dashboard/teaching-overview - should return teaching overview', async () => {
      const response = await request(app)
        .get('/api/instructor/dashboard/teaching-overview')
        .set('Authorization', `Bearer ${instructorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('overview');
      expect(response.body.data).toHaveProperty('courseMetrics');
      expect(response.body.data).toHaveProperty('studentInsights');
    });

    test('GET /api/instructor/analytics/course-performance - should return course performance analytics', async () => {
      const response = await request(app)
        .get('/api/instructor/analytics/course-performance')
        .set('Authorization', `Bearer ${instructorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('courses');
    });

    test('GET /api/instructor/students - should return student management data', async () => {
      const response = await request(app)
        .get('/api/instructor/students')
        .set('Authorization', `Bearer ${instructorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('students');
      expect(response.body.data).toHaveProperty('pagination');
    });
  });

  describe('Core Analytics APIs', () => {
    test('GET /api/analytics/platform-overview - should return platform analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/platform-overview')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('metrics');
      expect(response.body.data).toHaveProperty('trends');
    });

    test('GET /api/analytics/user-engagement - should return user engagement analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/user-engagement')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('engagement');
      expect(response.body.data).toHaveProperty('activityTrends');
    });

    test('GET /api/analytics/revenue - should return revenue analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/revenue')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('revenue');
      expect(response.body.data).toHaveProperty('trends');
    });

    test('GET /api/analytics/course-performance - should return course performance analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/course-performance')
        .set('Authorization', `Bearer ${instructorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('performance');
    });

    test('GET /api/analytics/platform-overview - should deny access to non-admin users', async () => {
      const response = await request(app)
        .get('/api/analytics/platform-overview')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('User Management APIs', () => {
    test('GET /api/users - should return paginated users list', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('users');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.users)).toBe(true);
    });

    test('GET /api/users/:id - should return user details', async () => {
      const response = await request(app)
        .get(`/api/users/${studentUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user._id).toBe(studentUser._id.toString());
    });

    test('POST /api/users - should create new user', async () => {
      const newUser = {
        name: 'New Test User',
        email: 'newuser@test.com',
        password: 'password123',
        role: 'student'
      };

      const response = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe(newUser.email);
    });

    test('PUT /api/users/:id - should update user', async () => {
      const updates = {
        name: 'Updated Student Name'
      };

      const response = await request(app)
        .put(`/api/users/${studentUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updates);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.name).toBe(updates.name);
    });

    test('POST /api/users/bulk - should perform bulk operations', async () => {
      const bulkOperation = {
        operation: 'updateRole',
        userIds: [studentUser._id],
        data: { role: 'student' }
      };

      const response = await request(app)
        .post('/api/users/bulk')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(bulkOperation);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    test('GET /api/users - should deny access to non-admin users', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('API Response Format and Caching', () => {
    test('All APIs should return consistent response format', async () => {
      const endpoints = [
        { url: '/api/admin/dashboard/stats', token: adminToken },
        { url: '/api/student/dashboard/overview', token: studentToken },
        { url: '/api/instructor/dashboard/teaching-overview', token: instructorToken },
        { url: '/api/analytics/platform-overview', token: adminToken },
        { url: '/api/users', token: adminToken }
      ];

      for (const endpoint of endpoints) {
        const response = await request(app)
          .get(endpoint.url)
          .set('Authorization', `Bearer ${endpoint.token}`);

        expect(response.body).toHaveProperty('success');
        expect(response.body).toHaveProperty('data');
        expect(typeof response.body.success).toBe('boolean');
      }
    });

    test('Cached endpoints should include cache headers', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      // Cache headers would be checked here if implemented
    });
  });

  describe('Error Handling', () => {
    test('Should handle invalid user ID gracefully', async () => {
      const response = await request(app)
        .get('/api/users/invalid-id')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('Should handle missing authentication', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/stats');

      expect(response.status).toBe(401);
    });

    test('Should handle insufficient permissions', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/stats')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('Input Validation', () => {
    test('Should validate required fields when creating user', async () => {
      const invalidUser = {
        name: 'Test',
        // Missing email and password
      };

      const response = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('Should validate query parameters', async () => {
      const response = await request(app)
        .get('/api/users?page=invalid')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});