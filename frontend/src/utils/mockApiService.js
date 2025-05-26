import { mockLandingPages, mockCourses, mockFunnels, mockAnalytics, mockUserAccounts, mockDataService } from './mockData';

/**
 * Mock API Service Factory
 * Creates and configures a mock API service that intercepts API requests
 */
// Mock API Service Factory
const MockApiService = {
  /**
   * Initialize the mock API service
   * @param {Object} api - The axios instance to intercept
   * @returns {Object} - The enhanced axios instance
   */
  init(api) {
    console.log('Mock API service initialized');
    
    // Save the original methods
    const originalGet = api.get;
    const originalPost = api.post;
    const originalPut = api.put;
    const originalDelete = api.delete;
    
    // Mock service state
    const mockState = {
      forceMock: false,
      mockDelay: 300
    };
    
    // Add a method to force using mock data
    api.useMockData = function(force = true, delay = 300) {
      mockState.forceMock = force;
      mockState.mockDelay = delay;
      console.log(`Mock API ${force ? 'enabled' : 'disabled'} with ${delay}ms delay`);
      return this;
    };
    
    // Add a method to reset mock data
    api.resetMockData = function() {
      mockDataService.resetData();
      console.log('Mock data reset to initial state');
      return this;
    };
    
    // Helper function to delay responses
    const delayResponse = (promise) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          promise.then(resolve).catch(reject);
        }, mockState.mockDelay);
      });
    };
    
    // Override the get method
    api.get = function(url, config) {
      // If force mock is enabled, use mock data directly
      if (mockState.forceMock) {
        return delayResponse(
          MockApiService.handleRequest('GET', url, config)
        );
      }
      
      return originalGet.call(this, url, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return delayResponse(
              MockApiService.handleRequest('GET', url, config)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    // Override the post method
    api.post = function(url, data, config) {
      // If force mock is enabled, use mock data directly
      if (mockState.forceMock) {
        return delayResponse(
          MockApiService.handleRequest('POST', url, config, data)
        );
      }
      
      return originalPost.call(this, url, data, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return delayResponse(
              MockApiService.handleRequest('POST', url, config, data)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    // Override the put method
    api.put = function(url, data, config) {
      // If force mock is enabled, use mock data directly
      if (mockState.forceMock) {
        return delayResponse(
          MockApiService.handleRequest('PUT', url, config, data)
        );
      }
      
      return originalPut.call(this, url, data, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return delayResponse(
              MockApiService.handleRequest('PUT', url, config, data)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    // Override the delete method
    api.delete = function(url, config) {
      // If force mock is enabled, use mock data directly
      if (mockState.forceMock) {
        return delayResponse(
          MockApiService.handleRequest('DELETE', url, config)
        );
      }
      
      return originalDelete.call(this, url, config)
        .catch(error => {
          // If the API endpoint is not found, use mock data
          if (error.response && error.response.status === 404) {
            console.log('API endpoint not found:', url, 'Using mock data instead.');
            return delayResponse(
              MockApiService.handleRequest('DELETE', url, config)
            );
          }
          
          // Otherwise, propagate the error
          return Promise.reject(error);
        });
    };
    
    return api;
  },
  
  /**
   * Handle mock requests based on the URL and method
   * @param {string} method - The HTTP method (GET, POST, PUT, DELETE)
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock data
   */
  handleRequest(method, url, config, data) {
    try {
      // Handle authentication requests
      if (url.startsWith('/api/auth')) {
        return this.handleAuthRequest(method, url, config, data);
      }
      
      // Handle user requests
      if (url.startsWith('/api/users')) {
        return this.handleUsersRequest(method, url, config, data);
      }
      
      // Handle landing pages requests
      if (url.startsWith('/api/landing-pages')) {
        return this.handleLandingPagesRequest(method, url, config, data);
      }
      
      // Handle courses requests
      if (url.startsWith('/api/courses')) {
        return this.handleCoursesRequest(method, url, config, data);
      }
      
      // Handle funnels requests
      if (url.startsWith('/api/funnels')) {
        return this.handleFunnelsRequest(method, url, config, data);
      }
      
      // Handle analytics requests
      if (url.startsWith('/api/analytics')) {
        return this.handleAnalyticsRequest(method, url, config, data);
      }
      
      // If no mock handler is found, return a generic response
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
  },
  
  /**
   * Handle authentication requests (login, register, etc.)
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock auth data
   */
  handleAuthRequest(method, url, config, data) {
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
      if ((url.includes('/api/auth/verify') || url.includes('/api/auth/me')) && method === 'GET') {
        // Extract token from authorization header
        const authHeader = config?.headers?.Authorization || '';
        const token = authHeader.replace('Bearer ', '');
        
        if (!token || !token.startsWith('mock-jwt-token-')) {
          console.log('Invalid token format:', token);
          return Promise.resolve({
            status: 401,
            data: { message: 'Invalid token (mock)' }
          });
        }
        
        // Extract user ID from token
        const userId = token.split('-')[2];
        const user = mockUserAccounts.find(u => u._id === userId);
        
        if (!user) {
          console.log('User not found for ID:', userId);
          return Promise.resolve({
            status: 401,
            data: { message: 'User not found (mock)' }
          });
        }
        
        // Return user data without password
        const { password: _, ...userWithoutPassword } = user;
        
        console.log('Auth verification successful for user:', userWithoutPassword.name);
        
        // For /api/auth/me endpoint, return the user directly in the data property
        // This matches what the PrivateRoute component expects
        if (url.includes('/api/auth/me')) {
          console.log('Responding to /api/auth/me with user:', userWithoutPassword.name);
          // Return the user object directly as the data
          return Promise.resolve({
            data: userWithoutPassword
          });
        }
        
        // For other auth verification endpoints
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
  },
  
  /**
   * Handle user requests (profile, update, etc.)
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock user data
   */
  handleUsersRequest(method, url, config, data) {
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
  },
  
  /**
   * Handle landing pages requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock landing pages data
   */
  handleLandingPagesRequest(method, url, config, data) {
    try {
      // Extract query parameters
      const urlObj = new URL(url, 'http://localhost');
      const sortBy = urlObj.searchParams.get('sortBy') || 'updatedAt';
      const sortOrder = urlObj.searchParams.get('sortOrder') || 'desc';
      
      // Extract the ID from the URL if it's a single landing page request
      const matches = url.match(/\/api\/landing-pages\/([^/?]+)/);
      const id = matches ? matches[1] : null;
      
      // Handle based on HTTP method
      switch (method) {
        case 'GET':
          // If an ID is provided, return a single landing page
          if (id) {
            const landingPage = mockDataService.getById('landingPages', id) || mockLandingPages.find(p => p._id === id);
            
            if (!landingPage) {
              return Promise.resolve({
                status: 404,
                data: { message: 'Landing page not found (mock)' }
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
          try {
            const newLandingPage = mockDataService.create('landingPages', data);
            return Promise.resolve({ data: newLandingPage });
          } catch (error) {
            console.error('Error creating landing page:', error);
            // Create a new landing page with a random ID
            const newLandingPage = {
              ...data,
              _id: Math.random().toString(36).substring(2, 9),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            return Promise.resolve({ data: newLandingPage });
          }
          
        default:
          return Promise.resolve({
            status: 405,
            data: { message: 'Method not allowed (mock)' }
          });
      }
    } catch (error) {
      console.error('Error in landing pages handler:', error);
      return Promise.resolve({
        status: 500,
        data: { message: 'Error in mock landing pages handler', error: error.message }
      });
    }
  },
  
  /**
   * Handle courses requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock courses data
   */
  handleCoursesRequest(method, url, config, data) {
    // Basic implementation for courses requests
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
  },
  
  /**
   * Handle funnels requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock funnels data
   */
  handleFunnelsRequest(method, url, config, data) {
    // Basic implementation for funnels requests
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
  },
  
  /**
   * Handle analytics requests
   * @param {string} method - The HTTP method
   * @param {string} url - The request URL
   * @param {Object} config - The request configuration
   * @param {Object} data - The request data
   * @returns {Promise} - A promise that resolves with mock analytics data
   */
  handleAnalyticsRequest(method, url, config, data) {
    // Basic implementation for analytics requests
    return Promise.resolve({
      data: mockAnalytics
    });
  }
};

export default MockApiService;
