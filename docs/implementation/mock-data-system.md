# Mock Data System Implementation Plan

## Overview

This document outlines the technical implementation plan for the CourseFunnels platform-wide mock data system. The system will allow for comprehensive testing, development, and demonstration of the platform without requiring real data.

## Architecture

### High-Level Components

```
┌─────────────────────┐     ┌────────────────────┐     ┌────────────────────┐
│                     │     │                    │     │                    │
│  Frontend           │     │  API Interceptor   │     │  Mock Data Store   │
│  Components         │◄────┤  Layer             │◄────┤                    │
│                     │     │                    │     │                    │
└─────────────────────┘     └────────────────────┘     └────────────────────┘
                                     ▲                          ▲
                                     │                          │
                                     ▼                          │
                              ┌────────────────────┐            │
                              │                    │            │
                              │  Toggle System     │────────────┘
                              │  (Admin Controls)  │
                              │                    │
                              └────────────────────┘
```

## Core Components

### 1. Mock Data Store

The Mock Data Store will contain all mock data used throughout the application, organized by entity type and use case.

#### Implementation Details

- Create a dedicated directory structure for mock data:

```
/src/mock-data/
  ├── users/
  │   ├── students.js
  │   ├── instructors.js
  │   ├── affiliates.js
  │   └── admins.js
  ├── courses/
  │   ├── courses.js
  │   ├── lessons.js
  │   └── enrollments.js
  ├── funnels/
  │   ├── templates.js
  │   ├── pages.js
  │   └── analytics.js
  ├── transactions/
  │   ├── purchases.js
  │   ├── subscriptions.js
  │   └── affiliatePayments.js
  ├── analytics/
  │   ├── dashboardStats.js
  │   ├── conversionData.js
  │   └── revenueReports.js
  └── index.js
```

- Each mock data file will export both individual records and collections:

```javascript
// Example: /src/mock-data/courses/courses.js
import { faker } from '@faker-js/faker';

// Generate a single mock course
export const generateMockCourse = (overrides = {}) => ({
  id: faker.string.uuid(),
  title: faker.commerce.productName(),
  description: faker.commerce.productDescription(),
  price: faker.commerce.price({ min: 19, max: 499 }),
  instructor: faker.string.uuid(), // Reference to instructor ID
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  status: faker.helpers.arrayElement(['draft', 'published', 'archived']),
  enrollmentCount: faker.number.int({ min: 0, max: 1000 }),
  rating: faker.number.float({ min: 1, max: 5, precision: 0.1 }),
  thumbnail: faker.image.url(),
  ...overrides
});

// Generate a collection of mock courses
export const generateMockCourses = (count = 10, overrides = {}) => 
  Array.from({ length: count }, () => generateMockCourse(overrides));

// Export a pre-generated set for consistent data
export const mockCourses = generateMockCourses(20);

// Export a function to get a specific course by ID
export const getMockCourseById = (id) => 
  mockCourses.find(course => course.id === id) || generateMockCourse({ id });
```

### 2. API Interceptor Layer

The API Interceptor Layer will conditionally intercept API calls and return mock data instead of making real API requests.

#### Implementation Details

- Create an API interceptor using Axios:

```javascript
// src/services/api/interceptors/mockDataInterceptor.js
import axios from 'axios';
import { isMockDataEnabled } from '../../config/mockDataConfig';
import { getMockResponse } from '../../mock-data/mockResponses';

const setupMockInterceptor = (axiosInstance) => {
  // Request interceptor
  axiosInstance.interceptors.request.use(
    async (config) => {
      if (isMockDataEnabled()) {
        // Add a flag to the request to indicate it should be mocked
        config.mockData = true;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor
  axiosInstance.interceptors.response.use(
    async (response) => {
      return response;
    },
    async (error) => {
      // If the request was supposed to be mocked but reached this point,
      // it means we need to handle it with mock data
      const { config } = error;
      if (config?.mockData) {
        try {
          // Generate a mock response based on the request
          const mockResponse = await getMockResponse(config);
          
          // Add a flag to indicate this is mock data
          mockResponse.headers = {
            ...mockResponse.headers,
            'x-mock-data': 'true'
          };
          
          return Promise.resolve(mockResponse);
        } catch (mockError) {
          return Promise.reject(mockError);
        }
      }
      
      return Promise.reject(error);
    }
  );
};

export default setupMockInterceptor;
```

- Create a mock response generator:

