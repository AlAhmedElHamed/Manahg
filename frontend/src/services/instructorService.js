/**
 * Instructor Service
 * 
 * This module provides methods for interacting with the instructor-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get instructor dashboard teaching overview
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Teaching overview data
 */
export const getTeachingOverview = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/dashboard/teaching-overview', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching teaching overview:', error);
    
    // Return default data structure as fallback
    return {
      courses: {
        total: 0,
        active: 0,
        draft: 0,
        published: 0
      },
      students: {
        total: 0,
        active: 0,
        new: 0,
        completionRate: 0
      },
      revenue: {
        total: 0,
        monthly: 0,
        growth: 0
      },
      engagement: {
        averageRating: 0,
        totalReviews: 0,
        discussionPosts: 0
      }
    };
  }
};

/**
 * Get instructor dashboard student insights
 * @param {Object} params - Query parameters (course_id, date_range, etc.)
 * @returns {Promise<Object>} - Student insights data
 */
export const getStudentInsights = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/analytics/student-insights', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching student insights:', error);
    return {
      engagement: [],
      progress: [],
      performance: [],
      demographics: {}
    };
  }
};

/**
 * Get instructor dashboard performance metrics
 * @param {Object} params - Query parameters (date_range, course_id, etc.)
 * @returns {Promise<Object>} - Performance metrics data
 */
export const getPerformanceMetrics = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/analytics/performance-metrics', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching performance metrics:', error);
    return {
      courseViews: [],
      enrollments: [],
      completions: [],
      revenue: [],
      ratings: []
    };
  }
};

/**
 * Get instructor courses
 * @param {Object} params - Query parameters (page, limit, status, etc.)
 * @returns {Promise<Object>} - Courses data with pagination
 */
export const getCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/courses', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching instructor courses:', error);
    throw error;
  }
};

/**
 * Get course by ID
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Course data
 */
export const getCourseById = async (courseId) => {
  try {
    const response = await apiClient.get(`/api/instructor/courses/${courseId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching course:', error);
    throw error;
  }
};

/**
 * Create new course
 * @param {Object} courseData - Course data
 * @returns {Promise<Object>} - Created course data
 */
export const createCourse = async (courseData) => {
  try {
    const response = await apiClient.post('/instructor/courses', courseData);
    return response.data;
  } catch (error) {
    console.error('Error creating course:', error);
    throw error;
  }
};

/**
 * Update course
 * @param {string} courseId - Course ID
 * @param {Object} courseData - Course data to update
 * @returns {Promise<Object>} - Updated course data
 */
export const updateCourse = async (courseId, courseData) => {
  try {
    const response = await apiClient.put(`/api/instructor/courses/${courseId}`, courseData);
    return response.data;
  } catch (error) {
    console.error('Error updating course:', error);
    throw error;
  }
};

/**
 * Delete course
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteCourse = async (courseId) => {
  try {
    const response = await apiClient.delete(`/api/instructor/courses/${courseId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting course:', error);
    throw error;
  }
};

/**
 * Get instructor students
 * @param {Object} params - Query parameters (course_id, page, limit, etc.)
 * @returns {Promise<Object>} - Students data with pagination
 */
export const getStudents = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/students', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching students:', error);
    throw error;
  }
};

/**
 * Get instructor analytics
 * @param {Object} params - Query parameters (date_range, course_id, etc.)
 * @returns {Promise<Object>} - Analytics data
 */
export const getAnalytics = async (params = {}) => {
  try {
    // Make sure dashboardId is defined to avoid 'undefined' in URL
    const dashboardId = params.dashboardId || 'overview';
    const response = await apiClient.get(`/api/instructor/analytics/dashboard/${dashboardId}`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return {
      summary: {},
      charts: [],
      insights: []
    };
  }
};

export default {
  getTeachingOverview,
  getStudentInsights,
  getPerformanceMetrics,
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getStudents,
  getAnalytics
};