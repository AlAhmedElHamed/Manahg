/**
 * Student Course Service
 * 
 * This module provides methods for student-specific course operations
 * including learning experience, bookmarks, notes, and offline content.
 */

import apiClient from './apiClient';

/**
 * Get continue learning suggestions
 * @returns {Promise<Object>} - Continue learning data
 */
export const getContinueLearning = async () => {
  try {
    const response = await apiClient.get('/student/courses/continue-learning');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching continue learning data:', error);
    // Fallback to mock data
    return {
      success: false,
      data: {
        currentCourses: [
          {
            id: 1,
            title: 'React Fundamentals',
            progress: 65,
            lastAccessed: '2024-01-22',
            nextLesson: {
              id: 15,
              title: 'State Management',
              duration: 1200
            },
            instructor: 'John Doe',
            thumbnail: '/images/react-course.jpg'
          },
          {
            id: 2,
            title: 'JavaScript Advanced',
            progress: 30,
            lastAccessed: '2024-01-20',
            nextLesson: {
              id: 8,
              title: 'Async/Await',
              duration: 900
            },
            instructor: 'Jane Smith',
            thumbnail: '/images/js-course.jpg'
          }
        ],
        recommendations: [
          {
            id: 3,
            title: 'Node.js Basics',
            reason: 'Based on your JavaScript progress',
            instructor: 'Mike Johnson',
            rating: 4.8,
            thumbnail: '/images/node-course.jpg'
          }
        ]
      },
      error: error.message
    };
  }
};

/**
 * Get student's course bookmarks
 * @param {Object} params - Query parameters (courseId, pagination, etc.)
 * @returns {Promise<Object>} - Bookmarks data
 */
export const getBookmarks = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/courses/bookmarks', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    return {
      success: false,
      data: {
        bookmarks: [
          {
            id: 1,
            courseId: 1,
            courseTitle: 'React Fundamentals',
            lessonId: 15,
            lessonTitle: 'State Management',
            timestamp: 450,
            note: 'Important concept about useState',
            createdAt: '2024-01-22'
          },
          {
            id: 2,
            courseId: 2,
            courseTitle: 'JavaScript Advanced',
            lessonId: 8,
            lessonTitle: 'Async/Await',
            timestamp: 120,
            note: 'Promise vs async/await comparison',
            createdAt: '2024-01-20'
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1
        }
      },
      error: error.message
    };
  }
};

/**
 * Add bookmark
 * @param {Object} bookmarkData - Bookmark data (courseId, lessonId, timestamp, note)
 * @returns {Promise<Object>} - Created bookmark
 */