```javascript
// src/mock-data/mockResponses.js
import { mockCourses, getMockCourseById } from './courses/courses';
import { mockUsers, getMockUserById } from './users/users';
// Import other mock data as needed

// Map API endpoints to mock data handlers
const endpointHandlers = {
  '/api/courses': {
    GET: (config) => {
      // Handle query parameters for filtering, pagination, etc.
      const { params } = config;
      let data = [...mockCourses];
      
      // Apply filters if provided
      if (params?.instructor) {
        data = data.filter(course => course.instructor === params.instructor);
      }
      
      // Apply pagination
      const page = params?.page || 1;
      const limit = params?.limit || 10;
      const start = (page - 1) * limit;
      const paginatedData = data.slice(start, start + limit);
      
      return {
        status: 200,
        data: {
          courses: paginatedData,
          total: data.length,
          page,
          limit,
          pages: Math.ceil(data.length / limit)
        }
      };
    },
    POST: (config) => {
      // Handle course creation
      const newCourse = {
        ...JSON.parse(config.data),
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString()
      };
      
      return {
        status: 201,
        data: newCourse
      };
    }
  },
  '/api/courses/:id': {
    GET: (config) => {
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
      const id = config.url.split('/').pop();
      const course = getMockCourseById(id);
      
      if (!course) {
        return {
          status: 404,
          data: { message: 'Course not found' }
        };
      }
      
      const updatedCourse = {
        ...course,
        ...JSON.parse(config.data),
        updatedAt: new Date().toISOString()
      };
      
      return {
        status: 200,
        data: updatedCourse
      };
    },
    DELETE: (config) => {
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
  }
  // Add handlers for other endpoints
};

// Match a request to the appropriate handler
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
      data: { message: 'Endpoint not found in mock data' }
    };
  }
  
  // Add a random delay to simulate network latency (200-800ms)
  await new Promise(resolve => 
    setTimeout(resolve, Math.floor(Math.random() * 600) + 200)
  );
  
  // Call the handler with the request config and extracted parameters
  const response = await handler({ ...config, params: { ...config.params, ...params } });
  
  return {
    status: response.status,
    data: response.data,
    headers: {
      'content-type': 'application/json',
      'x-mock-data': 'true'
    }
  };
};
```

### 3. Toggle System (Admin Controls)

The Toggle System will provide admin controls to enable/disable mock data globally or for specific features.

#### Implementation Details

- Create a mock data configuration module:

```javascript
// src/config/mockDataConfig.js
// Default configuration
const defaultConfig = {
  enabled: process.env.REACT_APP_MOCK_DATA_ENABLED === 'true',
  features: {
    courses: true,
    users: true,
    funnels: true,
    transactions: true,
    analytics: true
  },
  delay: {
    min: 200, // Minimum delay in ms
    max: 800  // Maximum delay in ms
  },
  errorRate: 0.05 // 5% chance of simulated error responses
};

// Get configuration from localStorage or use default
const getMockDataConfig = () => {
  const storedConfig = localStorage.getItem('mockDataConfig');
  return storedConfig ? JSON.parse(storedConfig) : defaultConfig;
};

// Save configuration to localStorage
const saveMockDataConfig = (config) => {
  localStorage.setItem('mockDataConfig', JSON.stringify(config));
};

// Check if mock data is enabled globally
export const isMockDataEnabled = () => {
  return getMockDataConfig().enabled;
};

// Check if mock data is enabled for a specific feature
export const isFeatureMockEnabled = (feature) => {
  const config = getMockDataConfig();
  return config.enabled && config.features[feature];
};

// Toggle mock data globally
export const toggleMockData = (enabled) => {
  const config = getMockDataConfig();
  config.enabled = enabled;
  saveMockDataConfig(config);
  return config;
};

// Toggle mock data for a specific feature
export const toggleFeatureMock = (feature, enabled) => {
  const config = getMockDataConfig();
  config.features[feature] = enabled;
  saveMockDataConfig(config);
  return config;
};

// Update mock data configuration
export const updateMockDataConfig = (newConfig) => {
  const config = { ...getMockDataConfig(), ...newConfig };
  saveMockDataConfig(config);
  return config;
};

// Get the current mock data configuration
export const getMockDataSettings = () => {
  return getMockDataConfig();
};
```

- Create an admin interface for controlling mock data:

