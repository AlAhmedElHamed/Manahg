/**
 * Marketplace Testing Setup
 * Configures testing environment for marketplace components
 */

import { configure } from '@testing-library/react';
import '@testing-library/jest-dom';

// Configure testing library
configure({ testIdAttribute: 'data-testid' });

// Mock marketplace API responses
export const mockMarketplaceData = {
  items: [
    {
      id: '1',
      title: 'Advanced React Course',
      description: 'Master React with advanced patterns and hooks',
      price: 99.99,
      rating: 4.8,
      reviews: 156,
      category: 'programming',
      vendor: {
        id: 'vendor1',
        name: 'Tech Academy',
        rating: 4.9
      },
      features: ['Video Content', 'Assignments', 'Certificate'],
      tags: ['react', 'javascript', 'frontend']
    },
    {
      id: '2',
      title: 'Data Science Fundamentals',
      description: 'Learn data science from scratch with Python',
      price: 149.99,
      rating: 4.7,
      reviews: 203,
      category: 'data-science',
      vendor: {
        id: 'vendor2',
        name: 'Data Institute',
        rating: 4.8
      },
      features: ['Interactive Labs', 'Real Projects', 'Mentorship'],
      tags: ['python', 'data-science', 'machine-learning']
    }
  ],
  categories: [
    { id: 'programming', name: 'Programming', count: 45 },
    { id: 'data-science', name: 'Data Science', count: 32 },
    { id: 'design', name: 'Design', count: 28 },
    { id: 'business', name: 'Business', count: 41 }
  ],
  vendors: [
    {
      id: 'vendor1',
      name: 'Tech Academy',
      rating: 4.9,
      totalSales: 1250,
      joinDate: '2023-01-15'
    },
    {
      id: 'vendor2',
      name: 'Data Institute',
      rating: 4.8,
      totalSales: 890,
      joinDate: '2023-03-20'
    }
  ],
  recommendations: {
    collaborative: [
      { id: '1', score: 0.95, reason: 'Users like you also purchased' },
      { id: '2', score: 0.87, reason: 'Similar learning path' }
    ],
    trending: [
      { id: '1', score: 0.92, reason: 'Trending in Programming' },
      { id: '2', score: 0.88, reason: 'Popular this week' }
    ]
  }
};

// Mock API functions
export const mockAPI = {
  searchItems: jest.fn((query, filters) => 
    Promise.resolve({
      items: mockMarketplaceData.items.filter(item => 
        item.title.toLowerCase().includes(query.toLowerCase())
      ),
      total: 2,
      page: 1,
      totalPages: 1
    })
  ),
  
  getRecommendations: jest.fn((userId, type) => 
    Promise.resolve(mockMarketplaceData.recommendations[type] || [])
  ),
  
  getCategories: jest.fn(() => 
    Promise.resolve(mockMarketplaceData.categories)
  ),
  
  getVendors: jest.fn(() => 
    Promise.resolve(mockMarketplaceData.vendors)
  ),
  
  getItem: jest.fn((id) => 
    Promise.resolve(mockMarketplaceData.items.find(item => item.id === id))
  )
};

// Test utilities
export const testUtils = {
  // Simulate user interactions
  simulateSearch: async (searchTerm) => {
    return await mockAPI.searchItems(searchTerm, {});
  },
  
  // Create test user context
  createTestUser: (overrides = {}) => ({
    id: 'test-user-1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
    preferences: {
      categories: ['programming', 'data-science'],
      priceRange: [0, 200]
    },
    ...overrides
  }),
  
  // Mock localStorage
  mockLocalStorage: () => {
    const store = {};
    return {
      getItem: jest.fn((key) => store[key] || null),
      setItem: jest.fn((key, value) => {
        store[key] = value.toString();
      }),
      removeItem: jest.fn((key) => {
        delete store[key];
      }),
      clear: jest.fn(() => {
        Object.keys(store).forEach(key => delete store[key]);
      })
    };
  }
};

// Performance testing utilities
export const performanceUtils = {
  // Measure component render time
  measureRenderTime: (component) => {
    const start = performance.now();
    const result = component();
    const end = performance.now();
    return {
      result,
      renderTime: end - start
    };
  },
  
  // Simulate slow network
  simulateSlowNetwork: (delay = 2000) => {
    return new Promise(resolve => setTimeout(resolve, delay));
  },
  
  // Memory usage tracking
  trackMemoryUsage: () => {
    if (performance.memory) {
      return {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit
      };
    }
    return null;
  }
};

// Accessibility testing helpers
export const a11yUtils = {
  // Check for required ARIA attributes
  checkAriaAttributes: (element) => {
    const requiredAttrs = ['aria-label', 'aria-labelledby', 'aria-describedby'];
    return requiredAttrs.some(attr => element.hasAttribute(attr));
  },
  
  // Check keyboard navigation
  checkKeyboardNavigation: (element) => {
    return element.tabIndex >= 0 || element.hasAttribute('tabindex');
  },
  
  // Check color contrast (simplified)
  checkColorContrast: (element) => {
    const style = window.getComputedStyle(element);
    const bgColor = style.backgroundColor;
    const textColor = style.color;
    // Simplified check - in real implementation, use proper contrast calculation
    return bgColor !== textColor;
  }
};

// Export all utilities
export default {
  mockMarketplaceData,
  mockAPI,
  testUtils,
  performanceUtils,
  a11yUtils
};