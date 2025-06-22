/**
 * Admin Course Service
 * 
 * This module provides methods for admin-specific course management operations
 * including bulk operations, approval workflows, and content moderation.
 */

import apiClient from './apiClient';

/**
 * Get all courses for admin management
 * @param {Object} params - Query parameters (pagination, filters, search, etc.)
 * @returns {Promise<Object>} - Courses data with pagination info
 */
export const getAllCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/courses', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching admin courses:', error);
    // Fallback to mock data
    return {
      success: false,
      data: {
        courses: [
          {
            id: 1,
            title: 'React Fundamentals',
            school: 'Tech Academy',
            instructor: 'John Doe',
            status: 'published',
            students: 120,
            createdAt: '2024-01-15',
            category: 'Programming'
          },
          {
            id: 2,
            title: 'Advanced JavaScript',
            school: 'Code School',
            instructor: 'Jane Smith',
            status: 'pending',
            students: 0,
            createdAt: '2024-01-20',
            category: 'Programming'
          },
          {
            id: 3,
            title: 'Digital Marketing Basics',
            school: 'Marketing Pro',
            instructor: 'Mike Johnson',
            status: 'draft',
            students: 45,
            createdAt: '2024-01-18',
            category: 'Marketing'
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 3,
          totalPages: 1
        }
      },
      error: error.message
    };
  }
};

/**
 * Get course approval queue
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} - Pending courses for approval
 */
export const getApprovalQueue = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/courses/approval-queue', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching approval queue:', error);
    return {
      success: false,
      data: {
        pendingCourses: [
          {
            id: 2,
            title: 'Advanced JavaScript',
            instructor: 'Jane Smith',
            school: 'Code School',
            submittedAt: '2024-01-20',
            description: 'Comprehensive JavaScript course covering ES6+ features',
            category: 'Programming'
          }
        ],
        total: 1
      },
      error: error.message
    };
  }
};

/**
 * Approve or reject a course
 * @param {string} courseId - Course ID
 * @param {string} action - 'approve' or 'reject'
 * @param {string} reason - Reason for the action (optional for approve, required for reject)
 * @returns {Promise<Object>} - Operation result
 */
export const moderateCourse = async (courseId, action, reason = '') => {
  try {
    const response = await apiClient.post(`/admin/courses/${courseId}/moderate`, {
      action,
      reason
    });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error(`Error ${action}ing course ${courseId}:`, error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Perform bulk operations on courses
 * @param {string} action - Action to perform ('publish', 'unpublish', 'delete', 'archive')
 * @param {Array} courseIds - Array of course IDs
 * @param {Object} data - Additional data for the operation
 * @returns {Promise<Object>} - Bulk operation results
 */
export const bulkCourseOperations = async (action, courseIds, data = {}) => {
  try {
    const response = await apiClient.post('/admin/courses/bulk-operations', {
      action,
      courseIds,
      data
    });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error performing bulk operation:', error);
    return {
      success: false,
      data: {
        results: {
          success: [],
          failed: courseIds.map(id => ({ id, error: 'API unavailable' })),
          total: courseIds.length
        }
      },
      error: error.message
    };
  }
};

/**
 * Get content moderation tools data
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} - Content moderation data
 */
export const getContentModeration = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/courses/content-moderation', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching content moderation data:', error);
    return {
      success: false,
      data: {
        flaggedContent: [],
        moderationStats: {
          totalReports: 0,
          pendingReviews: 0,
          resolvedToday: 0
        }
      },
      error: error.message
    };
  }
};

/**
 * Get course categories tree
 * @returns {Promise<Object>} - Hierarchical category structure
 */
export const getCategoriesTree = async () => {
  try {
    const response = await apiClient.get('/admin/courses/categories/tree');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching categories tree:', error);
    return {
      success: false,
      data: {
        categories: [
          {
            id: 1,
            name: 'Programming',
            children: [
              { id: 11, name: 'JavaScript', children: [] },
              { id: 12, name: 'Python', children: [] },
              { id: 13, name: 'React', children: [] }
            ]
          },
          {
            id: 2,
            name: 'Marketing',
            children: [
              { id: 21, name: 'Digital Marketing', children: [] },
              { id: 22, name: 'SEO', children: [] }
            ]
          }
        ]
      },
      error: error.message
    };
  }
};

/**
 * Create or update course category
 * @param {Object} categoryData - Category data
 * @returns {Promise<Object>} - Created/updated category
 */
export const saveCategory = async (categoryData) => {
  try {
    const url = categoryData.id 
      ? `/admin/courses/categories/${categoryData.id}`
      : '/admin/courses/categories';
    const method = categoryData.id ? 'put' : 'post';
    
    const response = await apiClient[method](url, categoryData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error saving category:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Delete course category
 * @param {string} categoryId - Category ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteCategory = async (categoryId) => {
  try {
    await apiClient.delete(`/admin/courses/categories/${categoryId}`);
    return {
      success: true
    };
  } catch (error) {
    console.error('Error deleting category:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get course analytics for admin
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Object>} - Course analytics data
 */
export const getCourseAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/courses/analytics', { params });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching course analytics:', error);
    return {
      success: false,
      data: {
        totalCourses: 0,
        publishedCourses: 0,
        pendingApproval: 0,
        totalEnrollments: 0,
        revenueThisMonth: 0,
        topCategories: [],
        courseGrowth: []
      },
      error: error.message
    };
  }
};

export default {
  getAllCourses,
  getApprovalQueue,
  moderateCourse,
  bulkCourseOperations,
  getContentModeration,
  getCategoriesTree,
  saveCategory,
  deleteCategory,
  getCourseAnalytics
};