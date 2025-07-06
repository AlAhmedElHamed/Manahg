import apiService from './apiService';

/**
 * Service for interacting with Student Engagement API endpoints
 */
const studentEngagementService = {
  /**
   * Get student engagement overview
   * @param {Object} params - Query parameters (schoolId, courseId, startDate, endDate)
   * @returns {Promise} - API response
   */
  getEngagementOverview: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/student-engagement/overview',
      params
    }),

  /**
   * Get content engagement metrics
   * @param {Object} params - Query parameters (schoolId, courseId, startDate, endDate)
   * @returns {Promise} - API response
   */
  getContentEngagement: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/student-engagement/content',
      params
    }),

  /**
   * Get student activity data
   * @param {Object} params - Query parameters (schoolId, courseId, startDate, endDate, studentId)
   * @returns {Promise} - API response
   */
  getStudentActivity: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/student-engagement/activity',
      params
    }),

  /**
   * Get engagement segments
   * @param {Object} params - Query parameters (schoolId, courseId)
   * @returns {Promise} - API response
   */
  getEngagementSegments: (params) => 
    apiService.request({
      method: 'GET',
      url: '/insights/student-engagement/segments',
      params
    })
};

export default studentEngagementService;
