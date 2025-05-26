import { mockLandingPages, mockCourses, mockFunnels, mockAnalytics, mockUserAccounts, mockDataService } from './mockData';

/**
 * Mock API service for development and testing
 * This service intercepts API requests and returns mock data when the actual API endpoints are not available
 */
class MockApiService {
  constructor() {
    this.mockDelay = 300; // Default delay in milliseconds
    this.forceMock = false; // Whether to force using mock data
  }

  /**
   * Get the current mock status
   * @returns {Object} - The current mock status
   */
  getMockStatus() {
    return {
      forceMock: this.forceMock,
      mockDelay: this.mockDelay
    };
  }

  /**
   * Initialize the mock API service
   * @param {Object} api - The axios instance to intercept
   * @returns {Object} - The enhanced axios instance
   */
  static init(api) {
    console.log('Mock API service initialized');
    
    // Save the original get, post, put, and delete methods
    const originalGet = api.get;
    const originalPost = api.post;
    const originalPut = api.put;
    const originalDelete = api.delete;
    
    // Create a new instance of the mock API service
    const mockApiService = new MockApiService();
    
    // Add a method to force using mock data
    api.useMockData = function(force = true, delay = 300) {
      mockApiService.forceMock = force;
      mockApiService.mockDelay = delay;
      console.log(`Mock API ${force ? 'enabled' : 'disabled'} with ${delay}ms delay`);
      return this;
    };
    
    // Add a method to reset mock data
    api.resetMockData = function() {
      mockDataService.resetData();
      console.log('Mock data reset to initial state');
      return this;
    };
    
    // Override the get method
    api.get = function(url, config) {
      // If force mock is enabled, use mock data directly
      if (mockApiService.forceMock) {
        return mockApiService.delayResponse(
          MockApiService.handleMockRequest('GET', url, config)
        );
      }
      
      return originalGet.call(this, url, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return mockApiService.delayResponse(
              MockApiService.handleMockRequest('GET', url, config)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    // Override the post method
    api.post = function(url, data, config) {
      // If force mock is enabled, use mock data directly
      if (mockApiService.forceMock) {
        return mockApiService.delayResponse(
          MockApiService.handleMockRequest('POST', url, config, data)
        );
      }
      
      return originalPost.call(this, url, data, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return mockApiService.delayResponse(
              MockApiService.handleMockRequest('POST', url, config, data)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    // Override the put method
    api.put = function(url, data, config) {
      // If force mock is enabled, use mock data directly
      if (mockApiService.forceMock) {
        return mockApiService.delayResponse(
          MockApiService.handleMockRequest('PUT', url, config, data)
        );
      }
      
      return originalPut.call(this, url, data, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return mockApiService.delayResponse(
              MockApiService.handleMockRequest('PUT', url, config, data)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    // Override the delete method
    api.delete = function(url, config) {
      // If force mock is enabled, use mock data directly
      if (mockApiService.forceMock) {
        return mockApiService.delayResponse(
          MockApiService.handleMockRequest('DELETE', url, config)
        );
      }
      
      return originalDelete.call(this, url, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return mockApiService.delayResponse(
              MockApiService.handleMockRequest('DELETE', url, config)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    return api;
  }
  
  /**
   * Add a delay to simulate network latency
   * @param {Promise} promise - The promise to delay
   * @returns {Promise} - A delayed promise
   */
  delayResponse(promise) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        promise.then(resolve).catch(reject);
      }, this.mockDelay);
    });
  }
  
  /**
   * Handle mock requests based on the URL and method
   * @param {string} method - The HTTP method (GET, POST, PUT, DELETE)
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data (for POST and PUT)
   * @returns {Promise} - A promise that resolves with mock data
   */
  static handleMockRequest(method, url, config, data) {
    try {
      // Handle authentication requests
      if (url.startsWith('/api/auth')) {
        return MockApiService.handleAuthRequest(method, url, config, data);
      }
      
      // Handle user requests
      if (url.startsWith('/api/users')) {
        return MockApiService.handleUsersRequest(method, url, config, data);
      }
      
      // Handle landing pages requests
      if (url.startsWith('/api/landing-pages')) {
        return MockApiService.handleLandingPagesRequest(method, url, config, data);
      }
      
      // Handle courses requests
      if (url.startsWith('/api/courses')) {
        return MockApiService.handleCoursesRequest(method, url, config, data);
      }
      
      // Handle funnels requests
      if (url.startsWith('/api/funnels')) {
        return MockApiService.handleFunnelsRequest(method, url, config, data);
      }
      
      // Handle analytics requests
      if (url.startsWith('/api/analytics')) {
        return MockApiService.handleAnalyticsRequest(method, url, config, data);
      }
      
      // If no mock handler is found, return a 404 error
      console.log(`No mock handler found for ${method} ${url}`);
      return Promise.resolve({
        data: {
          message: 'This is mock data. No specific handler found for this endpoint.',
          endpoint: url,
          method: method
        }
      });
    } catch (error) {
      console.error('Error in mock API handler:', error);
      return Promise.resolve({
        data: {
          message: 'Error in mock API handler',
          error: error.message
        }
      });
    }
  }
  
  /**
   * Handle landing pages requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data (for POST and PUT)
   * @returns {Promise} - A promise that resolves with mock landing pages data
   */
  static handleLandingPagesRequest(method, url, config, data) {
    // Extract the ID from the URL if it's a single landing page request
    const matches = url.match(/\/api\/landing-pages\/([^/?]+)/);
    const id = matches ? matches[1] : null;
    
    // Handle based on HTTP method
    switch (method) {
      case 'GET':
        // Get sort parameters from the request config
        const params = config?.params || {};
        const sortBy = params.sortBy || 'updatedAt';
        const sortOrder = params.sortOrder || 'desc';
        
        // If an ID is provided, return a single landing page
        if (id) {
          const landingPage = mockDataService.getById('landingPages', id);
          
          if (!landingPage) {
            return Promise.reject({
              response: {
                status: 404,
                data: { message: 'Landing page not found' }
              }
            });
          }
          
          return Promise.resolve({ data: landingPage });
        }
        
        // Otherwise, return all landing pages
        try {
          // Get all landing pages from the mock data service
          const allPages = mockDataService.getAll('landingPages') || mockLandingPages;
          
          // Sort the landing pages based on the provided parameters
          const sortedPages = [...allPages].sort((a, b) => {
            // Handle missing properties gracefully
            const aValue = a[sortBy] !== undefined ? a[sortBy] : '';
            const bValue = b[sortBy] !== undefined ? b[sortBy] : '';
            
            if (sortOrder === 'asc') {
              return aValue > bValue ? 1 : -1;
            } else {
              return aValue < bValue ? 1 : -1;
            }
          });
          
          return Promise.resolve({
            data: {
              landingPages: sortedPages,
              pagination: {
                total: sortedPages.length,
                page: 1,
                limit: sortedPages.length,
                pages: 1
              }
            }
          });
        } catch (error) {
          console.error('Error handling landing pages:', error);
          // Fallback to returning the raw mock data
          return Promise.resolve({
            data: {
              landingPages: mockLandingPages,
              pagination: {
                total: mockLandingPages.length,
                page: 1,
                limit: mockLandingPages.length,
                pages: 1
              }
            }
          });
        }
        
      case 'POST':
        // Create a new landing page
        const newLandingPage = mockDataService.create('landingPages', data);
        return Promise.resolve({ data: newLandingPage });
        
      case 'PUT':
        // Update an existing landing page
        if (!id) {
          return Promise.reject({
            response: {
              status: 400,
              data: { message: 'Landing page ID is required' }
            }
          });
        }
        
        const updatedLandingPage = mockDataService.update('landingPages', id, data);
        
        if (!updatedLandingPage) {
          return Promise.reject({
            response: {
              status: 404,
              data: { message: 'Landing page not found' }
            }
          });
        }
        
        return Promise.resolve({ data: updatedLandingPage });
        
      case 'DELETE':
        // Delete a landing page
        if (!id) {
          return Promise.reject({
            response: {
              status: 400,
              data: { message: 'Landing page ID is required' }
            }
          });
        }
        
        const deleted = mockDataService.delete('landingPages', id);
        
        if (!deleted) {
          return Promise.reject({
            response: {
              status: 404,
              data: { message: 'Landing page not found' }
            }
          });
        }
        
        return Promise.resolve({ data: { success: true, message: 'Landing page deleted successfully' } });
        
      default:
        return Promise.reject({
          response: {
            status: 405,
            data: { message: 'Method not allowed' }
          }
        });
    }
  }
  
  /**
   * Handle courses requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data (for POST and PUT)
   * @returns {Promise} - A promise that resolves with mock courses data
   */
  static handleCoursesRequest(method, url, config, data) {
    try {
      // Extract the ID from the URL if it's a single course request
      const matches = url.match(/\/api\/courses\/([^/?]+)/);
      const id = matches ? matches[1] : null;
      
      // Handle based on HTTP method
      switch (method) {
        case 'GET':
          // If an ID is provided, return a single course
          if (id) {
            const course = mockDataService.getById('courses', id) || mockCourses.find(c => c._id === id);
            
            if (!course) {
              return Promise.resolve({
                data: { message: 'Course not found (mock)' }
              });
            }
            
            return Promise.resolve({ data: course });
          }
          
          // Otherwise, return all courses
          try {
            const allCourses = mockDataService.getAll('courses') || mockCourses;
            
            return Promise.resolve({
              data: {
                courses: allCourses,
                pagination: {
                  total: allCourses.length,
                  page: 1,
                  limit: allCourses.length,
                  pages: 1
                }
              }
            });
          } catch (error) {
            console.error('Error getting courses:', error);
            return Promise.resolve({
              data: {
                courses: mockCourses,
                pagination: {
                  total: mockCourses.length,
                  page: 1,
                  limit: mockCourses.length,
                  pages: 1
                }
              }
            });
          }
          
        case 'POST':
          // Create a new course
          try {
            const newCourse = mockDataService.create('courses', data);
            return Promise.resolve({ data: newCourse });
          } catch (error) {
            console.error('Error creating course:', error);
            // Create a new course with a random ID
            const newCourse = {
              ...data,
              _id: Math.random().toString(36).substring(2, 9),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            return Promise.resolve({ data: newCourse });
          }
          
        case 'PUT':
          // Update an existing course
          if (!id) {
            return Promise.resolve({
              data: { message: 'Course ID is required (mock)' }
            });
          }
          
          try {
            const updatedCourse = mockDataService.update('courses', id, data);
            
            if (!updatedCourse) {
              return Promise.resolve({
                data: { message: 'Course not found (mock)' }
              });
            }
            
            return Promise.resolve({ data: updatedCourse });
          } catch (error) {
            console.error('Error updating course:', error);
            return Promise.resolve({
              data: {
                ...data,
                _id: id,
                updatedAt: new Date().toISOString()
              }
            });
          }
          
        case 'DELETE':
          // Delete a course
          if (!id) {
            return Promise.resolve({
              data: { message: 'Course ID is required (mock)' }
            });
          }
          
          try {
            const deleted = mockDataService.delete('courses', id);
            
            return Promise.resolve({
              data: { success: true, message: 'Course deleted successfully (mock)' }
            });
          } catch (error) {
            console.error('Error deleting course:', error);
            return Promise.resolve({
              data: { success: true, message: 'Course deleted successfully (mock)' }
            });
          }
          
        default:
          return Promise.resolve({
            data: { message: 'Method not allowed (mock)' }
          });
      }
    } catch (error) {
      console.error('Error in courses handler:', error);
      return Promise.resolve({
        data: { message: 'Error in mock API handler', error: error.message }
      });
    }
  }
  
  /**
   * Handle funnels requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock funnels data
   */
  static handleFunnelsRequest(method, url, config, data) {
    try {
      // Extract the ID from the URL if it's a single funnel request
      const matches = url.match(/\/api\/funnels\/([^/?]+)/);
      const id = matches ? matches[1] : null;
      
      // Handle based on HTTP method
      switch (method) {
        case 'GET':
          // If an ID is provided, return a single funnel
          if (id) {
            const funnel = mockDataService.getById('funnels', id) || mockFunnels.find(f => f._id === id);
            
            if (!funnel) {
              return Promise.resolve({
                data: { message: 'Funnel not found (mock)' }
              });
            }
            
            return Promise.resolve({ data: funnel });
          }
          
          // Otherwise, return all funnels
          try {
            const allFunnels = mockDataService.getAll('funnels') || mockFunnels;
            
            return Promise.resolve({
              data: {
                funnels: allFunnels,
                pagination: {
                  total: allFunnels.length,
                  page: 1,
                  limit: allFunnels.length,
                  pages: 1
                }
              }
            });
          } catch (error) {
            console.error('Error getting funnels:', error);
            return Promise.resolve({
              data: {
                funnels: mockFunnels,
                pagination: {
                  total: mockFunnels.length,
                  page: 1,
                  limit: mockFunnels.length,
                  pages: 1
                }
              }
            });
          }
          
        case 'POST':
          // Create a new funnel
          try {
            const newFunnel = mockDataService.create('funnels', data);
            return Promise.resolve({ data: newFunnel });
          } catch (error) {
            console.error('Error creating funnel:', error);
            // Create a new funnel with a random ID
            const newFunnel = {
              ...data,
              _id: Math.random().toString(36).substring(2, 9),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            return Promise.resolve({ data: newFunnel });
          }
          
        case 'PUT':
          // Update an existing funnel
          if (!id) {
            return Promise.resolve({
              data: { message: 'Funnel ID is required (mock)' }
            });
          }
          
          try {
            const updatedFunnel = mockDataService.update('funnels', id, data);
            
            if (!updatedFunnel) {
              return Promise.resolve({
                data: { message: 'Funnel not found (mock)' }
              });
            }
            
            return Promise.resolve({ data: updatedFunnel });
          } catch (error) {
            console.error('Error updating funnel:', error);
            return Promise.resolve({
              data: {
                ...data,
                _id: id,
                updatedAt: new Date().toISOString()
              }
            });
          }
          
        case 'DELETE':
          // Delete a funnel
          if (!id) {
            return Promise.resolve({
              data: { message: 'Funnel ID is required (mock)' }
            });
          }
          
          try {
            const deleted = mockDataService.delete('funnels', id);
            
            return Promise.resolve({
              data: { success: true, message: 'Funnel deleted successfully (mock)' }
            });
          } catch (error) {
            console.error('Error deleting funnel:', error);
            return Promise.resolve({
              data: { success: true, message: 'Funnel deleted successfully (mock)' }
            });
          }
          
        default:
          return Promise.resolve({
            data: { message: 'Method not allowed (mock)' }
          });
      }
    } catch (error) {
      console.error('Error in funnels handler:', error);
      return Promise.resolve({
        data: { message: 'Error in mock API handler', error: error.message }
      });
    }
  }
  
  /**
   * Handle authentication requests (login, register, etc.)
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock auth data
   */
  static handleAuthRequest(method, url, config, data) {
    try {
      // Handle login request
      if (url.includes('/api/auth/login') && method === 'POST') {
        const { email, password } = data;
        
        // Find user by email
        const user = mockUserAccounts.find(u => u.email === email);
        
        // Check if user exists and password matches
        if (!user) {
          return Promise.resolve({
            status: 400,
            data: { message: 'Invalid credentials (mock)' }
          });
        }
        
        if (user.password !== password) {
          return Promise.resolve({
            status: 400,
            data: { message: 'Invalid credentials (mock)' }
          });
        }
        
        // Create a mock token
        const token = `mock-jwt-token-${user._id}-${Date.now()}`;
        
        // Return user data without password and with token
        const { password: _, ...userWithoutPassword } = user;
        
        return Promise.resolve({
          data: {
            token,
            user: userWithoutPassword
          }
        });
      }
      
      // Handle register request
      if (url.includes('/api/auth/register') && method === 'POST') {
        const { name, email, password } = data;
        
        // Check if user already exists
        const existingUser = mockUserAccounts.find(u => u.email === email);
        
        if (existingUser) {
          return Promise.resolve({
            status: 400,
            data: { message: 'User already exists (mock)' }
          });
        }
        
        // Create new user
        const newUser = {
          _id: `user${mockUserAccounts.length + 1}`,
          name,
          email,
          password,
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        // Add user to mock data
        mockDataService.create('users', newUser);
        
        // Create a mock token
        const token = `mock-jwt-token-${newUser._id}-${Date.now()}`;
        
        // Return user data without password and with token
        const { password: _, ...userWithoutPassword } = newUser;
        
        return Promise.resolve({
          data: {
            token,
            user: userWithoutPassword
          }
        });
      }
      
      // Handle verify token request
      if (url.includes('/api/auth/verify') && method === 'GET') {
        // Extract token from authorization header
        const authHeader = config?.headers?.Authorization || '';
        const token = authHeader.replace('Bearer ', '');
        
        if (!token || !token.startsWith('mock-jwt-token-')) {
          return Promise.resolve({
            status: 401,
            data: { message: 'Invalid token (mock)' }
          });
        }
        
        // Extract user ID from token
        const userId = token.split('-')[2];
        const user = mockUserAccounts.find(u => u._id === userId);
        
        if (!user) {
          return Promise.resolve({
            status: 401,
            data: { message: 'User not found (mock)' }
          });
        }
        
        // Return user data without password
        const { password: _, ...userWithoutPassword } = user;
        
        return Promise.resolve({
          data: {
            user: userWithoutPassword
          }
        });
      }
      
      return Promise.resolve({
        status: 404,
        data: { message: 'Auth endpoint not found (mock)' }
      });
    } catch (error) {
      console.error('Error in auth handler:', error);
      return Promise.resolve({
        status: 500,
        data: { message: 'Error in mock auth handler', error: error.message }
      });
    }
  }
  
  /**
   * Handle user requests (profile, update, etc.)
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock user data
   */
  static handleUsersRequest(method, url, config, data) {
    try {
      // Extract the ID from the URL if it's a single user request
      const matches = url.match(/\/api\/users\/([^/?]+)/);
      const id = matches ? matches[1] : null;
      
      // Handle based on HTTP method
      switch (method) {
        case 'GET':
          // If it's a profile request
          if (url.includes('/api/users/me')) {
            // Extract token from authorization header
            const authHeader = config?.headers?.Authorization || '';
            const token = authHeader.replace('Bearer ', '');
            
            if (!token || !token.startsWith('mock-jwt-token-')) {
              return Promise.resolve({
                status: 401,
                data: { message: 'Invalid token (mock)' }
              });
            }
            
            // Extract user ID from token
            const userId = token.split('-')[2];
            const user = mockUserAccounts.find(u => u._id === userId);
            
            if (!user) {
              return Promise.resolve({
                status: 401,
                data: { message: 'User not found (mock)' }
              });
            }
            
            // Return user data without password
            const { password: _, ...userWithoutPassword } = user;
            
            return Promise.resolve({
              data: userWithoutPassword
            });
          }
          
          // If an ID is provided, return a single user
          if (id) {
            const user = mockDataService.getById('users', id) || mockUserAccounts.find(u => u._id === id);
            
            if (!user) {
              return Promise.resolve({
                status: 404,
                data: { message: 'User not found (mock)' }
              });
            }
            
            // Return user data without password
            const { password: _, ...userWithoutPassword } = user;
            
            return Promise.resolve({
              data: userWithoutPassword
            });
          }
          
          // Otherwise, return all users (admin only)
          try {
            const allUsers = mockDataService.getAll('users') || mockUserAccounts;
            
            // Remove passwords from all users
            const usersWithoutPasswords = allUsers.map(user => {
              const { password: _, ...userWithoutPassword } = user;
              return userWithoutPassword;
            });
            
            return Promise.resolve({
              data: {
                users: usersWithoutPasswords,
                pagination: {
                  total: usersWithoutPasswords.length,
                  page: 1,
                  limit: usersWithoutPasswords.length,
                  pages: 1
                }
              }
            });
          } catch (error) {
            console.error('Error getting users:', error);
            return Promise.resolve({
              status: 500,
              data: { message: 'Error getting users (mock)', error: error.message }
            });
          }
          
        case 'PUT':
          // Update user profile
          if (url.includes('/api/users/me')) {
            // Extract token from authorization header
            const authHeader = config?.headers?.Authorization || '';
            const token = authHeader.replace('Bearer ', '');
            
            if (!token || !token.startsWith('mock-jwt-token-')) {
              return Promise.resolve({
                status: 401,
                data: { message: 'Invalid token (mock)' }
              });
            }
            
            // Extract user ID from token
            const userId = token.split('-')[2];
            
            try {
              // Update user in mock data
              const updatedUser = mockDataService.update('users', userId, {
                ...data,
                updatedAt: new Date().toISOString()
              });
              
              if (!updatedUser) {
                return Promise.resolve({
                  status: 404,
                  data: { message: 'User not found (mock)' }
                });
              }
              
              // Return user data without password
              const { password: _, ...userWithoutPassword } = updatedUser;
              
              return Promise.resolve({
                data: userWithoutPassword
              });
            } catch (error) {
              console.error('Error updating user:', error);
              
              // Find the user in the original mock data
              const user = mockUserAccounts.find(u => u._id === userId);
              
              if (!user) {
                return Promise.resolve({
                  status: 404,
                  data: { message: 'User not found (mock)' }
                });
              }
              
              // Create an updated user object
              const updatedUser = {
                ...user,
                ...data,
                updatedAt: new Date().toISOString()
              };
              
              // Return user data without password
              const { password: _, ...userWithoutPassword } = updatedUser;
              
              return Promise.resolve({
                data: userWithoutPassword
              });
            }
          }
          
          return Promise.resolve({
            status: 404,
            data: { message: 'User endpoint not found (mock)' }
          });
          
        default:
          return Promise.resolve({
            status: 405,
            data: { message: 'Method not allowed for users (mock)' }
          });
      }
    } catch (error) {
      console.error('Error in users handler:', error);
      return Promise.resolve({
        status: 500,
        data: { message: 'Error in mock users handler', error: error.message }
      });
    }
  }
  
  /**
   * Handle analytics requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock analytics data
   */
  static handleAnalyticsRequest(method, url, config, data) {
    try {
      // Only GET requests are supported for analytics
      if (method !== 'GET') {
        return Promise.resolve({
          data: { message: 'Method not allowed for analytics (mock)' }
        });
      }
      
      // Get all analytics data, with fallback to mock data
      let analyticsData;
      try {
        analyticsData = mockDataService.getAll('analytics');
      } catch (error) {
        console.error('Error getting analytics data:', error);
        analyticsData = mockAnalytics;
      }
      
      // Check if it's a dashboard request
      if (url.includes('/api/analytics/dashboard')) {
        return Promise.resolve({ 
          data: analyticsData?.dashboard || mockAnalytics.dashboard 
        });
      }
      
      // Check if it's a traffic sources request
      if (url.includes('/api/analytics/traffic-sources')) {
        return Promise.resolve({ 
          data: analyticsData?.trafficSources || mockAnalytics.trafficSources 
        });
      }
      
      // Check if it's a conversion rates request
      if (url.includes('/api/analytics/conversion-rates')) {
        return Promise.resolve({ 
          data: analyticsData?.conversionRates || mockAnalytics.conversionRates 
        });
      }
      
      // If no specific analytics endpoint is matched, return all analytics data
      return Promise.resolve({ data: analyticsData || mockAnalytics });
    } catch (error) {
      console.error('Error in analytics handler:', error);
      return Promise.resolve({
        data: { 
          message: 'Error in mock API handler', 
          error: error.message,
          fallbackData: mockAnalytics 
        }
      });
    }
  }
}

// Export the class directly so static methods can be accessed
export default MockApiService;
