import { isFeatureMockEnabled } from '../config/mockDataConfig';
import { mockStudents, getPaginatedMockStudents, getMockStudentById } from './users/students';
import { mockInstructors, getPaginatedMockInstructors, getMockInstructorById } from './users/instructors';
import { getPaginatedMockCourses, getMockCourseById } from './courses/courses';
import { getPaginatedMockFunnels, getMockFunnelById } from './funnels/funnels';

// Map API endpoints to mock data handlers
const endpointHandlers = {
  // User endpoints
  '/api/users': {
    GET: (config) => {
      if (!isFeatureMockEnabled('users')) return null;
      
      const { params } = config;
      const role = params?.role;
      
      if (role === 'student') {
        return {
          status: 200,
          data: getPaginatedMockStudents({
            page: params?.page || 1,
            limit: params?.limit || 10,
            filters: params?.filters
          })
        };
      } else if (role === 'instructor') {
        return {
          status: 200,
          data: getPaginatedMockInstructors({
            page: params?.page || 1,
            limit: params?.limit || 10,
            filters: params?.filters
          })
        };
      } else {
        // Return all users
        const students = getPaginatedMockStudents({
          page: params?.page || 1,
          limit: params?.limit || 5
        }).students;
        
        const instructors = getPaginatedMockInstructors({
          page: params?.page || 1,
          limit: params?.limit || 5
        }).instructors;
        
        return {
          status: 200,
          data: {
            users: [...students, ...instructors],
            pagination: {
              total: mockStudents.length + mockInstructors.length,
              page: params?.page || 1,
              limit: params?.limit || 10,
              pages: Math.ceil((mockStudents.length + mockInstructors.length) / (params?.limit || 10))
            }
          }
        };
      }
    },
    POST: (config) => {
      if (!isFeatureMockEnabled('users')) return null;
      
      const userData = JSON.parse(config.data);
      let newUser;
      
      if (userData.role === 'student') {
        newUser = {
          ...userData,
          id: Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString()
        };
      } else if (userData.role === 'instructor') {
        newUser = {
          ...userData,
          id: Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString()
        };
      } else {
        return {
          status: 400,
          data: { message: 'Invalid user role' }
        };
      }
      
      return {
        status: 201,
        data: newUser
      };
    }
  },
  
  '/api/users/:id': {
    GET: (config) => {
      if (!isFeatureMockEnabled('users')) return null;
      
      const id = config.url.split('/').pop();
      
      // Try to find the user in both students and instructors
      let user = getMockStudentById(id);
      if (!user) {
        user = getMockInstructorById(id);
      }
      
      if (!user) {
        return {
          status: 404,
          data: { message: 'User not found' }
        };
      }
      
      return {
        status: 200,
        data: user
      };
    },
    PUT: (config) => {
      if (!isFeatureMockEnabled('users')) return null;
      
      const id = config.url.split('/').pop();
      const userData = JSON.parse(config.data);
      
      // Try to find the user in both students and instructors
      let user = getMockStudentById(id);
      
      if (!user) {
        user = getMockInstructorById(id);
      }
      
      if (!user) {
        return {
          status: 404,
          data: { message: 'User not found' }
        };
      }
      
      const updatedUser = {
        ...user,
        ...userData,
        updatedAt: new Date().toISOString()
      };
      
      return {
        status: 200,
        data: updatedUser
      };
    },
    DELETE: (config) => {
      if (!isFeatureMockEnabled('users')) return null;
      
      const id = config.url.split('/').pop();
      
      // Try to find the user in both students and instructors
      let user = getMockStudentById(id);
      if (!user) {
        user = getMockInstructorById(id);
      }
      
      if (!user) {
        return {
          status: 404,
          data: { message: 'User not found' }
        };
      }
      
      return {
        status: 204,
        data: null
      };
    }
  },
  
  // Course endpoints
  '/api/courses': {
    GET: (config) => {
      if (!isFeatureMockEnabled('courses')) return null;
      
      const { params } = config;
      
      return {
        status: 200,
        data: getPaginatedMockCourses({
          page: params?.page || 1,
          limit: params?.limit || 10,
          filters: params?.filters
        })
      };
    },
    POST: (config) => {
      if (!isFeatureMockEnabled('courses')) return null;
      
      const courseData = JSON.parse(config.data);
      const newCourse = {
        ...courseData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return {
        status: 201,
        data: newCourse
      };
    }
  },
  
  '/api/courses/:id': {
    GET: (config) => {
      if (!isFeatureMockEnabled('courses')) return null;
      
      const id = config.url.split('/').pop();
      const course = getMockCourseById(id);
      
      if (!course) {
        return {
          status: 404,
          data: { message: 'Course not found' }
        };
      }
      
      return {
        status: 200,
        data: course
      };
    },
    PUT: (config) => {
      if (!isFeatureMockEnabled('courses')) return null;
      
      const id = config.url.split('/').pop();
      const courseData = JSON.parse(config.data);
      const course = getMockCourseById(id);
      
      if (!course) {
        return {
          status: 404,
          data: { message: 'Course not found' }
        };
      }
      
      const updatedCourse = {
        ...course,
        ...courseData,
        updatedAt: new Date().toISOString()
      };
      
      return {
        status: 200,
        data: updatedCourse
      };
    },
    DELETE: (config) => {
      if (!isFeatureMockEnabled('courses')) return null;
      
      const id = config.url.split('/').pop();
      const course = getMockCourseById(id);
      
      if (!course) {
        return {
          status: 404,
          data: { message: 'Course not found' }
        };
      }
      
      return {
        status: 204,
        data: null
      };
    }
  },
  
  // Funnel endpoints
  '/api/funnels': {
    GET: (config) => {
      if (!isFeatureMockEnabled('funnels')) return null;
      
      const { params } = config;
      
      return {
        status: 200,
        data: getPaginatedMockFunnels({
          page: params?.page || 1,
          limit: params?.limit || 10,
          filters: params?.filters
        })
      };
    },
    POST: (config) => {
      if (!isFeatureMockEnabled('funnels')) return null;
      
      const funnelData = JSON.parse(config.data);
      const newFunnel = {
        ...funnelData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return {
        status: 201,
        data: newFunnel
      };
    }
  },
  
  '/api/funnels/:id': {
    GET: (config) => {
      if (!isFeatureMockEnabled('funnels')) return null;
      
      const id = config.url.split('/').pop();
      const funnel = getMockFunnelById(id);
      
      if (!funnel) {
        return {
          status: 404,
          data: { message: 'Funnel not found' }
        };
      }
      
      return {
        status: 200,
        data: funnel
      };
    },
    PUT: (config) => {
      if (!isFeatureMockEnabled('funnels')) return null;
      
      const id = config.url.split('/').pop();
      const funnelData = JSON.parse(config.data);
      const funnel = getMockFunnelById(id);
      
      if (!funnel) {
        return {
          status: 404,
          data: { message: 'Funnel not found' }
        };
      }
      
      const updatedFunnel = {
        ...funnel,
        ...funnelData,
        updatedAt: new Date().toISOString()
      };
      
      return {
        status: 200,
        data: updatedFunnel
      };
    },
    DELETE: (config) => {
      if (!isFeatureMockEnabled('funnels')) return null;
      
      const id = config.url.split('/').pop();
      const funnel = getMockFunnelById(id);
      
      if (!funnel) {
        return {
          status: 404,
          data: { message: 'Funnel not found' }
        };
      }
      
      return {
        status: 204,
        data: null
      };
    }
  },
  
  // Dashboard endpoints
  '/api/dashboard/stats': {
    GET: (config) => {
      if (!isFeatureMockEnabled('dashboard')) return null;
      
      const { params } = config;
      const period = params?.period || 'month';
      
      // Generate stats based on the requested period
      const stats = {
        revenue: {
          total: 0,
          data: []
        },
        users: {
          total: 0,
          data: []
        },
        courses: {
          total: 0,
          data: []
        },
        enrollments: {
          total: 0,
          data: []
        }
      };
      
      let dataPoints = 0;
      
      switch (period) {
        case 'day':
          dataPoints = 24; // 24 hours
          break;
        case 'week':
          dataPoints = 7; // 7 days
          break;
        case 'month':
          dataPoints = 30; // 30 days
          break;
        case 'year':
          dataPoints = 12; // 12 months
          break;
        default:
          dataPoints = 30;
      }
      
      // Generate data points
      for (let i = 0; i < dataPoints; i++) {
        const label = `Label ${i + 1}`; // In a real implementation, format date properly
        
        // Revenue data
        const revenue = Math.floor(Math.random() * 5000) + 500;
        stats.revenue.data.push({ label, value: revenue });
        stats.revenue.total += revenue;
        
        // Users data
        const users = Math.floor(Math.random() * 50) + 5;
        stats.users.data.push({ label, value: users });
        stats.users.total += users;
        
        // Courses data
        const courses = Math.floor(Math.random() * 5) + 1;
        stats.courses.data.push({ label, value: courses });
        stats.courses.total += courses;
        
        // Enrollments data
        const enrollments = Math.floor(Math.random() * 100) + 10;
        stats.enrollments.data.push({ label, value: enrollments });
        stats.enrollments.total += enrollments;
      }
      
      return {
        status: 200,
        data: stats
      };
    }
  },
  
  // Analytics endpoints
  '/api/analytics/funnel': {
    GET: (config) => {
      if (!isFeatureMockEnabled('analytics')) return null;
      
      const { params } = config;
      const period = params?.period || 'month';
      
      // Generate funnel analytics
      const analytics = {
        visitors: Math.floor(Math.random() * 10000) + 1000,
        leads: Math.floor(Math.random() * 5000) + 500,
        customers: Math.floor(Math.random() * 1000) + 100,
        revenue: Math.floor(Math.random() * 50000) + 5000,
        conversionRates: {
          visitorToLead: Math.random() * 0.5 + 0.1,
          leadToCustomer: Math.random() * 0.3 + 0.05,
          overallConversion: Math.random() * 0.1 + 0.01
        },
        timeSeriesData: []
      };
      
      let dataPoints = 0;
      
      switch (period) {
        case 'day':
          dataPoints = 24; // 24 hours
          break;
        case 'week':
          dataPoints = 7; // 7 days
          break;
        case 'month':
          dataPoints = 30; // 30 days
          break;
        case 'year':
          dataPoints = 12; // 12 months
          break;
        default:
          dataPoints = 30;
      }
      
      // Generate time series data
      for (let i = 0; i < dataPoints; i++) {
        const label = `Label ${i + 1}`; // In a real implementation, format date properly
        const visitors = Math.floor(Math.random() * 500) + 50;
        const leads = Math.floor(Math.random() * visitors * 0.5);
        const customers = Math.floor(Math.random() * leads * 0.3);
        const revenue = customers * (Math.random() * 100 + 50);
        
        analytics.timeSeriesData.push({
          label,
          visitors,
          leads,
          customers,
          revenue
        });
      }
      
      return {
        status: 200,
        data: analytics
      };
    }
  }
};

/**
 * Match a request to the appropriate handler and generate a mock response
 * @param {Object} config - The request configuration
 * @returns {Object} The mock response
 */
export const getMockResponse = async (config) => {
  // Extract the base URL and HTTP method
  const { method, url } = config;
  
  // Find the matching endpoint handler
  let handler = null;
  let params = {};
  
  // First try exact match
  if (endpointHandlers[url] && endpointHandlers[url][method]) {
    handler = endpointHandlers[url][method];
  } else {
    // Try pattern matching for endpoints with parameters
    for (const endpoint in endpointHandlers) {
      if (endpoint.includes(':')) {
        const pattern = endpoint.replace(/:\w+/g, '([^/]+)');
        const regex = new RegExp(`^${pattern}$`);
        const match = url.match(regex);
        
        if (match) {
          handler = endpointHandlers[endpoint][method];
          
          // Extract parameters
          const paramNames = endpoint
            .split('/')
            .filter(segment => segment.startsWith(':'))
            .map(segment => segment.substring(1));
          
          paramNames.forEach((name, index) => {
            params[name] = match[index + 1];
          });
          
          break;
        }
      }
    }
  }
  
  if (!handler) {
    // No handler found, return a 404
    return {
      status: 404,
      data: { message: 'Endpoint not found in mock data' },
      headers: {
        'content-type': 'application/json',
        'x-mock-data': 'true'
      }
    };
  }
  
  // Call the handler with the request config and extracted parameters
  const response = await handler({ 
    ...config, 
    params: { ...config.params, ...params } 
  });
  
  // If the handler returns null, it means the feature is not mocked
  if (response === null) {
    // Let the request go through to the real API
    return null;
  }
  
  return {
    status: response.status,
    data: response.data,
    headers: {
      'content-type': 'application/json',
      'x-mock-data': 'true'
    }
  };
};
