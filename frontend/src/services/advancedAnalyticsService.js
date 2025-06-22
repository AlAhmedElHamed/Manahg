import axios from 'axios';
import { getAuthToken } from '../utils/auth';

/**
 * Advanced Analytics Service for Phase 5.3 Implementation
 * Handles advanced reporting, data visualization, custom metrics, and predictive analytics
 */
class AdvancedAnalyticsService {
  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      timeout: 60000, // Longer timeout for complex analytics queries
    });

    // Request interceptor for authentication
    this.api.interceptors.request.use(
      (config) => {
        const token = getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('Advanced Analytics Service API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  // Retry mechanism for failed requests
  async retryRequest(requestFn, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // ===== ADVANCED REPORTING =====

  /**
   * Generate comprehensive analytics report
   * @param {Object} reportConfig - Report configuration
   * @returns {Promise<Object>} Generated report data
   */
  async generateAdvancedReport(reportConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/reports/generate', reportConfig);
      return response.data;
    });
  }

  /**
   * Get available report templates
   * @returns {Promise<Object>} Available report templates
   */
  async getReportTemplates() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/reports/templates');
      return response.data;
    });
  }

  /**
   * Create custom report template
   * @param {Object} templateData - Template configuration
   * @returns {Promise<Object>} Created template
   */
  async createReportTemplate(templateData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/reports/templates', templateData);
      return response.data;
    });
  }

  /**
   * Update report template
   * @param {string} templateId - Template ID
   * @param {Object} templateData - Updated template data
   * @returns {Promise<Object>} Updated template
   */
  async updateReportTemplate(templateId, templateData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/analytics/advanced/reports/templates/${templateId}`, templateData);
      return response.data;
    });
  }

  /**
   * Delete report template
   * @param {string} templateId - Template ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteReportTemplate(templateId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/analytics/advanced/reports/templates/${templateId}`);
      return response.data;
    });
  }

  /**
   * Get saved reports
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Saved reports data
   */
  async getSavedReports(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/reports/saved', { params });
      return response.data;
    });
  }

  /**
   * Schedule report generation
   * @param {Object} scheduleData - Report schedule configuration
   * @returns {Promise<Object>} Schedule result
   */
  async scheduleReport(scheduleData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/reports/schedule', scheduleData);
      return response.data;
    });
  }

  /**
   * Export report to various formats
   * @param {string} reportId - Report ID
   * @param {string} format - Export format (pdf, excel, csv)
   * @returns {Promise<Blob>} Export file
   */
  async exportReport(reportId, format = 'pdf') {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/advanced/reports/${reportId}/export`, {
        params: { format },
        responseType: 'blob'
      });
      return response.data;
    });
  }

  // ===== DATA VISUALIZATION =====

  /**
   * Get visualization data for charts
   * @param {Object} chartConfig - Chart configuration
   * @returns {Promise<Object>} Chart data
   */
  async getVisualizationData(chartConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/visualization/data', chartConfig);
      return response.data;
    });
  }

  /**
   * Get available chart types and configurations
   * @returns {Promise<Object>} Available chart types
   */
  async getChartTypes() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/visualization/chart-types');
      return response.data;
    });
  }

  /**
   * Create custom dashboard
   * @param {Object} dashboardData - Dashboard configuration
   * @returns {Promise<Object>} Created dashboard
   */
  async createCustomDashboard(dashboardData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/visualization/dashboards', dashboardData);
      return response.data;
    });
  }

  /**
   * Get custom dashboards
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Custom dashboards data
   */
  async getCustomDashboards(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/visualization/dashboards', { params });
      return response.data;
    });
  }

  /**
   * Update custom dashboard
   * @param {string} dashboardId - Dashboard ID
   * @param {Object} dashboardData - Updated dashboard data
   * @returns {Promise<Object>} Updated dashboard
   */
  async updateCustomDashboard(dashboardId, dashboardData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/analytics/advanced/visualization/dashboards/${dashboardId}`, dashboardData);
      return response.data;
    });
  }

  /**
   * Delete custom dashboard
   * @param {string} dashboardId - Dashboard ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteCustomDashboard(dashboardId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/analytics/advanced/visualization/dashboards/${dashboardId}`);
      return response.data;
    });
  }

  /**
   * Share dashboard
   * @param {string} dashboardId - Dashboard ID
   * @param {Object} shareConfig - Share configuration
   * @returns {Promise<Object>} Share result
   */
  async shareDashboard(dashboardId, shareConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/advanced/visualization/dashboards/${dashboardId}/share`, shareConfig);
      return response.data;
    });
  }

  /**
   * Get real-time data for live charts
   * @param {Object} chartConfig - Chart configuration
   * @returns {Promise<Object>} Real-time chart data
   */
  async getRealTimeVisualizationData(chartConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/visualization/realtime', chartConfig);
      return response.data;
    });
  }

  // ===== CUSTOM METRICS =====

  /**
   * Create custom metric
   * @param {Object} metricData - Custom metric configuration
   * @returns {Promise<Object>} Created metric
   */
  async createCustomMetric(metricData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/metrics/custom', metricData);
      return response.data;
    });
  }

  /**
   * Get custom metrics
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Custom metrics data
   */
  async getCustomMetrics(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/metrics/custom', { params });
      return response.data;
    });
  }

  /**
   * Update custom metric
   * @param {string} metricId - Metric ID
   * @param {Object} metricData - Updated metric data
   * @returns {Promise<Object>} Updated metric
   */
  async updateCustomMetric(metricId, metricData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/analytics/advanced/metrics/custom/${metricId}`, metricData);
      return response.data;
    });
  }

  /**
   * Delete custom metric
   * @param {string} metricId - Metric ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteCustomMetric(metricId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/analytics/advanced/metrics/custom/${metricId}`);
      return response.data;
    });
  }

  /**
   * Calculate custom metric values
   * @param {string} metricId - Metric ID
   * @param {Object} params - Calculation parameters
   * @returns {Promise<Object>} Calculated metric values
   */
  async calculateCustomMetric(metricId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/advanced/metrics/custom/${metricId}/calculate`, params);
      return response.data;
    });
  }

  /**
   * Get metric calculation history
   * @param {string} metricId - Metric ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Metric calculation history
   */
  async getMetricHistory(metricId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/advanced/metrics/custom/${metricId}/history`, { params });
      return response.data;
    });
  }

  /**
   * Set metric alerts and thresholds
   * @param {string} metricId - Metric ID
   * @param {Object} alertConfig - Alert configuration
   * @returns {Promise<Object>} Alert configuration result
   */
  async setMetricAlerts(metricId, alertConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/advanced/metrics/custom/${metricId}/alerts`, alertConfig);
      return response.data;
    });
  }

  // ===== PREDICTIVE ANALYTICS =====

  /**
   * Generate predictive model
   * @param {Object} modelConfig - Model configuration
   * @returns {Promise<Object>} Generated model data
   */
  async generatePredictiveModel(modelConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/predictive/models', modelConfig);
      return response.data;
    });
  }

  /**
   * Get available predictive models
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Available models data
   */
  async getPredictiveModels(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/predictive/models', { params });
      return response.data;
    });
  }

  /**
   * Run prediction using existing model
   * @param {string} modelId - Model ID
   * @param {Object} inputData - Input data for prediction
   * @returns {Promise<Object>} Prediction results
   */
  async runPrediction(modelId, inputData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/advanced/predictive/models/${modelId}/predict`, inputData);
      return response.data;
    });
  }

  /**
   * Get model performance metrics
   * @param {string} modelId - Model ID
   * @returns {Promise<Object>} Model performance data
   */
  async getModelPerformance(modelId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/advanced/predictive/models/${modelId}/performance`);
      return response.data;
    });
  }

  /**
   * Retrain predictive model
   * @param {string} modelId - Model ID
   * @param {Object} retrainConfig - Retrain configuration
   * @returns {Promise<Object>} Retrain result
   */
  async retrainModel(modelId, retrainConfig = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/advanced/predictive/models/${modelId}/retrain`, retrainConfig);
      return response.data;
    });
  }

  /**
   * Get prediction history
   * @param {string} modelId - Model ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Prediction history data
   */
  async getPredictionHistory(modelId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/advanced/predictive/models/${modelId}/predictions`, { params });
      return response.data;
    });
  }

  /**
   * Delete predictive model
   * @param {string} modelId - Model ID
   * @returns {Promise<Object>} Deletion result
   */
  async deletePredictiveModel(modelId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/analytics/advanced/predictive/models/${modelId}`);
      return response.data;
    });
  }

  /**
   * Get trend analysis
   * @param {Object} trendConfig - Trend analysis configuration
   * @returns {Promise<Object>} Trend analysis data
   */
  async getTrendAnalysis(trendConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/predictive/trends', trendConfig);
      return response.data;
    });
  }

  /**
   * Get forecasting data
   * @param {Object} forecastConfig - Forecast configuration
   * @returns {Promise<Object>} Forecasting data
   */
  async getForecastData(forecastConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/predictive/forecast', forecastConfig);
      return response.data;
    });
  }

  // ===== DATA SEGMENTATION =====

  /**
   * Create data segment
   * @param {Object} segmentData - Segment configuration
   * @returns {Promise<Object>} Created segment
   */
  async createDataSegment(segmentData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/segmentation/segments', segmentData);
      return response.data;
    });
  }

  /**
   * Get data segments
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Data segments
   */
  async getDataSegments(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/segmentation/segments', { params });
      return response.data;
    });
  }

  /**
   * Analyze segment performance
   * @param {string} segmentId - Segment ID
   * @param {Object} analysisConfig - Analysis configuration
   * @returns {Promise<Object>} Segment analysis data
   */
  async analyzeSegmentPerformance(segmentId, analysisConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/advanced/segmentation/segments/${segmentId}/analyze`, analysisConfig);
      return response.data;
    });
  }

  /**
   * Compare segments
   * @param {Array} segmentIds - Array of segment IDs to compare
   * @param {Object} comparisonConfig - Comparison configuration
   * @returns {Promise<Object>} Segment comparison data
   */
  async compareSegments(segmentIds, comparisonConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/segmentation/compare', {
        segmentIds,
        ...comparisonConfig
      });
      return response.data;
    });
  }

  // ===== COHORT ANALYSIS =====

  /**
   * Generate cohort analysis
   * @param {Object} cohortConfig - Cohort analysis configuration
   * @returns {Promise<Object>} Cohort analysis data
   */
  async generateCohortAnalysis(cohortConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/cohort/analyze', cohortConfig);
      return response.data;
    });
  }

  /**
   * Get cohort retention data
   * @param {Object} retentionConfig - Retention analysis configuration
   * @returns {Promise<Object>} Cohort retention data
   */
  async getCohortRetention(retentionConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/cohort/retention', retentionConfig);
      return response.data;
    });
  }

  // ===== FUNNEL ANALYSIS =====

  /**
   * Create funnel analysis
   * @param {Object} funnelConfig - Funnel configuration
   * @returns {Promise<Object>} Funnel analysis data
   */
  async createFunnelAnalysis(funnelConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/funnel/analyze', funnelConfig);
      return response.data;
    });
  }

  /**
   * Get funnel conversion data
   * @param {string} funnelId - Funnel ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Funnel conversion data
   */
  async getFunnelConversion(funnelId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/advanced/funnel/${funnelId}/conversion`, { params });
      return response.data;
    });
  }

  // ===== EXPORT AND INTEGRATION =====

  /**
   * Export analytics data
   * @param {Object} exportConfig - Export configuration
   * @returns {Promise<Blob>} Export file
   */
  async exportAnalyticsData(exportConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/export', exportConfig, {
        responseType: 'blob'
      });
      return response.data;
    });
  }

  /**
   * Get API integration endpoints
   * @returns {Promise<Object>} Available API endpoints for integration
   */
  async getAPIIntegrationEndpoints() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/advanced/integration/endpoints');
      return response.data;
    });
  }

  /**
   * Configure external analytics integration
   * @param {Object} integrationConfig - Integration configuration
   * @returns {Promise<Object>} Integration result
   */
  async configureExternalIntegration(integrationConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/advanced/integration/external', integrationConfig);
      return response.data;
    });
  }
}

// Create and export singleton instance
const advancedAnalyticsService = new AdvancedAnalyticsService();
export default advancedAnalyticsService;