```jsx
// src/components/admin/MockDataControls.jsx
import React, { useState, useEffect } from 'react';
import {
  getMockDataSettings,
  toggleMockData,
  toggleFeatureMock,
  updateMockDataConfig
} from '../../config/mockDataConfig';

const MockDataControls = () => {
  const [settings, setSettings] = useState(getMockDataSettings());
  
  const handleGlobalToggle = (enabled) => {
    const updatedSettings = toggleMockData(enabled);
    setSettings(updatedSettings);
  };
  
  const handleFeatureToggle = (feature, enabled) => {
    const updatedSettings = toggleFeatureMock(feature, enabled);
    setSettings(updatedSettings);
  };
  
  const handleDelayChange = (type, value) => {
    const delay = { ...settings.delay, [type]: parseInt(value, 10) };
    const updatedSettings = updateMockDataConfig({ delay });
    setSettings(updatedSettings);
  };
  
  const handleErrorRateChange = (value) => {
    const errorRate = parseFloat(value);
    const updatedSettings = updateMockDataConfig({ errorRate });
    setSettings(updatedSettings);
  };
  
  return (
    <div className="mock-data-controls">
      <h2>Mock Data Controls</h2>
      
      <div className="control-section">
        <h3>Global Settings</h3>
        <div className="control-item">
          <label>
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => handleGlobalToggle(e.target.checked)}
            />
            Enable Mock Data
          </label>
        </div>
      </div>
      
      <div className="control-section">
        <h3>Feature Settings</h3>
        {Object.entries(settings.features).map(([feature, enabled]) => (
          <div className="control-item" key={feature}>
            <label>
              <input
                type="checkbox"
                checked={enabled}
                disabled={!settings.enabled}
                onChange={(e) => handleFeatureToggle(feature, e.target.checked)}
              />
              {feature.charAt(0).toUpperCase() + feature.slice(1)}
            </label>
          </div>
        ))}
      </div>
      
      <div className="control-section">
        <h3>Simulation Settings</h3>
        <div className="control-item">
          <label>
            Minimum Delay (ms):
            <input
              type="number"
              min="0"
              max="5000"
              value={settings.delay.min}
              disabled={!settings.enabled}
              onChange={(e) => handleDelayChange('min', e.target.value)}
            />
          </label>
        </div>
        <div className="control-item">
          <label>
            Maximum Delay (ms):
            <input
              type="number"
              min="0"
              max="10000"
              value={settings.delay.max}
              disabled={!settings.enabled}
              onChange={(e) => handleDelayChange('max', e.target.value)}
            />
          </label>
        </div>
        <div className="control-item">
          <label>
            Error Rate (0-1):
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={settings.errorRate}
              disabled={!settings.enabled}
              onChange={(e) => handleErrorRateChange(e.target.value)}
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default MockDataControls;
```

### 4. Testing Framework

The Testing Framework will automate the detection of real vs. mock API usage and ensure comprehensive test coverage.

#### Implementation Details

- Create a test script to scan for API usage:

```javascript
// scripts/checkApiUsage.js
const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Patterns to look for
const realApiPattern = /axios\.(get|post|put|delete|patch)\(/;
const mockDataPattern = /mock(Data|Response|Service)/i;

// Track files and their API usage
const apiUsage = {
  realApiOnly: [],
  mockDataOnly: [],
  both: [],
  neither: []
};

// Directories to scan
const directories = [
  'src/components',
  'src/pages',
  'src/services',
  'src/hooks'
];

// Get all JavaScript and TypeScript files
const files = directories.flatMap(dir => 
  glob.sync(`${dir}/**/*.{js,jsx,ts,tsx}`, { ignore: '**/node_modules/**' })
);

// Analyze each file
files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  
  const hasRealApi = realApiPattern.test(content);
  const hasMockData = mockDataPattern.test(content);
  
  if (hasRealApi && hasMockData) {
    apiUsage.both.push(file);
  } else if (hasRealApi) {
    apiUsage.realApiOnly.push(file);
  } else if (hasMockData) {
    apiUsage.mockDataOnly.push(file);
  } else {
    apiUsage.neither.push(file);
  }
});

// Generate report
console.log('API Usage Report');
console.log('================');
console.log(`Total files scanned: ${files.length}`);
console.log(`Files using real API only: ${apiUsage.realApiOnly.length}`);
console.log(`Files using mock data only: ${apiUsage.mockDataOnly.length}`);
console.log(`Files using both: ${apiUsage.both.length}`);
console.log(`Files using neither: ${apiUsage.neither.length}`);

console.log('\nFiles using real API only:');
apiUsage.realApiOnly.forEach(file => console.log(`- ${file}`));

// Write detailed report to file
const report = {
  summary: {
    totalFiles: files.length,
    realApiOnly: apiUsage.realApiOnly.length,
    mockDataOnly: apiUsage.mockDataOnly.length,
    both: apiUsage.both.length,
    neither: apiUsage.neither.length
  },
  details: apiUsage
};

fs.writeFileSync('api-usage-report.json', JSON.stringify(report, null, 2));
console.log('\nDetailed report written to api-usage-report.json');
```

