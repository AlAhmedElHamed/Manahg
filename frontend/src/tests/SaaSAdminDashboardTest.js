import React, { useCallback } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import SaaSAdminDashboard from '../components/admin/SaaSAdminDashboard';

/**
 * Comprehensive test suite for the SaaS Admin Dashboard
 * 
 * This test script covers:
 * 1. Design elements - verifying visual components render correctly
 * 2. Navigation functionality - testing tab switching and routing
 * 3. Data display - ensuring metrics and charts display properly
 * 4. Responsiveness - testing layout at different screen sizes
 */

// Mock the sub-components to isolate dashboard testing
jest.mock('../components/admin/SubscriptionPlans', () => () => <div data-testid="subscription-plans">Subscription Plans Component</div>);
jest.mock('../components/admin/UserRoles', () => () => <div data-testid="user-roles">User Roles Component</div>);
jest.mock('../components/admin/BillingAnalytics', () => () => <div data-testid="billing-analytics">Billing Analytics Component</div>);
jest.mock('../components/admin/AccessManagement', () => () => <div data-testid="access-management">Access Management Component</div>);
jest.mock('../components/admin/TenantManagement', () => () => <div data-testid="tenant-management">Tenant Management Component</div>);
jest.mock('../components/admin/SystemSettings', () => () => <div data-testid="system-settings">System Settings Component</div>);

// Mock the auth context
const mockAuthContext = {
  currentUser: {
    id: 1,
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin'
  },
  hasPermission: jest.fn(() => true)
};

// Mock the language context
const mockLanguageContext = {
  language: 'en',
  direction: 'ltr',
  setLanguage: jest.fn()
};

// Helper function to render the component with all required providers
const renderDashboard = (initialPath = '/admin/saas') => {
  window.history.pushState({}, 'Test page', initialPath);
  
  return render(
    <Router>
      <AuthProvider value={mockAuthContext}>
        <LanguageProvider value={mockLanguageContext}>
          <SaaSAdminDashboard />
        </LanguageProvider>
      </AuthProvider>
    </Router>
  );
};