export const addBookmark = async (bookmarkData) => {
  try {
    const response = await apiClient.post('/student/courses/bookmarks', bookmarkData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error adding bookmark:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Update bookmark
 * @param {string} bookmarkId - Bookmark ID
 * @param {Object} updateData - Updated bookmark data
 * @returns {Promise<Object>} - Updated bookmark
 */
export const updateBookmark = async (bookmarkId, updateData) => {
  try {
    const response = await apiClient.put(`/student/courses/bookmarks/${bookmarkId}`, updateData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error updating bookmark:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Delete bookmark
 * @param {string} bookmarkId - Bookmark ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteBookmark = async (bookmarkId) => {
  try {
    await apiClient.delete(`/student/courses/bookmarks/${bookmarkId}`);
    return {
      success: true
    };
  } catch (error) {
    console.error('Error deleting bookmark:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get student notes
 * @param {Object} params - Query parameters (courseId, lessonId, pagination, etc.)
 * @returns {Promise<Object>} - Notes data
 */
export const getNotes = async (params = {}) => {
  try {
    const response = await apiClient.get('/student/courses/notes', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching notes:', error);
    return {
      success: false,
      data: {
        notes: [
          {
            id: 1,
            courseId: 1,
            courseTitle: 'React Fundamentals',
            lessonId: 15,
            lessonTitle: 'State Management',
            content: 'useState hook allows functional components to have state. Always use the setter function to update state.',
            timestamp: 450,
            createdAt: '2024-01-22',
            updatedAt: '2024-01-22'
          },
          {
            id: 2,
            courseId: 2,
            courseTitle: 'JavaScript Advanced',
            lessonId: 8,
            lessonTitle: 'Async/Await',
            content: 'async/await is syntactic sugar over Promises. Makes asynchronous code look synchronous.',
            timestamp: 120,
            createdAt: '2024-01-20',
            updatedAt: '2024-01-21'
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1
        }
      },
      error: error.message
    };
  }
};

/**
 * Add note
 * @param {Object} noteData - Note data (courseId, lessonId, content, timestamp)
 * @returns {Promise<Object>} - Created note
 */
export const addNote = async (noteData) => {
  try {
    const response = await apiClient.post('/student/courses/notes', noteData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error adding note:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Update note
 * @param {string} noteId - Note ID
 * @param {Object} updateData - Updated note data
 * @returns {Promise<Object>} - Updated note
 */
export const updateNote = async (noteId, updateData) => {
  try {
    const response = await apiClient.put(`/student/courses/notes/${noteId}`, updateData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error updating note:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Delete note
 * @param {string} noteId - Note ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteNote = async (noteId) => {
  try {
    await apiClient.delete(`/student/courses/notes/${noteId}`);
    return {
      success: true
    };
  } catch (error) {
    console.error('Error deleting note:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get offline content
 * @returns {Promise<Object>} - Offline content data
 */
export const getOfflineContent = async () => {
  try {
    const response = await apiClient.get('/student/courses/offline-content');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching offline content:', error);
    return {
      success: false,
      data: {
        downloadedCourses: [
          {
            id: 1,
            title: 'React Fundamentals',
            downloadedAt: '2024-01-20',
            size: '2.5GB',
            progress: 100,
            expiresAt: '2024-02-20',
            lessons: 32,
            downloadedLessons: 32
          }
        ],
        availableForDownload: [
          {
            id: 2,
            title: 'JavaScript Advanced',
            size: '1.8GB',
            lessons: 24,
            estimatedTime: '15 minutes'
          }
        ],
        storageUsed: '2.5GB',
        storageLimit: '10GB'
      },
      error: error.message
    };
  }
};

/**
 * Download course for offline access
 * @param {string} courseId - Course ID
 * @param {Object} options - Download options (quality, lessons, etc.)
 * @returns {Promise<Object>} - Download initiation result
 */
export const downloadCourse = async (courseId, options = {}) => {
  try {
    const response = await apiClient.post(`/student/courses/offline-content/download/${courseId}`, options);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error initiating course download:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Remove offline course
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Removal result
 */
export const removeOfflineCourse = async (courseId) => {
  try {
    await apiClient.delete(`/student/courses/offline-content/${courseId}`);
    return {
      success: true
    };
  } catch (error) {
    console.error('Error removing offline course:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get course progress
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Progress data
 */
export const getCourseProgress = async (courseId) => {
  try {
    const response = await apiClient.get(`/student/courses/${courseId}/progress`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching course progress:', error);
    return {
      success: false,
      data: {
        courseId,
        overallProgress: 65,
        completedLessons: 21,
        totalLessons: 32,
        timeSpent: 14400, // seconds
        lastAccessed: '2024-01-22',
        modules: [
          {
            id: 1,
            title: 'Introduction',
            progress: 100,
            completedLessons: 4,
            totalLessons: 4
          },
          {
            id: 2,
            title: 'Components',
            progress: 75,
            completedLessons: 6,
            totalLessons: 8
          }
        ]
      },
      error: error.message
    };
  }
};

/**
 * Update lesson progress
 * @param {string} courseId - Course ID
 * @param {string} lessonId - Lesson ID
 * @param {Object} progressData - Progress data (completed, timeSpent, etc.)
 * @returns {Promise<Object>} - Update result
 */
export const updateLessonProgress = async (courseId, lessonId, progressData) => {
  try {
    const response = await apiClient.put(`/student/courses/${courseId}/lessons/${lessonId}/progress`, progressData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

export default {
  getContinueLearning,
  getBookmarks,
  addBookmark,
  updateBookmark,
  deleteBookmark,
  getNotes,
  addNote,
  updateNote,
  deleteNote,
  getOfflineContent,
  downloadCourse,
  removeOfflineCourse,
  getCourseProgress,
  updateLessonProgress
};