- Create a Jest test to verify mock data implementation:

```javascript
// src/__tests__/mockData.test.js
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { toggleMockData } from '../config/mockDataConfig';
import setupMockInterceptor from '../services/api/interceptors/mockDataInterceptor';
import { mockCourses } from '../mock-data/courses/courses';

describe('Mock Data System', () => {
  let mock;
  
  beforeEach(() => {
    mock = new MockAdapter(axios);
    setupMockInterceptor(axios);
  });
  
  afterEach(() => {
    mock.restore();
  });
  
  test('should use real API when mock data is disabled', async () => {
    // Disable mock data
    toggleMockData(false);
    
    // Setup mock for the real API
    mock.onGet('/api/courses').reply(200, { courses: [] });
    
    // Make the request
    const response = await axios.get('/api/courses');
    
    // Verify it used the real API (our axios-mock-adapter)
    expect(response.status).toBe(200);
    expect(response.data).toEqual({ courses: [] });
    expect(response.headers['x-mock-data']).toBeUndefined();
  });
  
  test('should use mock data when mock data is enabled', async () => {
    // Enable mock data
    toggleMockData(true);
    
    // Make the request
    const response = await axios.get('/api/courses');
    
    // Verify it used our mock data system
    expect(response.status).toBe(200);
    expect(response.data.courses).toBeDefined();
    expect(response.headers['x-mock-data']).toBe('true');
  });
  
  test('should handle pagination with mock data', async () => {
    // Enable mock data
    toggleMockData(true);
    
    // Make the request with pagination
    const response = await axios.get('/api/courses', {
      params: { page: 2, limit: 5 }
    });
    
    // Verify pagination works
    expect(response.status).toBe(200);
    expect(response.data.courses.length).toBeLessThanOrEqual(5);
    expect(response.data.page).toBe(2);
    expect(response.data.limit).toBe(5);
  });
  
  test('should handle errors with mock data', async () => {
    // Enable mock data
    toggleMockData(true);
    
    try {
      // Request a non-existent course
      await axios.get('/api/courses/non-existent-id');
      fail('Should have thrown an error');
    } catch (error) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.message).toBe('Course not found');
      expect(error.response.headers['x-mock-data']).toBe('true');
    }
  });
});
```

## Implementation Strategy

### Phase 1: Core Infrastructure

1. Set up the mock data directory structure
2. Implement the configuration system
3. Create basic mock data for core entities
4. Implement the API interceptor

### Phase 2: Admin Controls

1. Create the admin interface for controlling mock data
2. Implement user-level preferences
3. Add environment-based configuration

### Phase 3: Comprehensive Mock Data

1. Expand mock data to cover all entities and relationships
2. Implement realistic data generation with faker.js
3. Add support for different scenarios (empty state, error state, etc.)

### Phase 4: Testing Framework

1. Implement the API usage scanner
2. Create automated tests for mock data system
3. Add visual regression testing
4. Implement E2E tests with mock data

### Phase 5: Documentation

1. Document the mock data system architecture
2. Create developer guides for extending mock data
3. Add admin documentation for managing mock data
4. Document testing procedures

## Integration Points

### Frontend Components

All frontend components that fetch data should:

1. Use the centralized API service that has the mock interceptor
2. Handle loading, error, and success states appropriately
3. Display a visual indicator when using mock data (in development mode)

### API Services

The API services should:

1. Use axios with the mock interceptor
2. Include proper error handling
3. Support pagination and filtering parameters

### Admin Dashboard

The admin dashboard should include:

1. A dedicated section for mock data controls
2. Visual indicators when mock data is active
3. The ability to toggle mock data for specific features
4. Controls for simulating network conditions

## Conclusion

This implementation plan provides a comprehensive approach to implementing a platform-wide mock data system for CourseFunnels. By following this plan, we will create a flexible, maintainable system that supports development, testing, and demonstration needs.
