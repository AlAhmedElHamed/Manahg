/**
 * Instructor Course Service
 * 
 * This module provides methods for instructor-specific course management operations
 * including course builder, content library, version control, and collaboration.
 */

import apiClient from './apiClient';

/**
 * Get instructor's courses
 * @param {Object} params - Query parameters (pagination, filters, search, etc.)
 * @returns {Promise<Object>} - Instructor's courses data
 */
export const getInstructorCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/courses', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching instructor courses:', error);
    // Fallback to mock data
    return {
      success: false,
      data: {
        courses: [
          {
            id: 1,
            title: 'React Fundamentals',
            status: 'published',
            students: 120,
            revenue: 2400,
            rating: 4.8,
            createdAt: '2024-01-15',
            lastModified: '2024-01-20',
            modules: 8,
            lessons: 32
          },
          {
            id: 2,
            title: 'Advanced JavaScript',
            status: 'draft',
            students: 0,
            revenue: 0,
            rating: 0,
            createdAt: '2024-01-20',
            lastModified: '2024-01-22',
            modules: 6,
            lessons: 24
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
 * Get course builder data
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Course builder data
 */
export const getCourseBuilder = async (courseId) => {
  try {
    const response = await apiClient.get(`/instructor/courses/builder/${courseId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching course builder data:', error);
    return {
      success: false,
      data: {
        course: {
          id: courseId,
          title: 'Sample Course',
          description: 'Course description',
          modules: [
            {
              id: 1,
              title: 'Introduction',
              order: 1,
              lessons: [
                {
                  id: 1,
                  title: 'Welcome',
                  type: 'video',
                  duration: 300,
                  order: 1
                }
              ]
            }
          ]
        },
        templates: [],
        settings: {
          drip: false,
          certificate: true,
          discussions: true
        }
      },
      error: error.message
    };
  }
};

/**
 * Save course builder data
 * @param {string} courseId - Course ID
 * @param {Object} courseData - Course data to save
 * @returns {Promise<Object>} - Save result
 */
export const saveCourseBuilder = async (courseId, courseData) => {
  try {
    const response = await apiClient.put(`/instructor/courses/builder/${courseId}`, courseData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error saving course builder data:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get content library
 * @param {Object} params - Query parameters (type, category, search, etc.)
 * @returns {Promise<Object>} - Content library data
 */
export const getContentLibrary = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/courses/content-library', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching content library:', error);
    return {
      success: false,
      data: {
        content: [
          {
            id: 1,
            title: 'Introduction to React',
            type: 'video',
            duration: 1800,
            size: '150MB',
            createdAt: '2024-01-15',
            tags: ['react', 'javascript', 'frontend']
          },
          {
            id: 2,
            title: 'JavaScript Basics PDF',
            type: 'document',
            size: '2MB',
            createdAt: '2024-01-10',
            tags: ['javascript', 'basics']
          }
        ],
        categories: ['Videos', 'Documents', 'Images', 'Audio'],
        totalSize: '500MB',
        usedSpace: '152MB'
      },
      error: error.message
    };
  }
};

/**
 * Upload content to library
 * @param {FormData} formData - File upload data
 * @returns {Promise<Object>} - Upload result
 */
export const uploadContent = async (formData) => {
  try {
    const response = await apiClient.post('/instructor/courses/content-library/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error uploading content:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Delete content from library
 * @param {string} contentId - Content ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteContent = async (contentId) => {
  try {
    await apiClient.delete(`/instructor/courses/content-library/${contentId}`);
    return {
      success: true
    };
  } catch (error) {
    console.error('Error deleting content:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get course version history
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Version history data
 */
export const getVersionHistory = async (courseId) => {
  try {
    const response = await apiClient.get(`/instructor/courses/version-control/${courseId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching version history:', error);
    return {
      success: false,
      data: {
        versions: [
          {
            id: 1,
            version: '1.0.0',
            createdAt: '2024-01-15',
            author: 'John Doe',
            changes: 'Initial course creation',
            isCurrent: true
          }
        ],
        currentVersion: '1.0.0'
      },
      error: error.message
    };
  }
};

/**
 * Create course version
 * @param {string} courseId - Course ID
 * @param {Object} versionData - Version data
 * @returns {Promise<Object>} - Created version
 */
export const createVersion = async (courseId, versionData) => {
  try {
    const response = await apiClient.post(`/instructor/courses/version-control/${courseId}`, versionData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error creating version:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Restore course version
 * @param {string} courseId - Course ID
 * @param {string} versionId - Version ID to restore
 * @returns {Promise<Object>} - Restore result
 */
export const restoreVersion = async (courseId, versionId) => {
  try {
    const response = await apiClient.post(`/instructor/courses/version-control/${courseId}/restore/${versionId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error restoring version:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get collaboration settings
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Collaboration data
 */
export const getCollaboration = async (courseId) => {
  try {
    const response = await apiClient.get(`/instructor/courses/collaboration/${courseId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching collaboration data:', error);
    return {
      success: false,
      data: {
        collaborators: [],
        permissions: {
          canEdit: true,
          canPublish: false,
          canInvite: false
        },
        invitations: []
      },
      error: error.message
    };
  }
};

/**
 * Invite collaborator
 * @param {string} courseId - Course ID
 * @param {Object} invitationData - Invitation data (email, permissions)
 * @returns {Promise<Object>} - Invitation result
 */
export const inviteCollaborator = async (courseId, invitationData) => {
  try {
    const response = await apiClient.post(`/instructor/courses/collaboration/${courseId}/invite`, invitationData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error inviting collaborator:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Update collaborator permissions
 * @param {string} courseId - Course ID
 * @param {string} collaboratorId - Collaborator ID
 * @param {Object} permissions - New permissions
 * @returns {Promise<Object>} - Update result
 */
export const updateCollaboratorPermissions = async (courseId, collaboratorId, permissions) => {
  try {
    const response = await apiClient.put(`/instructor/courses/collaboration/${courseId}/collaborators/${collaboratorId}`, { permissions });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error updating collaborator permissions:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Remove collaborator
 * @param {string} courseId - Course ID
 * @param {string} collaboratorId - Collaborator ID
 * @returns {Promise<Object>} - Removal result
 */
export const removeCollaborator = async (courseId, collaboratorId) => {
  try {
    await apiClient.delete(`/instructor/courses/collaboration/${courseId}/collaborators/${collaboratorId}`);
    return {
      success: true
    };
  } catch (error) {
    console.error('Error removing collaborator:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Publish course
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Publish result
 */
export const publishCourse = async (courseId) => {
  try {
    const response = await apiClient.post(`/instructor/courses/${courseId}/publish`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error publishing course:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Unpublish course
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} - Unpublish result
 */
export const unpublishCourse = async (courseId) => {
  try {
    const response = await apiClient.post(`/instructor/courses/${courseId}/unpublish`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error unpublishing course:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

export default {
  getInstructorCourses,
  getCourseBuilder,
  saveCourseBuilder,
  getContentLibrary,
  uploadContent,
  deleteContent,
  getVersionHistory,
  createVersion,
  restoreVersion,
  getCollaboration,
  inviteCollaborator,
  updateCollaboratorPermissions,
  removeCollaborator,
  publishCourse,
  unpublishCourse
};