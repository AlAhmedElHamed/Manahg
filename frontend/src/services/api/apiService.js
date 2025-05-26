import axios from 'axios';
import setupMockInterceptor from './interceptors/mockDataInterceptor';

/**
 * Create and configure an Axios instance for API requests
 */
const createApiService = () => {
  // Create axios instance with default config
  const instance = axios.create({
    baseURL: '/api',
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    }
  });

  // Add request interceptor to include auth token
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Add response interceptor for error handling
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      // Handle specific error cases
      if (error.response) {
        // Server responded with an error status
        const { status } = error.response;
        
        if (status === 401) {
          // Unauthorized - token expired or invalid
          localStorage.removeItem('token');
          // Redirect to login if needed
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        }
        
        // Add any other specific error handling here
      }
      
      return Promise.reject(error);
    }
  );

  // Setup mock data interceptor
  setupMockInterceptor(instance);

  return {
    // Users
    getUsers: (params) => instance.get('/users', { params }),
    getUser: (id) => instance.get(`/users/${id}`),
    createUser: (data) => instance.post('/users', data),
    updateUser: (id, data) => instance.put(`/users/${id}`, data),
    deleteUser: (id) => instance.delete(`/users/${id}`),
    
    // Courses
    getCourses: (params) => instance.get('/courses', { params }),
    getCourse: (id) => instance.get(`/courses/${id}`),
    createCourse: (data) => instance.post('/courses', data),
    updateCourse: (id, data) => instance.put(`/courses/${id}`, data),
    deleteCourse: (id) => instance.delete(`/courses/${id}`),
    
    // Funnels
    getFunnels: (params) => instance.get('/funnels', { params }),
    getFunnel: (id) => instance.get(`/funnels/${id}`),
    createFunnel: (data) => instance.post('/funnels', data),
    updateFunnel: (id, data) => instance.put(`/funnels/${id}`, data),
    deleteFunnel: (id) => instance.delete(`/funnels/${id}`),
    
    // Dashboard
    getDashboardStats: (params) => instance.get('/dashboard/stats', { params }),
    
    // Analytics
    getFunnelAnalytics: (params) => instance.get('/analytics/funnel', { params }),
    
    // Generic request method for custom endpoints
    request: (config) => instance(config)
  };
};

// Create and export the API service
const apiService = createApiService();
export default apiService;
