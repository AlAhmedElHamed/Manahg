import api from '../utils/api';

// Course service for handling course-related API calls
const CourseService = {
  // Get all courses
  getAllCourses: async () => {
    try {
      const response = await api.get('/api/courses');
      return response.data;
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  },

  // Get course by ID
  getCourseById: async (courseId) => {
    try {
      const response = await api.get(`/api/courses/${courseId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching course ${courseId}:`, error);
      throw error;
    }
  },

  // Export course content
  exportCourseContent: async (courseId, options = {}) => {
    try {
      const response = await api.post(`/api/courses/${courseId}/export`, options);
      return response.data;
    } catch (error) {
      console.error(`Error exporting course ${courseId}:`, error);
      throw error;
    }
  },

  // Import course content
  importCourseContent: async (formData) => {
    try {
      const response = await api.post('/api/courses/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error importing course content:', error);
      throw error;
    }
  }
};

export default CourseService;
