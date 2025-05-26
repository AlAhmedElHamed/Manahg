/**
 * E2E Tests using mock data
 * Tests key user flows with mock data enabled
 */

describe('Mock Data E2E Tests', () => {
  beforeEach(() => {
    // Enable mock data for testing
    cy.window().then((win) => {
      win.localStorage.setItem('mockDataConfig', JSON.stringify({
        enabled: true,
        features: {
          courses: true,
          users: true,
          funnels: true,
          transactions: true,
          analytics: true,
          dashboard: true
        },
        delay: {
          min: 0,
          max: 10
        },
        errorRate: 0
      }));
    });
  });

  describe('Student User Journey', () => {
    it('should allow a student to browse and enroll in a course', () => {
      // Visit the course list page
      cy.visit('/examples/course-list');
      cy.get('.course-list-example').should('be.visible');
      cy.get('.mock-data-indicator').should('be.visible');
      
      // Search for a course
      cy.get('.search-filter input').type('React');
      cy.get('.course-card').should('have.length.greaterThan', 0);
      
      // Click on the first course
      cy.get('.course-card').first().click();
      
      // Should navigate to course details page
      cy.url().should('include', '/course/');
      
      // Enroll in the course
      cy.get('.enroll-button').click();
      
      // Should show enrollment confirmation
      cy.get('.enrollment-confirmation').should('be.visible');
      cy.get('.enrollment-confirmation').should('contain', 'Successfully enrolled');
      
      // Navigate to student dashboard
      cy.visit('/student/dashboard');
      
      // Should show the enrolled course
      cy.get('.enrolled-courses').should('be.visible');
      cy.get('.course-card').should('contain', 'React');
    });
  });

  describe('Instructor User Journey', () => {
    it('should allow an instructor to create and publish a course', () => {
      // Visit the instructor dashboard
      cy.visit('/instructor/dashboard');
      cy.get('.instructor-dashboard').should('be.visible');
      
      // Create a new course
      cy.get('.create-course-button').click();
      
      // Fill out course details
      cy.get('#course-title').type('Test E2E Course');
      cy.get('#course-description').type('This is a test course created with E2E tests');
      cy.get('#course-category').select('Web Development');
      cy.get('#course-price').type('99.99');
      
      // Add a section
      cy.get('.add-section-button').click();
      cy.get('#section-title').type('Introduction');
      
      // Add a lesson
      cy.get('.add-lesson-button').click();
      cy.get('#lesson-title').type('Getting Started');
      cy.get('#lesson-content').type('Welcome to the course!');
      
      // Save the course
      cy.get('.save-course-button').click();
      
      // Should show success message
      cy.get('.success-message').should('be.visible');
      cy.get('.success-message').should('contain', 'Course saved successfully');
      
      // Publish the course
      cy.get('.publish-course-button').click();
      
      // Should show publish confirmation
      cy.get('.publish-confirmation').should('be.visible');
      cy.get('.publish-confirmation').should('contain', 'Course published successfully');
      
      // Navigate to courses list
      cy.visit('/instructor/courses');
      
      // Should show the new course
      cy.get('.course-list').should('contain', 'Test E2E Course');
    });
  });

  describe('Admin User Journey', () => {
    it('should allow an admin to manage mock data settings', () => {
      // Visit the admin dashboard
      cy.visit('/admin/dashboard');
      cy.get('.admin-dashboard').should('be.visible');
      
      // Navigate to developer tools
      cy.contains('Developer Tools').click();
      
      // Mock data controls should be visible
      cy.get('.mock-data-controls').should('be.visible');
      
      // Toggle global mock data off
      cy.get('.global-mock-toggle input').click();
      
      // Should update localStorage
      cy.window().then((win) => {
        const config = JSON.parse(win.localStorage.getItem('mockDataConfig'));
        expect(config.enabled).to.equal(false);
      });
      
      // Toggle specific feature
      cy.get('.feature-toggle').contains('Courses').parent().find('input').click();
      
      // Should update localStorage
      cy.window().then((win) => {
        const config = JSON.parse(win.localStorage.getItem('mockDataConfig'));
        expect(config.features.courses).to.equal(false);
      });
      
      // Update delay settings
      cy.get('#min-delay').clear().type('100');
      cy.get('#max-delay').clear().type('500');
      cy.get('.save-delay-button').click();
      
      // Should update localStorage
      cy.window().then((win) => {
        const config = JSON.parse(win.localStorage.getItem('mockDataConfig'));
        expect(config.delay.min).to.equal(100);
        expect(config.delay.max).to.equal(500);
      });
      
      // Run API usage scan
      cy.get('.scan-button').click();
      
      // Should show scan results
      cy.get('.scan-results').should('be.visible');
    });
  });

  describe('Funnel Builder Journey', () => {
    it('should allow creating and testing a funnel with mock data', () => {
      // Visit the funnel builder
      cy.visit('/funnels/builder');
      cy.get('.funnel-builder').should('be.visible');
      
      // Create a new funnel
      cy.get('.create-funnel-button').click();
      
      // Add a landing page node
      cy.get('.node-palette').contains('Landing Page').drag('.react-flow__pane');
      
      // Add a checkout node
      cy.get('.node-palette').contains('Checkout').drag('.react-flow__pane');
      
      // Connect the nodes
      cy.get('.react-flow__node').first().find('.output-handle').drag('.react-flow__node').eq(1).find('.input-handle');
      
      // Save the funnel
      cy.get('.save-funnel-button').click();
      
      // Should show success message
      cy.get('.success-message').should('be.visible');
      
      // Test the funnel with mock data
      cy.get('.test-funnel-button').click();
      
      // Should show test results with mock data
      cy.get('.test-results').should('be.visible');
      cy.get('.mock-data-indicator').should('be.visible');
      cy.get('.conversion-rate').should('be.visible');
    });
  });

  describe('Analytics Dashboard Journey', () => {
    it('should display analytics data from mock sources', () => {
      // Visit the analytics dashboard
      cy.visit('/analytics/dashboard');
      cy.get('.analytics-dashboard').should('be.visible');
      
      // Should show mock data indicator
      cy.get('.mock-data-indicator').should('be.visible');
      
      // Check revenue chart
      cy.get('.revenue-chart').should('be.visible');
      
      // Check user growth chart
      cy.get('.user-growth-chart').should('be.visible');
      
      // Check conversion metrics
      cy.get('.conversion-metrics').should('be.visible');
      
      // Filter by date range
      cy.get('.date-range-picker').click();
      cy.get('.date-range-picker').contains('Last 30 days').click();
      
      // Should update charts
      cy.get('.loading-indicator').should('not.exist');
      cy.get('.revenue-chart').should('be.visible');
      
      // Export report
      cy.get('.export-report-button').click();
      
      // Should show export confirmation
      cy.get('.export-confirmation').should('be.visible');
    });
  });
});
