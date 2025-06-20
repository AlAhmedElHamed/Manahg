/**
 * Unit Tests for RecommendationEngine Component
 * Tests AI-powered recommendation functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecommendationEngine from '../../components/marketplace/ai/RecommendationEngine';
import { mockAPI, testUtils, performanceUtils } from './setup';

// Mock the API module
jest.mock('../../services/marketplaceAPI', () => ({
  getRecommendations: jest.fn(),
  trackRecommendationClick: jest.fn()
}));

describe('RecommendationEngine Component', () => {
  const mockUser = testUtils.createTestUser();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render recommendation tabs correctly', () => {
      render(<RecommendationEngine userId={mockUser.id} />);
      
      expect(screen.getByText('For You')).toBeInTheDocument();
      expect(screen.getByText('Trending')).toBeInTheDocument();
      expect(screen.getByText('Similar')).toBeInTheDocument();
      expect(screen.getByText('Popular')).toBeInTheDocument();
    });

    it('should show loading state initially', () => {
      render(<RecommendationEngine userId={mockUser.id} />);
      
      expect(screen.getByText('Loading recommendations...')).toBeInTheDocument();
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });

    it('should render recommendation cards when data is loaded', async () => {
      mockAPI.getRecommendations.mockResolvedValue([
        {
          id: '1',
          title: 'Advanced React Course',
          price: 99.99,
          rating: 4.8,
          reason: 'Based on your interests'
        }
      ]);

      render(<RecommendationEngine userId={mockUser.id} />);
      
      await waitFor(() => {
        expect(screen.getByText('Advanced React Course')).toBeInTheDocument();
        expect(screen.getByText('$99.99')).toBeInTheDocument();
        expect(screen.getByText('★ 4.8')).toBeInTheDocument();
        expect(screen.getByText('Based on your interests')).toBeInTheDocument();
      });
    });
  });

  describe('Tab Navigation', () => {
    it('should switch between recommendation types', async () => {
      const user = userEvent.setup();
      render(<RecommendationEngine userId={mockUser.id} />);
      
      // Click on Trending tab
      await user.click(screen.getByText('Trending'));
      expect(screen.getByText('Trending')).toHaveClass('active');
      
      // Click on Similar tab
      await user.click(screen.getByText('Similar'));
      expect(screen.getByText('Similar')).toHaveClass('active');
    });

    it('should load different recommendations for each tab', async () => {
      const user = userEvent.setup();
      mockAPI.getRecommendations
        .mockResolvedValueOnce([{ id: '1', title: 'Personalized Course' }])
        .mockResolvedValueOnce([{ id: '2', title: 'Trending Course' }]);

      render(<RecommendationEngine userId={mockUser.id} />);
      
      // Wait for initial load
      await waitFor(() => {
        expect(screen.getByText('Personalized Course')).toBeInTheDocument();
      });
      
      // Switch to trending tab
      await user.click(screen.getByText('Trending'));
      
      await waitFor(() => {
        expect(screen.getByText('Trending Course')).toBeInTheDocument();
      });
      
      expect(mockAPI.getRecommendations).toHaveBeenCalledTimes(2);
    });
  });

  describe('Recommendation Interactions', () => {
    it('should handle recommendation card clicks', async () => {
      const user = userEvent.setup();
      mockAPI.getRecommendations.mockResolvedValue([
        { id: '1', title: 'Test Course', price: 99.99 }
      ]);

      render(<RecommendationEngine userId={mockUser.id} />);
      
      await waitFor(() => {
        expect(screen.getByText('Test Course')).toBeInTheDocument();
      });
      
      const courseCard = screen.getByTestId('recommendation-card-1');
      await user.click(courseCard);
      
      expect(mockAPI.trackRecommendationClick).toHaveBeenCalledWith({
        userId: mockUser.id,
        itemId: '1',
        recommendationType: 'collaborative',
        position: 0
      });
    });

    it('should handle refresh button click', async () => {
      const user = userEvent.setup();
      mockAPI.getRecommendations.mockResolvedValue([]);

      render(<RecommendationEngine userId={mockUser.id} />);
      
      const refreshButton = screen.getByTestId('refresh-recommendations');
      await user.click(refreshButton);
      
      expect(mockAPI.getRecommendations).toHaveBeenCalledTimes(2);
    });
  });

  describe('Error Handling', () => {
    it('should display error message when API fails', async () => {
      mockAPI.getRecommendations.mockRejectedValue(new Error('API Error'));

      render(<RecommendationEngine userId={mockUser.id} />);
      
      await waitFor(() => {
        expect(screen.getByText('Failed to load recommendations')).toBeInTheDocument();
        expect(screen.getByText('Try Again')).toBeInTheDocument();
      });
    });

    it('should retry loading recommendations on error', async () => {
      const user = userEvent.setup();
      mockAPI.getRecommendations
        .mockRejectedValueOnce(new Error('API Error'))
        .mockResolvedValueOnce([{ id: '1', title: 'Retry Success' }]);

      render(<RecommendationEngine userId={mockUser.id} />);
      
      await waitFor(() => {
        expect(screen.getByText('Try Again')).toBeInTheDocument();
      });
      
      await user.click(screen.getByText('Try Again'));
      
      await waitFor(() => {
        expect(screen.getByText('Retry Success')).toBeInTheDocument();
      });
    });
  });

  describe('Empty States', () => {
    it('should show empty state when no recommendations available', async () => {
      mockAPI.getRecommendations.mockResolvedValue([]);

      render(<RecommendationEngine userId={mockUser.id} />);
      
      await waitFor(() => {
        expect(screen.getByText('No recommendations available')).toBeInTheDocument();
        expect(screen.getByText('Check back later for personalized suggestions')).toBeInTheDocument();
      });
    });
  });

  describe('Performance', () => {
    it('should render within acceptable time limits', async () => {
      mockAPI.getRecommendations.mockResolvedValue([
        { id: '1', title: 'Course 1' },
        { id: '2', title: 'Course 2' },
        { id: '3', title: 'Course 3' }
      ]);

      const { renderTime } = performanceUtils.measureRenderTime(() => {
        render(<RecommendationEngine userId={mockUser.id} />);
      });
      
      // Should render within 100ms
      expect(renderTime).toBeLessThan(100);
    });

    it('should handle large recommendation lists efficiently', async () => {
      const largeRecommendationList = Array.from({ length: 50 }, (_, i) => ({
        id: `item-${i}`,
        title: `Course ${i}`,
        price: 99.99
      }));
      
      mockAPI.getRecommendations.mockResolvedValue(largeRecommendationList);

      const { renderTime } = performanceUtils.measureRenderTime(() => {
        render(<RecommendationEngine userId={mockUser.id} />);
      });
      
      // Should handle large lists within 200ms
      expect(renderTime).toBeLessThan(200);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<RecommendationEngine userId={mockUser.id} />);
      
      const tabList = screen.getByRole('tablist');
      expect(tabList).toHaveAttribute('aria-label', 'Recommendation types');
      
      const tabs = screen.getAllByRole('tab');
      tabs.forEach(tab => {
        expect(tab).toHaveAttribute('aria-selected');
      });
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      render(<RecommendationEngine userId={mockUser.id} />);
      
      const firstTab = screen.getByText('For You');
      firstTab.focus();
      
      // Navigate with arrow keys
      await user.keyboard('{ArrowRight}');
      expect(screen.getByText('Trending')).toHaveFocus();
      
      await user.keyboard('{ArrowRight}');
      expect(screen.getByText('Similar')).toHaveFocus();
    });

    it('should announce loading states to screen readers', () => {
      render(<RecommendationEngine userId={mockUser.id} />);
      
      const loadingRegion = screen.getByRole('status');
      expect(loadingRegion).toHaveAttribute('aria-live', 'polite');
      expect(loadingRegion).toHaveTextContent('Loading recommendations...');
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375
      });
      
      render(<RecommendationEngine userId={mockUser.id} />);
      
      const container = screen.getByTestId('recommendation-engine');
      expect(container).toHaveClass('mobile-layout');
    });
  });

  describe('Caching', () => {
    it('should cache recommendations to avoid unnecessary API calls', async () => {
      mockAPI.getRecommendations.mockResolvedValue([
        { id: '1', title: 'Cached Course' }
      ]);

      const { rerender } = render(<RecommendationEngine userId={mockUser.id} />);
      
      await waitFor(() => {
        expect(screen.getByText('Cached Course')).toBeInTheDocument();
      });
      
      // Re-render with same props
      rerender(<RecommendationEngine userId={mockUser.id} />);
      
      // Should not make additional API calls
      expect(mockAPI.getRecommendations).toHaveBeenCalledTimes(1);
    });
  });
});