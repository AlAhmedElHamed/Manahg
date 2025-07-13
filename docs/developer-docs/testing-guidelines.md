# Testing Guidelines

This document outlines the testing strategy and guidelines for the CourseFunnels React application.

## Testing Philosophy

Our testing approach follows the testing pyramid:

1. **Unit Tests (70%)**: Test individual components and functions
2. **Integration Tests (20%)**: Test component interactions and workflows
3. **End-to-End Tests (10%)**: Test complete user journeys

## Testing Stack

### Core Testing Libraries
- **Jest**: Test runner and assertion library
- **React Testing Library**: Component testing utilities
- **@testing-library/user-event**: User interaction simulation
- **@testing-library/jest-dom**: Custom Jest matchers

### Additional Testing Tools
- **MSW (Mock Service Worker)**: API mocking
- **React Test Renderer**: Snapshot testing
- **Cypress**: End-to-end testing (future implementation)

## Test File Structure

```
src/
├── components/
│   ├── admin/
│   │   ├── AdminCourseManagement.js
│   │   └── __tests__/
│   │       ├── AdminCourseManagement.test.js
│   │       ├── AdminCourseManagement.integration.test.js
│   │       └── AdminCourseManagement.performance.test.js
│   └── shared/
│       ├── Button.js
│       └── __tests__/
│           ├── Button.test.js
│           └── Button.accessibility.test.js
├── tests/
│   ├── setup.js
│   ├── utils/
│   │   ├── testUtils.js
│   │   ├── mockData.js
│   │   └── customMatchers.js
│   └── integration/
│       ├── userWorkflows.test.js
│       └── navigationFlows.test.js
└── __mocks__/
    ├── axios.js
    └── react-router-dom.js
```

## Unit Testing Guidelines

### Basic Component Test Structure

```javascript
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentName } from '../ComponentName';
import { TestWrapper } from '../../tests/utils/testUtils';

// Mock external dependencies
jest.mock('../../services/api', () => ({
  fetchData: jest.fn()
}));

describe('ComponentName', () => {
  const defaultProps = {
    title: 'Test Title',
    onAction: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render with required props', () => {
      render(<ComponentName {...defaultProps} />);
      
      expect(screen.getByText('Test Title')).toBeInTheDocument();
    });

    it('should render with optional props', () => {
      render(
        <ComponentName 
          {...defaultProps} 
          isVisible={false}
          className="custom-class"
        />
      );
      
      expect(screen.queryByText('Test Title')).not.toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('should call onAction when button is clicked', async () => {
      const user = userEvent.setup();
      render(<ComponentName {...defaultProps} />);
      
      const button = screen.getByRole('button', { name: /action/i });
      await user.click(button);
      
      expect(defaultProps.onAction).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Handling', () => {
    it('should display error message when API fails', async () => {
      const mockFetch = require('../../services/api').fetchData;
      mockFetch.mockRejectedValue(new Error('API Error'));
      
      render(<ComponentName {...defaultProps} />);
      
      await waitFor(() => {
        expect(screen.getByText(/error/i)).toBeInTheDocument();
      });
    });
  });
});
```

### Testing Hooks

```javascript
import { renderHook, act } from '@testing-library/react';
import { useCustomHook } from '../hooks/useCustomHook';

describe('useCustomHook', () => {
  it('should return initial state', () => {
    const { result } = renderHook(() => useCustomHook());
    
    expect(result.current.data).toEqual([]);
    expect(result.current.loading).toBe(false);
  });

  it('should update state when action is called', () => {
    const { result } = renderHook(() => useCustomHook());
    
    act(() => {
      result.current.addItem('new item');
    });
    
    expect(result.current.data).toContain('new item');
  });
});
```

## Integration Testing Guidelines

### Component Integration Tests

