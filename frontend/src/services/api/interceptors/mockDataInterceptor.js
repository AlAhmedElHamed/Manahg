import { isMockDataEnabled, simulateNetworkDelay, shouldSimulateError } from '../../../config/mockDataConfig';
import { getMockResponse } from '../../../mock-data/mockResponses';

/**
 * Sets up the mock data interceptor for an Axios instance
 * @param {Object} axiosInstance - The Axios instance to add interceptors to
 */
const setupMockInterceptor = (axiosInstance) => {
  // Request interceptor
  axiosInstance.interceptors.request.use(
    async (config) => {
      if (isMockDataEnabled()) {
        // Add a flag to the request to indicate it should be mocked
        config.mockData = true;
        
        // Clone the config to avoid modifying the original
        const newConfig = { ...config };
        
        try {
          // Simulate network delay
          await simulateNetworkDelay();
          
          // Check if we should simulate an error
          if (shouldSimulateError()) {
            // Simulate a network error or server error
            const errorTypes = [
              { status: 400, message: 'Bad Request: Invalid parameters' },
              { status: 401, message: 'Unauthorized: Authentication required' },
              { status: 403, message: 'Forbidden: Insufficient permissions' },
              { status: 404, message: 'Not Found: Resource does not exist' },
              { status: 500, message: 'Internal Server Error' }
            ];
            
            const error = new Error();
            const errorType = errorTypes[Math.floor(Math.random() * errorTypes.length)];
            
            error.response = {
              status: errorType.status,
              data: { message: errorType.message },
              headers: { 'x-mock-data': 'true' }
            };
            
            throw error;
          }
          
          // Generate a mock response based on the request
          const mockResponse = await getMockResponse(newConfig);
          
          // Create a new resolved Promise with the mock response
          return Promise.resolve({
            ...newConfig,
            mockResponse,
            // This tells axios to skip the request
            adapter: () => {
              return Promise.resolve({
                data: mockResponse.data,
                status: mockResponse.status,
                statusText: 'OK',
                headers: mockResponse.headers,
                config: newConfig,
                request: {}
              });
            }
          });
        } catch (error) {
          // If there's an error in mock data generation, let it pass through
          return Promise.reject(error);
        }
      }
      
      // If mock data is disabled, proceed with the original request
      return config;
    },
    (error) => Promise.reject(error)
  );
};

export default setupMockInterceptor;
