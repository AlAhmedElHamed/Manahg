/**
 * End-to-End Tests for Marketplace
 * Tests complete user journeys through the marketplace
 */

describe('Marketplace E2E Tests', () => {
  beforeEach(() => {
    // Set up test environment
    cy.visit('/marketplace');
    
    // Enable mock data for consistent testing
    cy.window().then((win) => {
      win.localStorage.setItem('mockDataConfig', JSON.stringify({
        enabled: true,
        features: {
          marketplace: true,
          recommendations: true,
          search: true,
          vendors: true
        },
        delay: { min: 100, max: 300 },
        errorRate: 0
      }));
    });
  });

  describe('Marketplace Browse Journey', () => {
    it('should allow users to browse and discover marketplace items', () => {
      // Check marketplace homepage loads
      cy.get('[data-testid="marketplace-home"]').should('be.visible');
      cy.get('[data-testid="search-bar"]').should('be.visible');
      cy.get('[data-testid="category-navigation"]').should('be.visible');
      
      // Check featured items section
      cy.get('[data-testid="featured-section"]').should('be.visible');
      cy.get('[data-testid="featured-item"]').should('have.length.at.least', 1);
      
      // Check trending section
      cy.get('[data-testid="trending-section"]').should('be.visible');
      cy.get('[data-testid="trending-item"]').should('have.length.at.least', 1);
      
      // Browse by category
      cy.get('[data-testid="category-programming"]').click();
      cy.url().should('include', '/marketplace/category/programming');
      
      // Check category page loads with items
      cy.get('[data-testid="category-items"]').should('be.visible');
      cy.get('[data-testid="marketplace-item"]').should('have.length.at.least', 1);
      
      // Check filters are available
      cy.get('[data-testid="filter-sidebar"]').should('be.visible');
      cy.get('[data-testid="price-filter"]').should('be.visible');
      cy.get('[data-testid="rating-filter"]').should('be.visible');
    });

    it('should provide effective search functionality', () => {
      // Perform search
      cy.get('[data-testid="search-input"]').type('React');
      cy.get('[data-testid="search-button"]').click();
      
      // Check search results
      cy.url().should('include', '/marketplace/search?q=React');
      cy.get('[data-testid="search-results"]').should('be.visible');
      cy.get('[data-testid="search-result-item"]').should('have.length.at.least', 1);
      
      // Check search suggestions
      cy.get('[data-testid="search-input"]').clear().type('Java');
      cy.get('[data-testid="search-suggestions"]').should('be.visible');
      cy.get('[data-testid="suggestion-item"]').should('have.length.at.least', 1);
      
      // Select a suggestion
      cy.get('[data-testid="suggestion-item"]').first().click();
      cy.get('[data-testid="search-results"]').should('be.visible');
    });

    it('should show detailed item information', () => {
      // Click on a marketplace item
      cy.get('[data-testid="marketplace-item"]').first().click();
      
      // Check item detail page
      cy.get('[data-testid="item-detail"]').should('be.visible');
      cy.get('[data-testid="item-title"]').should('be.visible');
      cy.get('[data-testid="item-description"]').should('be.visible');
      cy.get('[data-testid="item-price"]').should('be.visible');
      cy.get('[data-testid="item-rating"]').should('be.visible');
      
      // Check vendor information
      cy.get('[data-testid="vendor-info"]').should('be.visible');
      cy.get('[data-testid="vendor-name"]').should('be.visible');
      cy.get('[data-testid="vendor-rating"]').should('be.visible');
      
      // Check features and tags
      cy.get('[data-testid="item-features"]').should('be.visible');
      cy.get('[data-testid="item-tags"]').should('be.visible');
      
      // Check reviews section
      cy.get('[data-testid="reviews-section"]').should('be.visible');
      cy.get('[data-testid="review-item"]').should('have.length.at.least', 1);
    });
  });

  describe('AI Recommendations Journey', () => {
    it('should display personalized recommendations', () => {
      // Login as a user to get personalized recommendations
      cy.login('student@test.com', 'password123');
      cy.visit('/marketplace');
      
      // Check recommendation engine
      cy.get('[data-testid="recommendation-engine"]').should('be.visible');
      cy.get('[data-testid="recommendation-tabs"]').should('be.visible');
      
      // Check different recommendation types
      cy.get('[data-testid="tab-for-you"]').should('have.class', 'active');
      cy.get('[data-testid="recommendation-card"]').should('have.length.at.least', 1);
      
      // Switch to trending recommendations
      cy.get('[data-testid="tab-trending"]').click();
      cy.get('[data-testid="tab-trending"]').should('have.class', 'active');
      cy.get('[data-testid="recommendation-card"]').should('have.length.at.least', 1);
      
      // Switch to similar recommendations
      cy.get('[data-testid="tab-similar"]').click();
      cy.get('[data-testid="tab-similar"]').should('have.class', 'active');
      
      // Check recommendation reasons
      cy.get('[data-testid="recommendation-reason"]').should('be.visible');
    });

    it('should track recommendation interactions', () => {
      cy.login('student@test.com', 'password123');
      cy.visit('/marketplace');
      
      // Click on a recommendation
      cy.get('[data-testid="recommendation-card"]').first().click();
      
      // Verify tracking (check network request)
      cy.intercept('POST', '/api/marketplace/recommendations/track').as('trackRecommendation');
      cy.wait('@trackRecommendation').then((interception) => {
        expect(interception.request.body).to.have.property('userId');
        expect(interception.request.body).to.have.property('itemId');
        expect(interception.request.body).to.have.property('recommendationType');
      });
    });
  });

  describe('Vendor Dashboard Journey', () => {
    it('should allow vendors to manage their listings', () => {
      // Login as vendor
      cy.login('vendor@test.com', 'password123');
      cy.visit('/vendor/dashboard');
      
      // Check dashboard loads
      cy.get('[data-testid="vendor-dashboard"]').should('be.visible');
      cy.get('[data-testid="dashboard-analytics"]').should('be.visible');
      
      // Check key metrics
      cy.get('[data-testid="total-revenue"]').should('be.visible');
      cy.get('[data-testid="total-sales"]').should('be.visible');
      cy.get('[data-testid="average-rating"]').should('be.visible');
      cy.get('[data-testid="active-listings"]').should('be.visible');
      
      // Navigate to listing management
      cy.get('[data-testid="manage-listings-btn"]').click();
      cy.url().should('include', '/vendor/listings');
      
      // Check listings page
      cy.get('[data-testid="listing-manager"]').should('be.visible');
      cy.get('[data-testid="create-listing-btn"]').should('be.visible');
      cy.get('[data-testid="listing-item"]').should('have.length.at.least', 0);
    });

    it('should allow vendors to create new listings', () => {
      cy.login('vendor@test.com', 'password123');
      cy.visit('/vendor/listings');
      
      // Click create new listing
      cy.get('[data-testid="create-listing-btn"]').click();
      
      // Fill out listing form
      cy.get('[data-testid="listing-title"]').type('E2E Test Course');
      cy.get('[data-testid="listing-description"]').type('This is a comprehensive test course created via E2E testing');
      cy.get('[data-testid="listing-price"]').type('199.99');
      
      // Select category
      cy.get('[data-testid="listing-category"]').select('programming');
      
      // Add tags
      cy.get('[data-testid="listing-tags"]').type('testing,cypress,e2e');
      
      // Select features
      cy.get('[data-testid="feature-video-content"]').check();
      cy.get('[data-testid="feature-assignments"]').check();
      cy.get('[data-testid="feature-certificate"]').check();
      
      // Submit form
      cy.get('[data-testid="create-listing-submit"]').click();
      
      // Check success message
      cy.get('[data-testid="success-message"]').should('contain', 'Listing created successfully');
      
      // Verify listing appears in list
      cy.get('[data-testid="listing-item"]').should('contain', 'E2E Test Course');
    });

    it('should allow vendors to edit existing listings', () => {
      cy.login('vendor@test.com', 'password123');
      cy.visit('/vendor/listings');
      
      // Click edit on first listing
      cy.get('[data-testid="edit-listing-btn"]').first().click();
      
      // Update title
      cy.get('[data-testid="listing-title"]').clear().type('Updated Course Title');
      
      // Update price
      cy.get('[data-testid="listing-price"]').clear().type('249.99');
      
      // Save changes
      cy.get('[data-testid="save-listing-btn"]').click();
      
      // Check success message
      cy.get('[data-testid="success-message"]').should('contain', 'Listing updated successfully');
      
      // Verify changes
      cy.get('[data-testid="listing-item"]').should('contain', 'Updated Course Title');
      cy.get('[data-testid="listing-item"]').should('contain', '$249.99');
    });
  });

  describe('Admin Management Journey', () => {
    it('should allow admins to manage marketplace', () => {
      // Login as admin
      cy.login('admin@test.com', 'password123');
      cy.visit('/admin/marketplace');
      
      // Check admin dashboard
      cy.get('[data-testid="admin-marketplace"]').should('be.visible');
      cy.get('[data-testid="admin-navigation"]').should('be.visible');
      
      // Check review queue
      cy.get('[data-testid="review-queue-btn"]').click();
      cy.get('[data-testid="review-queue"]').should('be.visible');
      cy.get('[data-testid="pending-review-item"]').should('have.length.at.least', 0);
      
      // Check vendor management
      cy.get('[data-testid="vendor-management-btn"]').click();
      cy.get('[data-testid="vendor-management"]').should('be.visible');
      cy.get('[data-testid="vendor-list"]').should('be.visible');
      
      // Check category management
      cy.get('[data-testid="category-management-btn"]').click();
      cy.get('[data-testid="category-manager"]').should('be.visible');
      cy.get('[data-testid="category-list"]').should('be.visible');
    });

    it('should allow admins to approve/reject listings', () => {
      cy.login('admin@test.com', 'password123');
      cy.visit('/admin/marketplace/review-queue');
      
      // Check if there are pending reviews
      cy.get('body').then(($body) => {
        if ($body.find('[data-testid="pending-review-item"]').length > 0) {
          // Approve a listing
          cy.get('[data-testid="approve-listing-btn"]').first().click();
          cy.get('[data-testid="approval-reason"]').type('Meets all quality standards');
          cy.get('[data-testid="confirm-approval-btn"]').click();
          
          // Check success message
          cy.get('[data-testid="success-message"]').should('contain', 'Listing approved');
        }
      });
    });
  });

  describe('Performance and Accessibility', () => {
    it('should load marketplace pages within acceptable time', () => {
      // Measure page load time
      const start = Date.now();
      cy.visit('/marketplace');
      cy.get('[data-testid="marketplace-home"]').should('be.visible').then(() => {
        const loadTime = Date.now() - start;
        expect(loadTime).to.be.lessThan(3000); // Should load within 3 seconds
      });
    });

    it('should be accessible with keyboard navigation', () => {
      cy.visit('/marketplace');
      
      // Test tab navigation
      cy.get('body').tab();
      cy.focused().should('have.attr', 'data-testid', 'search-input');
      
      cy.focused().tab();
      cy.focused().should('have.attr', 'data-testid', 'search-button');
      
      // Test arrow key navigation in recommendation tabs
      cy.get('[data-testid="recommendation-tabs"]').focus();
      cy.focused().type('{rightarrow}');
      cy.get('[data-testid="tab-trending"]').should('have.class', 'active');
    });

    it('should have proper ARIA labels and roles', () => {
      cy.visit('/marketplace');
      
      // Check main navigation
      cy.get('[data-testid="marketplace-nav"]').should('have.attr', 'role', 'navigation');
      
      // Check search functionality
      cy.get('[data-testid="search-input"]').should('have.attr', 'aria-label');
      
      // Check recommendation tabs
      cy.get('[data-testid="recommendation-tabs"]').should('have.attr', 'role', 'tablist');
      cy.get('[data-testid="tab-for-you"]').should('have.attr', 'role', 'tab');
      
      // Check item cards
      cy.get('[data-testid="marketplace-item"]').first().should('have.attr', 'role', 'article');
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', () => {
      // Simulate network failure
      cy.intercept('GET', '/api/marketplace/items', { forceNetworkError: true }).as('getItemsError');
      
      cy.visit('/marketplace');
      
      // Check error message appears
      cy.get('[data-testid="error-message"]').should('be.visible');
      cy.get('[data-testid="retry-button"]').should('be.visible');
      
      // Test retry functionality
      cy.intercept('GET', '/api/marketplace/items', { fixture: 'marketplace-items.json' }).as('getItemsSuccess');
      cy.get('[data-testid="retry-button"]').click();
      
      cy.wait('@getItemsSuccess');
      cy.get('[data-testid="marketplace-home"]').should('be.visible');
    });

    it('should handle empty search results', () => {
      cy.visit('/marketplace');
      
      // Search for something that returns no results
      cy.get('[data-testid="search-input"]').type('nonexistentcourse12345');
      cy.get('[data-testid="search-button"]').click();
      
      // Check empty state
      cy.get('[data-testid="empty-search-results"]').should('be.visible');
      cy.get('[data-testid="empty-search-message"]').should('contain', 'No results found');
      cy.get('[data-testid="search-suggestions"]').should('be.visible');
    });
  });

  describe('Mobile Responsiveness', () => {
    it('should work properly on mobile devices', () => {
      cy.viewport('iphone-x');
      cy.visit('/marketplace');
      
      // Check mobile layout
      cy.get('[data-testid="mobile-menu-toggle"]').should('be.visible');
      cy.get('[data-testid="marketplace-home"]').should('be.visible');
      
      // Test mobile navigation
      cy.get('[data-testid="mobile-menu-toggle"]').click();
      cy.get('[data-testid="mobile-menu"]').should('be.visible');
      
      // Test mobile search
      cy.get('[data-testid="search-input"]').should('be.visible');
      cy.get('[data-testid="search-input"]').type('React');
      
      // Check mobile-optimized results
      cy.get('[data-testid="mobile-search-results"]').should('be.visible');
    });
  });
});