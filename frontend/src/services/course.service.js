import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';

/**
 * Service for course-related API calls
 */
const CourseService = {
  /**
   * Get all courses
   * @param {Object} params - Query parameters
   * @returns {Promise} - Promise with courses data
   */
  async getCourses(params = {}) {
    try {
      const response = await api.get('/courses', { params });
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching courses', error);
    }
  },

  /**
   * Get a course by ID
   * @param {string} id - Course ID
   * @returns {Promise} - Promise with course data
   */
  async getCourse(id) {
    try {
      const response = await api.get(`/courses/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching course ${id}`, error);
    }
  },

  /**
   * Create a new course
   * @param {Object} courseData - Course data
   * @returns {Promise} - Promise with created course
   */
  async createCourse(courseData) {
    try {
      const response = await api.post('/courses', courseData);
      return response.data;
    } catch (error) {
      return handleApiError('Error creating course', error);
    }
  },

  /**
   * Update a course
   * @param {string} id - Course ID
   * @param {Object} courseData - Updated course data
   * @returns {Promise} - Promise with updated course
   */
  async updateCourse(id, courseData) {
    try {
      const response = await api.put(`/courses/${id}`, courseData);
      return response.data;
    } catch (error) {
      return handleApiError(`Error updating course ${id}`, error);
    }
  },
  
  /**
   * Get lessons for a course
   * @param {string} courseId - Course ID
   * @returns {Promise} - Promise with lessons data
   */
  async getLessons(courseId) {
    try {
      const response = await api.get(`/courses/${courseId}/lessons`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching lessons for course ${courseId}`, error);
    }
  },
  
  /**
   * Get a lesson by ID
   * @param {string} courseId - Course ID
   * @param {string} lessonId - Lesson ID
   * @returns {Promise} - Promise with lesson data
   */
  async getLesson(courseId, lessonId) {
    try {
      const response = await api.get(`/courses/${courseId}/lessons/${lessonId}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching lesson ${lessonId}`, error);
    }
  },
  
  /**
   * Create a new lesson
   * @param {string} courseId - Course ID
   * @param {Object} lessonData - Lesson data
   * @returns {Promise} - Promise with created lesson
   */
  async createLesson(courseId, lessonData) {
    try {
      const response = await api.post(`/courses/${courseId}/lessons`, lessonData);
      return response.data;
    } catch (error) {
      return handleApiError('Error creating lesson', error);
    }
  },
  
  /**
   * Update a lesson
   * @param {string} courseId - Course ID
   * @param {string} lessonId - Lesson ID
   * @param {Object} lessonData - Updated lesson data
   * @returns {Promise} - Promise with updated lesson
   */
  async updateLesson(courseId, lessonId, lessonData) {
    try {
      const response = await api.put(`/courses/${courseId}/lessons/${lessonId}`, lessonData);
      return response.data;
    } catch (error) {
      return handleApiError(`Error updating lesson ${lessonId}`, error);
    }
  },
  
  /**
   * Delete a lesson
   * @param {string} courseId - Course ID
   * @param {string} lessonId - Lesson ID
   * @returns {Promise} - Promise with deletion status
   */
  async deleteLesson(courseId, lessonId) {
    try {
      const response = await api.delete(`/courses/${courseId}/lessons/${lessonId}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error deleting lesson ${lessonId}`, error);
    }
  },
  
  /**
   * Reorder lessons
   * @param {string} courseId - Course ID
   * @param {Array} lessonOrder - Array of lesson IDs in the new order
   * @returns {Promise} - Promise with updated lessons
   */
  async reorderLessons(courseId, lessonOrder) {
    try {
      const response = await api.put(`/courses/${courseId}/lessons/reorder`, { lessonOrder });
      return response.data;
    } catch (error) {
      return handleApiError('Error reordering lessons', error);
    }
  },

  /**
   * Delete a course
   * @param {string} id - Course ID
   * @returns {Promise} - Promise with deletion result
   */
  async deleteCourse(id) {
    try {
      const response = await api.delete(`/courses/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error deleting course ${id}`, error);
    }
  }
};

export default CourseService;
