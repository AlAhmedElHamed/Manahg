/**
 * School Role API Integration Tests
 * 
 * Tests the integration between school roles, permissions, and API endpoints
 * to ensure proper access control and functionality.
 */

const axios = require('axios');
const chai = require('chai');
const expect = chai.expect;
const { v4: uuidv4 } = require('uuid');

// Test configuration
const CONFIG = {
  baseUrl: process.env.API_BASE_URL || 'http://localhost:3000/api',
  adminCredentials: {
    email: process.env.ADMIN_EMAIL || 'admin@test.com',
    password: process.env.ADMIN_PASSWORD || 'adminPassword123!'
  },
  schoolAdminCredentials: {
    email: process.env.SCHOOL_ADMIN_EMAIL || 'schooladmin@test.com',
    password: process.env.SCHOOL_ADMIN_PASSWORD || 'schoolAdminPassword123!'
  },
  teacherCredentials: {
    email: process.env.TEACHER_EMAIL || 'teacher@test.com',
    password: process.env.TEACHER_PASSWORD || 'teacherPassword123!'
  },
  studentCredentials: {
    email: process.env.STUDENT_EMAIL || 'student@test.com',
    password: process.env.STUDENT_PASSWORD || 'studentPassword123!'
  }
};

// Test data
let testData = {
  tokens: {},
  school: null,
  users: {},
  courses: []
};

