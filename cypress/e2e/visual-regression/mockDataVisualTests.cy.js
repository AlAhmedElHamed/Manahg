/**
 * Visual regression tests for mock data components
 * Uses Cypress and Percy for visual testing
 */

describe('Mock Data Visual Regression Tests', () => {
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

  it('Course List should render correctly with mock data', () => {
    cy.visit('/examples/course-list');
    cy.get('.course-list-example').should('be.visible');
    cy.get('.mock-data-indicator').should('be.visible');
    cy.percySnapshot('Course List with Mock Data');
  });

  it('Admin Dashboard should render correctly with mock data', () => {
    cy.visit('/admin/dashboard');
    cy.get('.admin-dashboard').should('be.visible');
    cy.percySnapshot('Admin Dashboard with Mock Data');
  });

  it('Student Dashboard should render correctly with mock data', () => {
    cy.visit('/student/dashboard');
    cy.get('.student-dashboard').should('be.visible');
    cy.percySnapshot('Student Dashboard with Mock Data');
  });

  it('Instructor Dashboard should render correctly with mock data', () => {
    cy.visit('/instructor/dashboard');
    cy.get('.instructor-dashboard').should('be.visible');
    cy.percySnapshot('Instructor Dashboard with Mock Data');
  });

  it('Funnel Builder should render correctly with mock data', () => {
    cy.visit('/funnels/builder');
    cy.get('.funnel-builder').should('be.visible');
    cy.percySnapshot('Funnel Builder with Mock Data');
  });

  it('Analytics Dashboard should render correctly with mock data', () => {
    cy.visit('/analytics/dashboard');
    cy.get('.analytics-dashboard').should('be.visible');
    cy.percySnapshot('Analytics Dashboard with Mock Data');
  });

  it('Toggle between real and mock data should update UI correctly', () => {
    cy.visit('/admin/developer');
    
    // First snapshot with mock data enabled
    cy.get('.mock-data-controls').should('be.visible');
    cy.percySnapshot('Developer Tools with Mock Data Enabled');
    
    // Toggle mock data off
    cy.get('.mock-data-toggle input[type="checkbox"]').click();
    cy.percySnapshot('Developer Tools with Mock Data Disabled');
    
    // Toggle mock data back on
    cy.get('.mock-data-toggle input[type="checkbox"]').click();
    cy.percySnapshot('Developer Tools with Mock Data Re-Enabled');
  });
});
