/**
 * Course Service
 * 
 * This module provides methods for interacting with the course-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get all courses
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of course objects
 */
export const getCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/courses', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    return []; // Return empty array as fallback
  }
};

/**
 * Get a course by ID
 * @param {string} id - Course ID
 * @returns {Promise<Object|null>} - Course object or null if not found
 */
export const getCourseById = async (id) => {
  try {
    const response = await apiClient.get(`/courses/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching course ${id}:`, error);
    return null;
  }
};

/**
 * Create a new course
 * @param {Object} courseData - Course data
 * @returns {Promise<Object>} - Created course object
 */
export const createCourse = async (courseData) => {
  try {
    const response = await apiClient.post('/courses', courseData);
    return response.data;
  } catch (error) {
    console.error('Error creating course:', error);
    throw error; // Rethrow to allow component to handle the error
  }
};

/**
 * Update a course
 * @param {string} id - Course ID
 * @param {Object} courseData - Updated course data
 * @returns {Promise<Object>} - Updated course object
 */
export const updateCourse = async (id, courseData) => {
  try {
    const response = await apiClient.put(`/courses/${id}`, courseData);
    return response.data;
  } catch (error) {
    console.error(`Error updating course ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a course
 * @param {string} id - Course ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteCourse = async (id) => {
  try {
    await apiClient.delete(`/courses/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting course ${id}:`, error);
    return false;
  }
};

/**
 * Get course analytics
 * @param {string} id - Course ID
 * @param {Object} params - Query parameters (date range, metrics, etc.)
 * @returns {Promise<Object>} - Analytics data
 */
export const getCourseAnalytics = async (id, params = {}) => {
  try {
    const response = await apiClient.get(`/courses/${id}/analytics`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching analytics for course ${id}:`, error);
    return {};
  }
};

/**
 * Get course enrollments
 * @param {string} id - Course ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of enrollment objects
 */
export const getCourseEnrollments = async (id, params = {}) => {
  try {
    const response = await apiClient.get(`/courses/${id}/enrollments`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching enrollments for course ${id}:`, error);
    return [];
  }
};

/**
 * Get course content
 * @param {string} id - Course ID
 * @returns {Promise<Object>} - Course content structure
 */
export const getCourseContent = async (id) => {
  try {
    const response = await apiClient.get(`/courses/${id}/content`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching content for course ${id}:`, error);
    return {};
  }
};