// Helper functions
const api = {
  // Create authenticated axios instance for a specific role
  getClient: (role) => {
    const token = testData.tokens[role];
    return axios.create({
      baseURL: CONFIG.baseUrl,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  },

  // Login and get token
  login: async (credentials) => {
    try {
      const response = await axios.post(`${CONFIG.baseUrl}/auth/login`, credentials);
      return response.data.token;
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create a test school
  createSchool: async (adminClient) => {
    const schoolData = {
      name: `Test School ${uuidv4().substring(0, 8)}`,
      description: 'A test school for integration testing',
      contactEmail: 'test-school@example.com',
      website: 'https://test-school.example.com',
      address: {
        street: '123 Test St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country'
      }
    };

    try {
      const response = await adminClient.post(`${CONFIG.baseUrl}/schools`, schoolData);
      return response.data.school;
    } catch (error) {
      console.error('Create school failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create a test user with specified role
  createUser: async (adminClient, userData, schoolId) => {
    const user = {
      firstName: userData.firstName || `Test${userData.role}`,
      lastName: userData.lastName || `User${uuidv4().substring(0, 4)}`,
      email: userData.email || `test-${userData.role}-${uuidv4().substring(0, 6)}@example.com`,
      password: userData.password || `password123!`,
      roles: [userData.role],
      school: schoolId
    };

    try {
      const response = await adminClient.post(`${CONFIG.baseUrl}/users`, user);
      return response.data.user;
    } catch (error) {
      console.error('Create user failed:', error.response?.data || error.message);
      throw error;
    }
  }
};

// Test suite
describe('School Role API Integration Tests', function() {
  this.timeout(10000); // Increase timeout for API calls

  // Before all tests: login and setup test data
  before(async function() {
    try {
      // Login with different roles
      testData.tokens.admin = await api.login(CONFIG.adminCredentials);
      testData.tokens.schoolAdmin = await api.login(CONFIG.schoolAdminCredentials);
      testData.tokens.teacher = await api.login(CONFIG.teacherCredentials);
      testData.tokens.student = await api.login(CONFIG.studentCredentials);

      // Create clients
      const adminClient = api.getClient('admin');

      // Create test school
      testData.school = await api.createSchool(adminClient);
      console.log(`Created test school: ${testData.school.name} (${testData.school._id})`);

      // Create test users with different roles
      testData.users.schoolAdmin = await api.createUser(adminClient, {
        role: 'school_admin',
        firstName: 'TestSchoolAdmin',
        lastName: 'User'
      }, testData.school._id);

      testData.users.teacher = await api.createUser(adminClient, {
        role: 'teacher',
        firstName: 'TestTeacher',
        lastName: 'User'
      }, testData.school._id);

      testData.users.student = await api.createUser(adminClient, {
        role: 'student',
        firstName: 'TestStudent',
        lastName: 'User'
      }, testData.school._id);

      console.log('Test setup completed successfully');
    } catch (error) {
      console.error('Test setup failed:', error);
      throw error;
    }
  });

  // After all tests: cleanup
  after(async function() {
    try {
      // Cleanup test data (delete test school, users, etc.)
      const adminClient = api.getClient('admin');
      await adminClient.delete(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      console.log('Test cleanup completed successfully');
    } catch (error) {
      console.error('Test cleanup failed:', error);
    }
  });

  // Test school admin permissions
  describe('School Admin Role Permissions', function() {
    it('should allow school admin to view school details', async function() {
      const schoolAdminClient = api.getClient('schoolAdmin');
      const response = await schoolAdminClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      
      expect(response.status).to.equal(200);
      expect(response.data.school).to.have.property('_id', testData.school._id);
    });

    it('should allow school admin to update school details', async function() {
      const schoolAdminClient = api.getClient('schoolAdmin');
      const updatedDescription = 'Updated school description for testing';
      
      const response = await schoolAdminClient.put(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
        description: updatedDescription
      });
      
      expect(response.status).to.equal(200);
      expect(response.data.school).to.have.property('description', updatedDescription);
    });

    it('should allow school admin to manage teachers', async function() {
      const schoolAdminClient = api.getClient('schoolAdmin');
      
      // List teachers
      const response = await schoolAdminClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}/teachers`);
      
      expect(response.status).to.equal(200);
      expect(response.data.teachers).to.be.an('array');
      expect(response.data.teachers.some(teacher => teacher._id === testData.users.teacher._id)).to.be.true;
    });

    it('should allow school admin to manage students', async function() {
      const schoolAdminClient = api.getClient('schoolAdmin');
      
      // List students
      const response = await schoolAdminClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}/students`);
      
      expect(response.status).to.equal(200);
      expect(response.data.students).to.be.an('array');
      expect(response.data.students.some(student => student._id === testData.users.student._id)).to.be.true;
    });

    it('should prevent school admin from accessing other schools', async function() {
      const schoolAdminClient = api.getClient('schoolAdmin');
      
      try {
        // Try to access a different school (using a non-existent ID)
        await schoolAdminClient.get(`${CONFIG.baseUrl}/schools/507f1f77bcf86cd799439011`);
        // If we get here, the test should fail
        expect.fail('School admin should not be able to access other schools');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });
  });

  // Test teacher permissions
  describe('Teacher Role Permissions', function() {
    it('should allow teacher to view school details', async function() {
      const teacherClient = api.getClient('teacher');
      const response = await teacherClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      
      expect(response.status).to.equal(200);
      expect(response.data.school).to.have.property('_id', testData.school._id);
    });

    it('should prevent teacher from updating school details', async function() {
      const teacherClient = api.getClient('teacher');
      
      try {
        await teacherClient.put(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
          description: 'This should not work'
        });
        // If we get here, the test should fail
        expect.fail('Teacher should not be able to update school details');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });

    it('should allow teacher to view students', async function() {
      const teacherClient = api.getClient('teacher');
      
      const response = await teacherClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}/students`);
      
      expect(response.status).to.equal(200);
      expect(response.data.students).to.be.an('array');
    });

    it('should prevent teacher from managing teachers', async function() {
      const teacherClient = api.getClient('teacher');
      
      try {
        // Try to create a new teacher
        await teacherClient.post(`${CONFIG.baseUrl}/schools/${testData.school._id}/teachers`, {
          firstName: 'New',
          lastName: 'Teacher',
          email: `new-teacher-${uuidv4().substring(0, 6)}@example.com`,
          password: 'password123!'
        });
        // If we get here, the test should fail
        expect.fail('Teacher should not be able to create new teachers');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });
  });

  // Test student permissions
  describe('Student Role Permissions', function() {
    it('should allow student to view limited school details', async function() {
      const studentClient = api.getClient('student');
      const response = await studentClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      
      expect(response.status).to.equal(200);
      expect(response.data.school).to.have.property('_id', testData.school._id);
      // Check that sensitive information is not included
      expect(response.data.school).to.not.have.property('billingInfo');
    });

    it('should prevent student from viewing teacher list', async function() {
      const studentClient = api.getClient('student');
      
      try {
        await studentClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}/teachers`);
        // If we get here, the test should fail
        expect.fail('Student should not be able to view teacher list');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });

    it('should prevent student from viewing student list', async function() {
      const studentClient = api.getClient('student');
      
      try {
        await studentClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}/students`);
        // If we get here, the test should fail
        expect.fail('Student should not be able to view student list');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });
  });

  // Test cross-school data isolation
  describe('Cross-School Data Isolation', function() {
    let secondSchool;
    let secondSchoolAdmin;

    before(async function() {
      try {
        // Create a second test school
        const adminClient = api.getClient('admin');
        secondSchool = await api.createSchool(adminClient);
        
        // Create a school admin for the second school
        secondSchoolAdmin = await api.createUser(adminClient, {
          role: 'school_admin',
          firstName: 'SecondSchoolAdmin',
          lastName: 'User'
        }, secondSchool._id);
        
        // Login as the second school admin
        const loginResponse = await axios.post(`${CONFIG.baseUrl}/auth/login`, {
          email: secondSchoolAdmin.email,
          password: 'password123!'
        });
        
        testData.tokens.secondSchoolAdmin = loginResponse.data.token;
        
        console.log('Second school setup completed successfully');
      } catch (error) {
        console.error('Second school setup failed:', error);
        throw error;
      }
    });

    after(async function() {
      try {
        // Cleanup second test school
        const adminClient = api.getClient('admin');
        await adminClient.delete(`${CONFIG.baseUrl}/schools/${secondSchool._id}`);
        console.log('Second school cleanup completed successfully');
      } catch (error) {
        console.error('Second school cleanup failed:', error);
      }
    });

    it('should prevent first school admin from accessing second school', async function() {
      const schoolAdminClient = api.getClient('schoolAdmin');
      
      try {
        await schoolAdminClient.get(`${CONFIG.baseUrl}/schools/${secondSchool._id}`);
        // If we get here, the test should fail
        expect.fail('First school admin should not be able to access second school');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });

    it('should prevent second school admin from accessing first school', async function() {
      const secondSchoolAdminClient = api.getClient('secondSchoolAdmin');
      
      try {
        await secondSchoolAdminClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
        // If we get here, the test should fail
        expect.fail('Second school admin should not be able to access first school');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });

    it('should prevent second school admin from accessing first school students', async function() {
      const secondSchoolAdminClient = api.getClient('secondSchoolAdmin');
      
      try {
        await secondSchoolAdminClient.get(`${CONFIG.baseUrl}/schools/${testData.school._id}/students`);
        // If we get here, the test should fail
        expect.fail('Second school admin should not be able to access first school students');
      } catch (error) {
        expect(error.response.status).to.equal(403);
      }
    });
  });
});