```javascript
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AdminDashboard } from '../AdminDashboard';
import { AuthProvider } from '../../contexts/AuthContext';
import { mockAPI } from '../../tests/utils/mockAPI';

// Integration test wrapper
const IntegrationWrapper = ({ children }) => (
  <BrowserRouter>
    <AuthProvider>
      {children}
    </AuthProvider>
  </BrowserRouter>
);

describe('AdminDashboard Integration', () => {
  beforeEach(() => {
    mockAPI.reset();
  });

  it('should complete full course management workflow', async () => {
    const user = userEvent.setup();
    
    // Mock API responses
    mockAPI.get('/api/courses').mockResolvedValue({
      data: [{ id: 1, title: 'Test Course' }]
    });
    
    render(
      <IntegrationWrapper>
        <AdminDashboard />
      </IntegrationWrapper>
    );
    
    // Navigate to course management
    await user.click(screen.getByText('Course Management'));
    
    // Wait for courses to load
    await waitFor(() => {
      expect(screen.getByText('Test Course')).toBeInTheDocument();
    });
    
    // Create new course
    await user.click(screen.getByText('Add Course'));
    await user.type(screen.getByLabelText('Course Title'), 'New Course');
    await user.click(screen.getByText('Save'));
    
    // Verify course was created
    await waitFor(() => {
      expect(screen.getByText('Course created successfully')).toBeInTheDocument();
    });
  });
});
```

### Route Testing

```javascript
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';

describe('Route Integration', () => {
  it('should render admin dashboard for admin route', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('should redirect to login for protected routes', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText('Login')).toBeInTheDocument();
  });
});
```

## Accessibility Testing

### Basic Accessibility Tests

```javascript
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ComponentName } from '../ComponentName';

expect.extend(toHaveNoViolations);

describe('ComponentName Accessibility', () => {
  it('should not have accessibility violations', async () => {
    const { container } = render(<ComponentName />);
    const results = await axe(container);
    
    expect(results).toHaveNoViolations();
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<ComponentName />);
    
    // Test tab navigation
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    
    // Test enter key
    await user.keyboard('{Enter}');
    expect(mockOnClick).toHaveBeenCalled();
  });

  it('should have proper ARIA labels', () => {
    render(<ComponentName />);
    
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Expected Label');
    expect(screen.getByRole('region')).toHaveAttribute('aria-labelledby', 'heading-id');
  });
});
```

## Performance Testing

### Component Performance Tests

```javascript
import React from 'react';
import { render } from '@testing-library/react';
import { ComponentName } from '../ComponentName';

describe('ComponentName Performance', () => {
  it('should render within performance budget', () => {
    const startTime = performance.now();
    
    render(<ComponentName data={largeDataSet} />);
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should render within 100ms
    expect(renderTime).toBeLessThan(100);
  });

  it('should not re-render unnecessarily', () => {
    const renderSpy = jest.fn();
    const TestComponent = React.memo(() => {
      renderSpy();
      return <ComponentName />;
    });
    
    const { rerender } = render(<TestComponent />);
    
    // Re-render with same props
    rerender(<TestComponent />);
    
    expect(renderSpy).toHaveBeenCalledTimes(1);
  });
});
```

## Test Utilities

### Custom Test Utilities

```javascript
// tests/utils/testUtils.js
import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { AuthProvider } from '../contexts/AuthContext';

// Custom render function with providers
export const renderWithProviders = (ui, options = {}) => {
  const {
    initialEntries = ['/'],
    user = null,
    theme = 'light',
    ...renderOptions
  } = options;

  const Wrapper = ({ children }) => (
    <BrowserRouter>
      <ThemeProvider initialTheme={theme}>
        <AuthProvider initialUser={user}>
          {children}
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Mock data generators
export const createMockUser = (overrides = {}) => ({
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'student',
  ...overrides
});

export const createMockCourse = (overrides = {}) => ({
  id: '1',
  title: 'Test Course',
  description: 'Test Description',
  instructor: 'Test Instructor',
  ...overrides
});

// Custom matchers
export const customMatchers = {
  toBeVisible: (received) => {
    const pass = received.style.display !== 'none' && 
                 received.style.visibility !== 'hidden';
    return {
      message: () => `expected element to ${pass ? 'not ' : ''}be visible`,
      pass
    };
  }
};
```

### Mock Service Worker Setup

