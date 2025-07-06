import apiService from './apiService';

/**
 * Service for interacting with Financial Insights API endpoints
 */
const financialInsightsService = {
  /**
   * Get financial overview with filtering options
   * @param {Object} params - Query parameters (schoolId, startDate, endDate, period)
   * @returns {Promise} - API response
   */
  getFinancialOverview: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/financial/overview',
      params
    }),

  /**
   * Get revenue breakdown by different dimensions
   * @param {Object} params - Query parameters (schoolId, startDate, endDate)
   * @returns {Promise} - API response
   */
  getRevenueBreakdown: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/financial/revenue-breakdown',
      params
    }),

  /**
   * Get expense breakdown by different categories
   * @param {Object} params - Query parameters (schoolId, startDate, endDate)
   * @returns {Promise} - API response
   */
  getExpenseBreakdown: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/financial/expense-breakdown',
      params
    }),

  /**
   * Get key financial metrics (CAC, LTV, MRR, ARR, etc.)
   * @param {Object} params - Query parameters (schoolId, startDate, endDate)
   * @returns {Promise} - API response
   */
  getFinancialMetrics: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/financial/metrics',
      params
    })
};

export default financialInsightsService;
