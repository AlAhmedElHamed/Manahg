/**
 * Integration Tests for Vendor Workflow
 * Tests complete vendor management and listing workflows
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import VendorDashboard from '../../components/marketplace/vendor/VendorDashboard';
import ListingManager from '../../components/marketplace/vendor/ListingManager';
import { mockAPI, testUtils } from './setup';

// Mock API services
jest.mock('../../services/marketplaceAPI');
jest.mock('../../services/vendorAPI');

const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
);

describe('Vendor Workflow Integration Tests', () => {
  const mockVendor = {
    id: 'vendor-1',
    name: 'Test Vendor',
    email: 'vendor@test.com',
    role: 'vendor',
    status: 'approved',
    joinDate: '2023-01-15',
    totalSales: 1250,
    rating: 4.8,
    listings: 12
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock authentication
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
      if (key === 'user') return JSON.stringify(mockVendor);
      if (key === 'token') return 'mock-jwt-token';
      return null;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Vendor Dashboard Integration', () => {
    it('should load and display vendor dashboard with analytics', async () => {
      const mockDashboardData = {
        analytics: {
          totalRevenue: 15750.50,
          totalSales: 1250,
          averageRating: 4.8,
          activeListings: 12,
          pendingPayouts: 2340.75,
          monthlyGrowth: 15.3
        },
        recentSales: [
          {
            id: 'sale-1',
            itemTitle: 'Advanced React Course',
            amount: 99.99,
            date: '2024-01-15',
            customer: 'John Doe'
          }
        ],
        topPerformingItems: [
          {
            id: 'item-1',
            title: 'Advanced React Course',
            sales: 156,
            revenue: 15594.44
          }
        ]
      };

      mockAPI.getVendorDashboard = jest.fn().mockResolvedValue(mockDashboardData);

      render(
        <TestWrapper>
          <VendorDashboard vendorId={mockVendor.id} />
        </TestWrapper>
      );

      // Check loading state
      expect(screen.getByText('Loading dashboard...')).toBeInTheDocument();

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByText('$15,750.50')).toBeInTheDocument();
        expect(screen.getByText('1,250')).toBeInTheDocument();
        expect(screen.getByText('4.8')).toBeInTheDocument();
        expect(screen.getByText('12')).toBeInTheDocument();
      });

      // Check recent sales
      expect(screen.getByText('Advanced React Course')).toBeInTheDocument();
      expect(screen.getByText('$99.99')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();

      // Verify API was called with correct parameters
      expect(mockAPI.getVendorDashboard).toHaveBeenCalledWith(mockVendor.id);
    });

    it('should handle dashboard navigation', async () => {
      const user = userEvent.setup();
      mockAPI.getVendorDashboard = jest.fn().mockResolvedValue({ analytics: {}, recentSales: [], topPerformingItems: [] });

      render(
        <TestWrapper>
          <VendorDashboard vendorId={mockVendor.id} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
      });

      // Navigate to different sections
      await user.click(screen.getByText('Manage Listings'));
      expect(window.location.pathname).toBe('/vendor/listings');

      await user.click(screen.getByText('Analytics'));
      expect(window.location.pathname).toBe('/vendor/analytics');

      await user.click(screen.getByText('Payouts'));
      expect(window.location.pathname).toBe('/vendor/payouts');
    });
  });

  describe('Listing Management Integration', () => {
    it('should create a new listing end-to-end', async () => {
      const user = userEvent.setup();
      const mockListings = [];
      
      mockAPI.getVendorListings = jest.fn().mockResolvedValue(mockListings);
      mockAPI.createListing = jest.fn().mockResolvedValue({
        id: 'new-listing-1',
        title: 'New Test Course',
        status: 'draft'
      });
      mockAPI.getCategories = jest.fn().mockResolvedValue([
        { id: 'programming', name: 'Programming' },
        { id: 'design', name: 'Design' }
      ]);

      render(
        <TestWrapper>
          <ListingManager vendorId={mockVendor.id} />
        </TestWrapper>
      );

      // Wait for initial load
      await waitFor(() => {
        expect(screen.getByText('Create New Listing')).toBeInTheDocument();
      });

      // Click create new listing
      await user.click(screen.getByText('Create New Listing'));

      // Fill out the form
      await user.type(screen.getByLabelText('Course Title'), 'New Test Course');
      await user.type(screen.getByLabelText('Description'), 'This is a comprehensive test course');
      await user.type(screen.getByLabelText('Price'), '149.99');
      
      // Select category
      await user.selectOptions(screen.getByLabelText('Category'), 'programming');
      
      // Add tags
      await user.type(screen.getByLabelText('Tags'), 'javascript,react,testing');
      
      // Add features
      await user.click(screen.getByLabelText('Video Content'));
      await user.click(screen.getByLabelText('Assignments'));
      await user.click(screen.getByLabelText('Certificate'));

      // Submit form
      await user.click(screen.getByText('Create Listing'));

      // Verify API call
      await waitFor(() => {
        expect(mockAPI.createListing).toHaveBeenCalledWith({
          vendorId: mockVendor.id,
          title: 'New Test Course',
          description: 'This is a comprehensive test course',
          price: 149.99,
          category: 'programming',
          tags: ['javascript', 'react', 'testing'],
          features: ['Video Content', 'Assignments', 'Certificate']
        });
      });

      // Check success message
      expect(screen.getByText('Listing created successfully!')).toBeInTheDocument();
    });

    it('should edit an existing listing', async () => {
      const user = userEvent.setup();
      const mockListings = [
        {
          id: 'listing-1',
          title: 'Existing Course',
          description: 'Original description',
          price: 99.99,
          category: 'programming',
          status: 'published',
          tags: ['javascript'],
          features: ['Video Content']
        }
      ];
      
      mockAPI.getVendorListings = jest.fn().mockResolvedValue(mockListings);
      mockAPI.updateListing = jest.fn().mockResolvedValue({
        ...mockListings[0],
        title: 'Updated Course Title',
        price: 129.99
      });

      render(
        <TestWrapper>
          <ListingManager vendorId={mockVendor.id} />
        </TestWrapper>
      );

      // Wait for listings to load
      await waitFor(() => {
        expect(screen.getByText('Existing Course')).toBeInTheDocument();
      });

      // Click edit button
      await user.click(screen.getByTestId('edit-listing-listing-1'));

      // Update fields
      const titleInput = screen.getByDisplayValue('Existing Course');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Course Title');
      
      const priceInput = screen.getByDisplayValue('99.99');
      await user.clear(priceInput);
      await user.type(priceInput, '129.99');

      // Save changes
      await user.click(screen.getByText('Save Changes'));

      // Verify API call
      await waitFor(() => {
        expect(mockAPI.updateListing).toHaveBeenCalledWith('listing-1', {
          title: 'Updated Course Title',
          price: 129.99,
          description: 'Original description',
          category: 'programming',
          tags: ['javascript'],
          features: ['Video Content']
        });
      });

      // Check success message
      expect(screen.getByText('Listing updated successfully!')).toBeInTheDocument();
    });

    it('should handle listing status changes', async () => {
      const user = userEvent.setup();
      const mockListings = [
        {
          id: 'listing-1',
          title: 'Test Course',
          status: 'draft'
        }
      ];
      
      mockAPI.getVendorListings = jest.fn().mockResolvedValue(mockListings);
      mockAPI.updateListingStatus = jest.fn().mockResolvedValue({ success: true });

      render(
        <TestWrapper>
          <ListingManager vendorId={mockVendor.id} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Test Course')).toBeInTheDocument();
      });

      // Publish the listing
      await user.click(screen.getByTestId('publish-listing-listing-1'));

      // Confirm publication
      await user.click(screen.getByText('Confirm'));

      await waitFor(() => {
        expect(mockAPI.updateListingStatus).toHaveBeenCalledWith('listing-1', 'published');
      });

      expect(screen.getByText('Listing published successfully!')).toBeInTheDocument();
    });
  });

  describe('Vendor Analytics Integration', () => {
    it('should display comprehensive analytics data', async () => {
      const mockAnalytics = {
        revenue: {
          total: 15750.50,
          thisMonth: 2340.75,
          lastMonth: 1890.25,
          growth: 23.8
        },
        sales: {
          total: 1250,
          thisMonth: 89,
          lastMonth: 72,
          conversionRate: 3.2
        },
        traffic: {
          views: 45230,
          uniqueVisitors: 12450,
          bounceRate: 32.1
        },
        topItems: [
          {
            id: 'item-1',
            title: 'Advanced React Course',
            sales: 156,
            revenue: 15594.44,
            rating: 4.8
          }
        ]
      };

      mockAPI.getVendorAnalytics = jest.fn().mockResolvedValue(mockAnalytics);

      render(
        <TestWrapper>
          <VendorDashboard vendorId={mockVendor.id} activeTab="analytics" />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('$15,750.50')).toBeInTheDocument();
        expect(screen.getByText('$2,340.75')).toBeInTheDocument();
        expect(screen.getByText('23.8%')).toBeInTheDocument();
        expect(screen.getByText('1,250')).toBeInTheDocument();
        expect(screen.getByText('3.2%')).toBeInTheDocument();
      });

      // Check top performing items
      expect(screen.getByText('Advanced React Course')).toBeInTheDocument();
      expect(screen.getByText('156 sales')).toBeInTheDocument();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle API errors gracefully', async () => {
      mockAPI.getVendorDashboard = jest.fn().mockRejectedValue(new Error('API Error'));

      render(
        <TestWrapper>
          <VendorDashboard vendorId={mockVendor.id} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Failed to load dashboard data')).toBeInTheDocument();
        expect(screen.getByText('Retry')).toBeInTheDocument();
      });
    });

    it('should handle unauthorized access', async () => {
      // Mock unauthorized response
      mockAPI.getVendorDashboard = jest.fn().mockRejectedValue({
        status: 401,
        message: 'Unauthorized'
      });

      render(
        <TestWrapper>
          <VendorDashboard vendorId={mockVendor.id} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Access denied')).toBeInTheDocument();
        expect(screen.getByText('Please verify your vendor status')).toBeInTheDocument();
      });
    });

    it('should validate form inputs', async () => {
      const user = userEvent.setup();
      mockAPI.getVendorListings = jest.fn().mockResolvedValue([]);
      mockAPI.getCategories = jest.fn().mockResolvedValue([]);

      render(
        <TestWrapper>
          <ListingManager vendorId={mockVendor.id} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Create New Listing')).toBeInTheDocument();
      });

      await user.click(screen.getByText('Create New Listing'));

      // Try to submit empty form
      await user.click(screen.getByText('Create Listing'));

      // Check validation errors
      expect(screen.getByText('Title is required')).toBeInTheDocument();
      expect(screen.getByText('Description is required')).toBeInTheDocument();
      expect(screen.getByText('Price must be greater than 0')).toBeInTheDocument();
      expect(screen.getByText('Category is required')).toBeInTheDocument();
    });
  });

  describe('Performance and Optimization', () => {
    it('should implement pagination for large listing sets', async () => {
      const user = userEvent.setup();
      const largeMockListings = Array.from({ length: 50 }, (_, i) => ({
        id: `listing-${i}`,
        title: `Course ${i}`,
        status: 'published'
      }));
      
      mockAPI.getVendorListings = jest.fn().mockResolvedValue({
        listings: largeMockListings.slice(0, 10),
        total: 50,
        page: 1,
        totalPages: 5
      });

      render(
        <TestWrapper>
          <ListingManager vendorId={mockVendor.id} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Course 0')).toBeInTheDocument();
        expect(screen.getByText('Course 9')).toBeInTheDocument();
      });

      // Check pagination controls
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
      expect(screen.getByText('Next')).toBeInTheDocument();

      // Navigate to next page
      await user.click(screen.getByText('Next'));

      expect(mockAPI.getVendorListings).toHaveBeenCalledWith(mockVendor.id, { page: 2, limit: 10 });
    });
  });
});