import api from './api';

/**
 * Testing Service for Phase 6 Implementation
 * Handles end-to-end testing, performance testing, and security testing API calls
 */
class TestingService {
  constructor() {
    this.baseURL = '/api/testing';
  }

  // ==========================================
  // Phase 6.1: End-to-End Testing
  // ==========================================

  /**
   * Get all available test suites
   */
  async getTestSuites() {
    try {
      const response = await api.get(`${this.baseURL}/e2e/suites`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test suites:', error);
      throw error;
    }
  }

  /**
   * Get test suite by ID
   */
  async getTestSuite(suiteId) {
    try {
      const response = await api.get(`${this.baseURL}/e2e/suites/${suiteId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test suite:', error);
      throw error;
    }
  }

  /**
   * Create a new test suite
   */
  async createTestSuite(suiteData) {
    try {
      const response = await api.post(`${this.baseURL}/e2e/suites`, suiteData);
      return response.data;
    } catch (error) {
      console.error('Error creating test suite:', error);
      throw error;
    }
  }

  /**
   * Update test suite
   */
  async updateTestSuite(suiteId, suiteData) {
    try {
      const response = await api.put(`${this.baseURL}/e2e/suites/${suiteId}`, suiteData);
      return response.data;
    } catch (error) {
      console.error('Error updating test suite:', error);
      throw error;
    }
  }

  /**
   * Delete test suite
   */
  async deleteTestSuite(suiteId) {
    try {
      const response = await api.delete(`${this.baseURL}/e2e/suites/${suiteId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting test suite:', error);
      throw error;
    }
  }

  /**
   * Run end-to-end test suite
   */
  async runE2ETest(suiteId, config = {}) {
    try {
      const response = await api.post(`${this.baseURL}/e2e/run/${suiteId}`, config);
      return response.data;
    } catch (error) {
      console.error('Error running E2E test:', error);
      throw error;
    }
  }

  /**
   * Stop running test
   */
  async stopTest(testRunId) {
    try {
      const response = await api.post(`${this.baseURL}/stop/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error stopping test:', error);
      throw error;
    }
  }

  /**
   * Pause running test
   */
  async pauseTest(testRunId) {
    try {
      const response = await api.post(`${this.baseURL}/pause/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error pausing test:', error);
      throw error;
    }
  }

  /**
   * Resume paused test
   */
  async resumeTest(testRunId) {
    try {
      const response = await api.post(`${this.baseURL}/resume/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error resuming test:', error);
      throw error;
    }
  }

  /**
   * Get test execution status
   */
  async getTestStatus(testRunId) {
    try {
      const response = await api.get(`${this.baseURL}/status/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test status:', error);
      throw error;
    }
  }

  /**
   * Get test results
   */
  async getTestResults(testRunId) {
    try {
      const response = await api.get(`${this.baseURL}/results/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test results:', error);
      throw error;
    }
  }

  /**
   * Get test execution history
   */
  async getTestHistory(filters = {}) {
    try {
      const response = await api.get(`${this.baseURL}/history`, { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching test history:', error);
      throw error;
    }
  }

  /**
   * Export test results
   */
  async exportTestResults(testRunId, format = 'json') {
    try {
      const response = await api.get(`${this.baseURL}/export/${testRunId}`, {
        params: { format },
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting test results:', error);
      throw error;
    }
  }

  // ==========================================
  // Phase 6.2: Performance Testing
  // ==========================================

  /**
   * Get performance test scenarios
   */
  async getPerformanceScenarios() {
    try {
      const response = await api.get(`${this.baseURL}/performance/scenarios`);
      return response.data;
    } catch (error) {
      console.error('Error fetching performance scenarios:', error);
      throw error;
    }
  }

  /**
   * Create performance test scenario
   */
  async createPerformanceScenario(scenarioData) {
    try {
      const response = await api.post(`${this.baseURL}/performance/scenarios`, scenarioData);
      return response.data;
    } catch (error) {
      console.error('Error creating performance scenario:', error);
      throw error;
    }
  }

  /**
   * Run performance test
   */
  async runPerformanceTest(scenarioId, config = {}) {
    try {
      const response = await api.post(`${this.baseURL}/performance/run/${scenarioId}`, config);
      return response.data;
    } catch (error) {
      console.error('Error running performance test:', error);
      throw error;
    }
  }

  /**
   * Get performance test metrics
   */
  async getPerformanceMetrics(testRunId) {
    try {
      const response = await api.get(`${this.baseURL}/performance/metrics/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
      throw error;
    }
  }

  /**
   * Get real-time performance data
   */
  async getRealTimePerformanceData(testRunId) {
    try {
      const response = await api.get(`${this.baseURL}/performance/realtime/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching real-time performance data:', error);
      throw error;
    }
  }

  /**
   * Get performance test history
   */
  async getPerformanceHistory(filters = {}) {
    try {
      const response = await api.get(`${this.baseURL}/performance/history`, { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching performance history:', error);
      throw error;
    }
  }

  /**
   * Compare performance test results
   */
  async comparePerformanceResults(testRunIds) {
    try {
      const response = await api.post(`${this.baseURL}/performance/compare`, { testRunIds });
      return response.data;
    } catch (error) {
      console.error('Error comparing performance results:', error);
      throw error;
    }
  }

  /**
   * Generate performance report
   */
  async generatePerformanceReport(testRunId, reportConfig = {}) {
    try {
      const response = await api.post(`${this.baseURL}/performance/report/${testRunId}`, reportConfig);
      return response.data;
    } catch (error) {
      console.error('Error generating performance report:', error);
      throw error;
    }
  }

  // ==========================================
  // Phase 6.3: Security Testing
  // ==========================================

  /**
   * Get security test categories
   */
  async getSecurityTestCategories() {
    try {
      const response = await api.get(`${this.baseURL}/security/categories`);
      return response.data;
    } catch (error) {
      console.error('Error fetching security test categories:', error);
      throw error;
    }
  }

  /**
   * Get security vulnerabilities
   */
  async getSecurityVulnerabilities(filters = {}) {
    try {
      const response = await api.get(`${this.baseURL}/security/vulnerabilities`, { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching security vulnerabilities:', error);
      throw error;
    }
  }

  /**
   * Run security scan
   */
  async runSecurityScan(scanConfig) {
    try {
      const response = await api.post(`${this.baseURL}/security/scan`, scanConfig);
      return response.data;
    } catch (error) {
      console.error('Error running security scan:', error);
      throw error;
    }
  }

  /**
   * Run OWASP Top 10 scan
   */
  async runOWASPScan(targetUrl, config = {}) {
    try {
      const response = await api.post(`${this.baseURL}/security/owasp-scan`, {
        targetUrl,
        ...config
      });
      return response.data;
    } catch (error) {
      console.error('Error running OWASP scan:', error);
      throw error;
    }
  }

  /**
   * Run penetration test
   */
  async runPenetrationTest(testConfig) {
    try {
      const response = await api.post(`${this.baseURL}/security/pentest`, testConfig);
      return response.data;
    } catch (error) {
      console.error('Error running penetration test:', error);
      throw error;
    }
  }

  /**
   * Get security scan status
   */
  async getSecurityScanStatus(scanId) {
    try {
      const response = await api.get(`${this.baseURL}/security/scan-status/${scanId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching security scan status:', error);
      throw error;
    }
  }

  /**
   * Get security metrics
   */
  async getSecurityMetrics() {
    try {
      const response = await api.get(`${this.baseURL}/security/metrics`);
      return response.data;
    } catch (error) {
      console.error('Error fetching security metrics:', error);
      throw error;
    }
  }

  /**
   * Update vulnerability status
   */
  async updateVulnerabilityStatus(vulnerabilityId, status, notes = '') {
    try {
      const response = await api.put(`${this.baseURL}/security/vulnerabilities/${vulnerabilityId}`, {
        status,
        notes
      });
      return response.data;
    } catch (error) {
      console.error('Error updating vulnerability status:', error);
      throw error;
    }
  }

  /**
   * Get vulnerability details
   */
  async getVulnerabilityDetails(vulnerabilityId) {
    try {
      const response = await api.get(`${this.baseURL}/security/vulnerabilities/${vulnerabilityId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching vulnerability details:', error);
      throw error;
    }
  }

  /**
   * Generate security report
   */
  async generateSecurityReport(reportConfig = {}) {
    try {
      const response = await api.post(`${this.baseURL}/security/report`, reportConfig);
      return response.data;
    } catch (error) {
      console.error('Error generating security report:', error);
      throw error;
    }
  }

  /**
   * Export security scan results
   */
  async exportSecurityResults(scanId, format = 'json') {
    try {
      const response = await api.get(`${this.baseURL}/security/export/${scanId}`, {
        params: { format },
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting security results:', error);
      throw error;
    }
  }

  /**
   * Get compliance status
   */
  async getComplianceStatus() {
    try {
      const response = await api.get(`${this.baseURL}/security/compliance`);
      return response.data;
    } catch (error) {
      console.error('Error fetching compliance status:', error);
      throw error;
    }
  }

  /**
   * Run compliance audit
   */
  async runComplianceAudit(auditType, config = {}) {
    try {
      const response = await api.post(`${this.baseURL}/security/compliance-audit`, {
        auditType,
        ...config
      });
      return response.data;
    } catch (error) {
      console.error('Error running compliance audit:', error);
      throw error;
    }
  }

  // ==========================================
  // Common Testing Utilities
  // ==========================================

  /**
   * Get testing configuration
   */
  async getTestingConfig() {
    try {
      const response = await api.get(`${this.baseURL}/config`);
      return response.data;
    } catch (error) {
      console.error('Error fetching testing config:', error);
      throw error;
    }
  }

  /**
   * Update testing configuration
   */
  async updateTestingConfig(config) {
    try {
      const response = await api.put(`${this.baseURL}/config`, config);
      return response.data;
    } catch (error) {
      console.error('Error updating testing config:', error);
      throw error;
    }
  }

  /**
   * Get testing dashboard data
   */
  async getTestingDashboard() {
    try {
      const response = await api.get(`${this.baseURL}/dashboard`);
      return response.data;
    } catch (error) {
      console.error('Error fetching testing dashboard:', error);
      throw error;
    }
  }

  /**
   * Get test environment status
   */
  async getTestEnvironmentStatus() {
    try {
      const response = await api.get(`${this.baseURL}/environment/status`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test environment status:', error);
      throw error;
    }
  }

  /**
   * Setup test environment
   */
  async setupTestEnvironment(environmentConfig) {
    try {
      const response = await api.post(`${this.baseURL}/environment/setup`, environmentConfig);
      return response.data;
    } catch (error) {
      console.error('Error setting up test environment:', error);
      throw error;
    }
  }

  /**
   * Cleanup test environment
   */
  async cleanupTestEnvironment() {
    try {
      const response = await api.post(`${this.baseURL}/environment/cleanup`);
      return response.data;
    } catch (error) {
      console.error('Error cleaning up test environment:', error);
      throw error;
    }
  }

  /**
   * Get test artifacts
   */
  async getTestArtifacts(testRunId) {
    try {
      const response = await api.get(`${this.baseURL}/artifacts/${testRunId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test artifacts:', error);
      throw error;
    }
  }

  /**
   * Upload test artifacts
   */
  async uploadTestArtifacts(testRunId, artifacts) {
    try {
      const formData = new FormData();
      artifacts.forEach((artifact, index) => {
        formData.append(`artifact_${index}`, artifact);
      });
      
      const response = await api.post(`${this.baseURL}/artifacts/${testRunId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading test artifacts:', error);
      throw error;
    }
  }

  /**
   * Schedule test execution
   */
  async scheduleTest(testConfig, schedule) {
    try {
      const response = await api.post(`${this.baseURL}/schedule`, {
        testConfig,
        schedule
      });
      return response.data;
    } catch (error) {
      console.error('Error scheduling test:', error);
      throw error;
    }
  }

  /**
   * Get scheduled tests
   */
  async getScheduledTests() {
    try {
      const response = await api.get(`${this.baseURL}/scheduled`);
      return response.data;
    } catch (error) {
      console.error('Error fetching scheduled tests:', error);
      throw error;
    }
  }

  /**
   * Cancel scheduled test
   */
  async cancelScheduledTest(scheduleId) {
    try {
      const response = await api.delete(`${this.baseURL}/scheduled/${scheduleId}`);
      return response.data;
    } catch (error) {
      console.error('Error canceling scheduled test:', error);
      throw error;
    }
  }

  /**
   * Get test notifications
   */
  async getTestNotifications() {
    try {
      const response = await api.get(`${this.baseURL}/notifications`);
      return response.data;
    } catch (error) {
      console.error('Error fetching test notifications:', error);
      throw error;
    }
  }

  /**
   * Configure test notifications
   */
  async configureTestNotifications(notificationConfig) {
    try {
      const response = await api.put(`${this.baseURL}/notifications/config`, notificationConfig);
      return response.data;
    } catch (error) {
      console.error('Error configuring test notifications:', error);
      throw error;
    }
  }

  /**
   * Get test analytics
   */
  async getTestAnalytics(timeRange = '30d') {
    try {
      const response = await api.get(`${this.baseURL}/analytics`, {
        params: { timeRange }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching test analytics:', error);
      throw error;
    }
  }

  /**
   * Generate test trends report
   */
  async generateTestTrends(config = {}) {
    try {
      const response = await api.post(`${this.baseURL}/analytics/trends`, config);
      return response.data;
    } catch (error) {
      console.error('Error generating test trends:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const testingService = new TestingService();
export default testingService;