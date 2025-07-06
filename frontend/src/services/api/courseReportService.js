import apiService from './apiService';

/**
 * Service for interacting with Course Reports API endpoints
 */
const courseReportService = {
  /**
   * Get all course reports with filtering and pagination
   * @param {Object} params - Query parameters
   * @returns {Promise} - API response
   */
  getCourseReports: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/course-reports',
      params
    }),

  /**
   * Get a specific course report by ID
   * @param {string} id - Course report ID
   * @returns {Promise} - API response
   */
  getCourseReportById: (id) => 
    apiService.request({
      method: 'GET',
      url: `/insights/course-reports/${id}`
    }),

  /**
   * Create a new course report
   * @param {Object} data - Course report data
   * @returns {Promise} - API response
   */
  createCourseReport: (data) => 
    apiService.request({
      method: 'POST',
      url: '/insights/course-reports',
      data
    }),

  /**
   * Update an existing course report
   * @param {string} id - Course report ID
   * @param {Object} data - Updated course report data
   * @returns {Promise} - API response
   */
  updateCourseReport: (id, data) => 
    apiService.request({
      method: 'PUT',
      url: `/insights/course-reports/${id}`,
      data
    }),

  /**
   * Delete a course report
   * @param {string} id - Course report ID
   * @returns {Promise} - API response
   */
  deleteCourseReport: (id) => 
    apiService.request({
      method: 'DELETE',
      url: `/insights/course-reports/${id}`
    }),

  /**
   * Generate a course report automatically based on course data
   * @param {Object} data - Report generation parameters
   * @returns {Promise} - API response
   */
  generateCourseReport: (data) => 
    apiService.request({
      method: 'POST',
      url: '/insights/course-reports/generate',
      data
    }),

  /**
   * Get course report summary statistics
   * @param {string} courseId - Course ID
   * @returns {Promise} - API response
   */
  getCourseReportSummary: (courseId) => 
    apiService.request({
      method: 'GET',
      url: `/insights/course-reports/summary/${courseId}`
    })
};

export default courseReportService;
