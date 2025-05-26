# Mock Data System

This document explains how to use the mock data system in the CourseFunnels platform.

## Overview

The mock data system allows developers to work with realistic data without making actual API calls. This is useful for:

- Development without a backend
- Testing UI components
- Demoing the application
- Simulating different data scenarios

## Architecture

The mock data system consists of several components:

1. **Mock Data Files**: Located in `/src/mock-data/` directory, organized by entity type (users, courses, funnels)
2. **API Interceptor**: Intercepts API requests and returns mock data when enabled
3. **Mock Response Generator**: Maps API endpoints to appropriate mock data
4. **Configuration System**: Controls when mock data is used
5. **Admin Interface**: Provides UI controls for toggling mock data

## Usage

### Basic Usage

To use mock data in your components:

```jsx
import apiService from '../services/api/apiService';

// Make API calls normally
const response = await apiService.getCourses();
// The interceptor will automatically return mock data when enabled
```

### Using the useMockData Hook

For more control, use the `useMockData` hook:

```jsx
import useMockData from '../hooks/useMockData';

function MyComponent() {
  // Get mock data controls for a specific feature
  const { isEnabled, toggle, isResponseMocked, withMockDataIndicator } = useMockData('courses');
  
  // Toggle mock data
  const handleToggle = () => toggle(!isEnabled);
  
  // Check if a response used mock data
  const handleResponse = (response) => {
    console.log('Using mock data:', isResponseMocked(response));
  };
  
  // Add a visual indicator to show when mock data is being used
  return withMockDataIndicator(
    <div>Your component content</div>
  );
}
```

### Configuration

Mock data can be configured globally or per feature:

```js
import { 
  toggleMockData,
  toggleFeatureMock,
  updateMockDataConfig
} from '../config/mockDataConfig';

// Enable/disable all mock data
toggleMockData(true);

// Enable/disable mock data for a specific feature
toggleFeatureMock('courses', true);

// Update configuration
updateMockDataConfig({
  delay: { min: 100, max: 500 },
  errorRate: 0.1
});
```

## Adding New Mock Data

To add mock data for a new entity:

1. Create a new file in the appropriate directory (e.g., `/src/mock-data/new-entity/entity.js`)
2. Implement generator functions for collections and individual items
3. Add endpoint handlers in `mockResponses.js`
4. Add the feature toggle in `mockDataConfig.js`

Example mock data file structure:

```js
import { faker } from '@faker-js/faker';

// Generate a collection of items
export const generateEntities = (count = 10) => {
  return Array.from({ length: count }, generateEntity);
};

// Generate a single item
export const generateEntity = (id) => {
  const entityId = id || faker.string.uuid();
  
  return {
    id: entityId,
    name: faker.company.name(),
    // Add other properties
  };
};

// Get a specific entity by ID
export const getEntityById = (id) => {
  return generateEntity(id);
};
```

## Testing

To check which components are using real API calls versus mock data:

1. Run the API usage scanner: `npm run check-api-usage`
2. Review the generated report

## Admin Interface

The mock data admin interface is available in the admin dashboard under "Developer Tools". It provides controls for:

- Enabling/disabling mock data globally
- Toggling specific features
- Configuring network simulation (delays, errors)
- Running API usage scans

## Environment Variables

- `REACT_APP_MOCK_DATA_ENABLED`: Set to 'true' to enable mock data by default