describe('SaaS Admin Dashboard', () => {
  // Design Tests
  describe('Design Elements', () => {
    test('renders the dashboard title', () => {
      renderDashboard();
      expect(screen.getByText(/SaaS Administration/i)).toBeInTheDocument();
    });

    test('displays all four analytics cards', () => {
      renderDashboard();
      expect(screen.getByText(/Total Users/i)).toBeInTheDocument();
      expect(screen.getByText(/Active Tenants/i)).toBeInTheDocument();
      expect(screen.getByText(/Monthly Revenue/i)).toBeInTheDocument();
      expect(screen.getByText(/Churn Rate/i)).toBeInTheDocument();
    });

    test('displays the system status section', () => {
      renderDashboard();
      expect(screen.getByText(/System Status/i)).toBeInTheDocument();
      expect(screen.getByText(/API Services/i)).toBeInTheDocument();
      expect(screen.getByText(/Database/i)).toBeInTheDocument();
      expect(screen.getByText(/Payment Gateway/i)).toBeInTheDocument();
      expect(screen.getByText(/Authentication/i)).toBeInTheDocument();
    });

    test('displays the recent activities section', () => {
      renderDashboard();
      expect(screen.getByText(/Recent Activities/i)).toBeInTheDocument();
    });

    test('displays action buttons', () => {
      renderDashboard();
      expect(screen.getByText(/Export Data/i)).toBeInTheDocument();
      expect(screen.getByText(/System Health/i)).toBeInTheDocument();
    });
  });

  // Navigation Tests
  describe('Navigation Functionality', () => {
    test('navigates to subscription plans when URL changes', async () => {
      renderDashboard('/admin/saas/subscriptions');
      await waitFor(() => {
        expect(screen.getByTestId('subscription-plans')).toBeInTheDocument();
      });
    });

    test('navigates to user roles when URL changes', async () => {
      renderDashboard('/admin/saas/roles');
      await waitFor(() => {
        expect(screen.getByTestId('user-roles')).toBeInTheDocument();
      });
    });

    test('navigates to billing analytics when URL changes', async () => {
      renderDashboard('/admin/saas/billing');
      await waitFor(() => {
        expect(screen.getByTestId('billing-analytics')).toBeInTheDocument();
      });
    });

    test('navigates to access management when URL changes', async () => {
      renderDashboard('/admin/saas/access');
      await waitFor(() => {
        expect(screen.getByTestId('access-management')).toBeInTheDocument();
      });
    });

    test('navigates to tenant management when URL changes', async () => {
      renderDashboard('/admin/saas/tenants');
      await waitFor(() => {
        expect(screen.getByTestId('tenant-management')).toBeInTheDocument();
      });
    });

    test('navigates to system settings when URL changes', async () => {
      renderDashboard('/admin/saas/settings');
      await waitFor(() => {
        expect(screen.getByTestId('system-settings')).toBeInTheDocument();
      });
    });
  });

  // Data Display Tests
  describe('Data Display', () => {
    test('displays correct analytics data', () => {
      renderDashboard();
      expect(screen.getByText('24,521')).toBeInTheDocument(); // Total Users
      expect(screen.getByText('1,284')).toBeInTheDocument(); // Active Tenants
      expect(screen.getByText('$128,450')).toBeInTheDocument(); // Monthly Revenue
      expect(screen.getByText('2.4%')).toBeInTheDocument(); // Churn Rate
    });

    test('displays percentage changes for metrics', () => {
      renderDashboard();
      expect(screen.getByText(/12%/i)).toBeInTheDocument();
      expect(screen.getByText(/8%/i)).toBeInTheDocument();
      expect(screen.getByText(/15%/i)).toBeInTheDocument();
      expect(screen.getByText(/0.3%/i)).toBeInTheDocument();
    });

    test('displays recent activity items', () => {
      renderDashboard();
      expect(screen.getByText(/New tenant registered/i)).toBeInTheDocument();
      expect(screen.getByText(/Subscription upgrade/i)).toBeInTheDocument();
      expect(screen.getByText(/Failed payment/i)).toBeInTheDocument();
      expect(screen.getByText(/System update/i)).toBeInTheDocument();
    });
  });

  // Responsive Tests
  describe('Responsiveness', () => {
    test('adapts layout for mobile view', () => {
      // Mock a mobile viewport
      global.innerWidth = 480;
      global.dispatchEvent(new Event('resize'));
      
      renderDashboard();
      
      // Check if the layout has adapted (specific checks would depend on your responsive design)
      const analyticsCards = screen.getAllByText(/Since last month/i);
      expect(analyticsCards.length).toBe(4);
      
      // Reset viewport
      global.innerWidth = 1024;
      global.dispatchEvent(new Event('resize'));
    });
  });
});

/**
 * Manual Test Script for SaaS Admin Dashboard
 * 
 * This section provides manual testing steps to verify the dashboard functionality
 * when automated tests are not sufficient.
 */

/*
MANUAL TEST SCRIPT

1. Visual Appearance Tests
   - Verify all cards have consistent styling (shadows, borders, padding)
   - Confirm color scheme matches the design system
   - Check that icons are properly aligned and sized
   - Verify typography hierarchy (headers, values, labels)
   - Ensure responsive layout works on different devices

2. Interactive Element Tests
   - Click all navigation tabs and verify correct content loads
   - Test hover states on buttons and cards
   - Verify dropdown menus open and close correctly
   - Test filter functionality if available
   - Verify that action buttons trigger appropriate modals/actions

3. Data Visualization Tests
   - Verify charts render correctly with sample data
   - Check tooltips on hover for charts
   - Test date range selectors if available
   - Verify data updates when filters are applied

4. Cross-browser Testing
   - Test in Chrome, Firefox, Safari, and Edge
   - Verify consistent appearance across browsers
   - Check for any JavaScript errors in console

5. Accessibility Tests
   - Verify proper heading structure
   - Check color contrast meets WCAG standards
   - Test keyboard navigation through all interactive elements
   - Verify screen reader compatibility

6. Performance Tests
   - Check initial load time of dashboard
   - Verify smooth transitions between tabs
   - Test with larger datasets to ensure performance

7. Integration Tests
   - Verify sidebar navigation links to correct dashboard sections
   - Test breadcrumb navigation if available
   - Check that user permissions correctly restrict access to sections
   - Verify that data changes in one section reflect in others if related
*/

export default SaaSAdminDashboardTest;