```javascript
// tests/mocks/handlers.js
import { rest } from 'msw';

export const handlers = [
  rest.get('/api/courses', (req, res, ctx) => {
    return res(
      ctx.json([
        { id: 1, title: 'Course 1' },
        { id: 2, title: 'Course 2' }
      ])
    );
  }),

  rest.post('/api/courses', (req, res, ctx) => {
    return res(
      ctx.json({ id: 3, title: 'New Course' })
    );
  }),

  rest.get('/api/users/:userId', (req, res, ctx) => {
    const { userId } = req.params;
    return res(
      ctx.json({ id: userId, name: 'Test User' })
    );
  })
];

// tests/mocks/server.js
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

## Test Configuration

### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: [
    '<rootDir>/src/setupTests.js',
    '<rootDir>/src/tests/setup.js'
  ],
  moduleNameMapping: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/index.js',
    '!src/reportWebVitals.js',
    '!src/**/*.stories.js'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx}'
  ]
};
```

### Enhanced Setup File

```javascript
// src/tests/setup.js
import '@testing-library/jest-dom';
import { server } from './mocks/server';
import { customMatchers } from './utils/testUtils';

// Extend Jest matchers
expect.extend(customMatchers);

// Mock Service Worker setup
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Mock console methods in tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn()
};

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn()
  }))
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() { return null; }
  disconnect() { return null; }
  unobserve() { return null; }
};
```

## Testing Best Practices

### Do's
- ✅ Test user behavior, not implementation details
- ✅ Use semantic queries (getByRole, getByLabelText)
- ✅ Test error states and edge cases
- ✅ Mock external dependencies
- ✅ Use descriptive test names
- ✅ Group related tests with describe blocks
- ✅ Clean up after each test
- ✅ Test accessibility

### Don'ts
- ❌ Test implementation details
- ❌ Use querySelector or getElementsByClassName
- ❌ Test third-party library functionality
- ❌ Write tests that depend on other tests
- ❌ Mock React itself
- ❌ Test CSS styles directly
- ❌ Write overly complex test setups

## Running Tests

### Test Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test ComponentName.test.js

# Run tests matching pattern
npm test -- --testNamePattern="should render"

# Run tests in specific directory
npm test src/components/admin
```

### Coverage Reports

```bash
# Generate coverage report
npm test -- --coverage --watchAll=false

# Open coverage report in browser
open coverage/lcov-report/index.html
```

## Continuous Integration

### GitHub Actions Configuration

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test -- --coverage --watchAll=false
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v2
```

## Debugging Tests

### Common Debugging Techniques

```javascript
// Debug rendered output
screen.debug(); // Prints entire DOM
screen.debug(screen.getByRole('button')); // Prints specific element

// Use logRoles to see available roles
import { logRoles } from '@testing-library/dom';
logRoles(container);

// Use prettyDOM for formatted output
import { prettyDOM } from '@testing-library/dom';
console.log(prettyDOM(container));

// Debug user events
const user = userEvent.setup({ delay: null });
await user.click(button);
```

### Test Debugging Tools

- **React Developer Tools**: Browser extension for debugging React components
- **Testing Library Playground**: Online tool for testing queries
- **Jest Debug Mode**: Run tests with `--debug` flag
- **VS Code Jest Extension**: IDE integration for running and debugging tests

## Migration Guide

### Migrating from Enzyme

If migrating from Enzyme, follow these patterns:

```javascript
// Enzyme (old)
wrapper.find('.button').simulate('click');

// Testing Library (new)
fireEvent.click(screen.getByRole('button'));
// or better:
await user.click(screen.getByRole('button'));
```

### Updating Legacy Tests

1. Replace `shallow` and `mount` with `render`
2. Use semantic queries instead of CSS selectors
3. Replace `simulate` with `fireEvent` or `userEvent`
4. Add proper async/await for user interactions
5. Update assertions to use jest-dom matchers

## Resources

- [Testing Library Documentation](https://testing-library.com/)
- [Jest Documentation](https://jestjs.io/)
- [React Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Accessibility Testing Guide](https://web.dev/accessibility-testing/)

For questions about testing, please refer to the development team or create an issue in the project repository.