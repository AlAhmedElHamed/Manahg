/**
 * Student Service
 * 
 * This module provides methods for interacting with the student-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get student dashboard overview
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Dashboard overview data
 */
export const getDashboardOverview = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/dashboard/overview', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching student dashboard overview:', error);
    
    // Return default data structure as fallback
    return {
      enrolledCourses: {
        total: 0,
        inProgress: 0,
        completed: 0,
        notStarted: 0
      },
      progress: {
        overallProgress: 0,
        hoursSpent: 0,
        lessonsCompleted: 0,
        certificatesEarned: 0
      },
      recentActivity: [],
      upcomingDeadlines: [],
      achievements: []
    };
  }
};

/**
 * Get personalized recommendations for student
 * @param {Object} params - Query parameters (limit, category, etc.)
 * @returns {Promise<Array>} - Recommendations data
 */
export const getRecommendations = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/dashboard/recommendations', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return [];
  }
};

/**
 * Get student achievements and badges
 * @param {Object} params - Query parameters (category, earned, etc.)
 * @returns {Promise<Object>} - Achievements data
 */
export const getAchievements = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/dashboard/achievements', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching achievements:', error);
    return {
      earned: [],
      available: [],
      progress: {},
      totalPoints: 0
    };
  }
};

/**
 * Get student's enrolled courses
 * @param {Object} params - Query parameters (status, page, limit, etc.)
 * @returns {Promise<Object>} - Courses data with pagination
 */
export const getEnrolledCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/courses', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    throw error;
  }
};

/**
 * Get continue learning suggestions
 * @param {Object} params - Query parameters (limit, etc.)
 * @returns {Promise<Array>} - Continue learning data
 */
export const getContinueLearning = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/courses/continue-learning', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching continue learning:', error);
    return [];
  }
};

/**
 * Get student bookmarks
 * @param {Object} params - Query parameters (course_id, type, etc.)
 * @returns {Promise<Array>} - Bookmarks data
 */
export const getBookmarks = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/courses/bookmarks', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    return [];
  }
};

/**
 * Add bookmark
 * @param {Object} bookmarkData - Bookmark data (course_id, lesson_id, type, etc.)
 * @returns {Promise<Object>} - Created bookmark
 */
export const addBookmark = async (bookmarkData) => {
  try {
    const response = await apiClient.post('/student/courses/bookmarks', bookmarkData);
    return response.data;
  } catch (error) {
    console.error('Error adding bookmark:', error);
    throw error;
  }
};

/**
 * Remove bookmark
 * @param {string} bookmarkId - Bookmark ID
 * @returns {Promise<Object>} - Deletion result
 */
export const removeBookmark = async (bookmarkId) => {
  try {
    const response = await apiClient.delete(`/student/courses/bookmarks/${bookmarkId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing bookmark:', error);
    throw error;
  }
};

/**
 * Get student notes
 * @param {Object} params - Query parameters (course_id, lesson_id, etc.)
 * @returns {Promise<Array>} - Notes data
 */
export const getNotes = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/courses/notes', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching notes:', error);
    return [];
  }
};

/**
 * Create note
 * @param {Object} noteData - Note data (course_id, lesson_id, content, etc.)
 * @returns {Promise<Object>} - Created note
 */
export const createNote = async (noteData) => {
  try {
    const response = await apiClient.post('/student/courses/notes', noteData);
    return response.data;
  } catch (error) {
    console.error('Error creating note:', error);
    throw error;
  }
};

/**
 * Update note
 * @param {string} noteId - Note ID
 * @param {Object} noteData - Note data to update
 * @returns {Promise<Object>} - Updated note
 */
export const updateNote = async (noteId, noteData) => {
  try {
    const response = await apiClient.put(`/student/courses/notes/${noteId}`, noteData);
    return response.data;
  } catch (error) {
    console.error('Error updating note:', error);
    throw error;
  }
};

/**
 * Delete note
 * @param {string} noteId - Note ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteNote = async (noteId) => {
  try {
    const response = await apiClient.delete(`/student/courses/notes/${noteId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting note:', error);
    throw error;
  }
};

/**
 * Get student progress for a course
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Progress data
 */
export const getCourseProgress = async (courseId) => {
  try {
    const response = await apiClient.get(`/student/courses/${courseId}/progress`);
    return response.data;
  } catch (error) {
    console.error('Error fetching course progress:', error);
    throw error;
  }
};

/**
 * Update lesson progress
 * @param {string} courseId - Course ID
 * @param {string} lessonId - Lesson ID
 * @param {Object} progressData - Progress data (completed, time_spent, etc.)
 * @returns {Promise<Object>} - Updated progress
 */
export const updateLessonProgress = async (courseId, lessonId, progressData) => {
  try {
    const response = await apiClient.put(`/student/courses/${courseId}/lessons/${lessonId}/progress`, progressData);
    return response.data;
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    throw error;
  }
};

export default {
  getDashboardOverview,
  getRecommendations,
  getAchievements,
  getEnrolledCourses,
  getContinueLearning,
  getBookmarks,
  addBookmark,
  removeBookmark,
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  getCourseProgress,
  updateLessonProgress
};