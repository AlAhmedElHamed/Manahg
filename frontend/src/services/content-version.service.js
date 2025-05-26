import axios from 'axios';

/**
 * Service for managing content versions and revision history
 */
class ContentVersionService {
  /**
   * Create a new version of content
   * @param {String} contentType - Type of content (course, module, lesson, quiz)
   * @param {String} contentId - ID of the content
   * @param {Object} options - Version options
   * @returns {Promise<Object>} Created version
   */
  async createVersion(contentType, contentId, options = {}) {
    try {
      const response = await axios.post(`/api/content-versions/${contentType}/${contentId}`, {
        commitMessage: options.commitMessage || '',
        isMajorVersion: options.isMajorVersion || false,
        tags: options.tags || []
      });
      
      return response.data;
    } catch (error) {
      console.error('Error creating version:', error);
      throw error;
    }
  }

  /**
   * Get versions of content
   * @param {String} contentType - Type of content
   * @param {String} contentId - ID of the content
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Versions and pagination data
   */
  async getVersions(contentType, contentId, options = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      if (options.page) {
        queryParams.append('page', options.page);
      }
      
      if (options.limit) {
        queryParams.append('limit', options.limit);
      }
      
      if (options.isMajorVersion !== undefined) {
        queryParams.append('isMajorVersion', options.isMajorVersion);
      }
      
      if (options.isPublished !== undefined) {
        queryParams.append('isPublished', options.isPublished);
      }
      
      if (options.tags && options.tags.length > 0) {
        queryParams.append('tags', options.tags.join(','));
      }
      
      if (options.sortAscending !== undefined) {
        queryParams.append('sortAscending', options.sortAscending);
      }
      
      const queryString = queryParams.toString();
      const url = `/api/content-versions/${contentType}/${contentId}${queryString ? `?${queryString}` : ''}`;
      
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error getting versions:', error);
      throw error;
    }
  }

  /**
   * Get a specific version
   * @param {String} versionId - ID of the version
   * @returns {Promise<Object>} Version data
   */
  async getVersion(versionId) {
    try {
      const response = await axios.get(`/api/content-versions/version/${versionId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting version:', error);
      throw error;
    }
  }

  /**
   * Restore content to a specific version
   * @param {String} versionId - ID of the version
   * @param {Boolean} createNewVersion - Whether to create a new version after restore
   * @returns {Promise<Object>} Restored content and version data
   */
  async restoreVersion(versionId, createNewVersion = true) {
    try {
      const response = await axios.post(`/api/content-versions/restore/${versionId}`, {
        createNewVersion
      });
      
      return response.data;
    } catch (error) {
      console.error('Error restoring version:', error);
      throw error;
    }
  }

  /**
   * Compare two versions
   * @param {String} versionId1 - ID of the first version
   * @param {String} versionId2 - ID of the second version
   * @returns {Promise<Object>} Comparison data
   */
  async compareVersions(versionId1, versionId2) {
    try {
      const response = await axios.get(`/api/content-versions/compare/${versionId1}/${versionId2}`);
      return response.data;
    } catch (error) {
      console.error('Error comparing versions:', error);
      throw error;
    }
  }

  /**
   * Publish a version
   * @param {String} versionId - ID of the version
   * @returns {Promise<Object>} Published version data
   */
  async publishVersion(versionId) {
    try {
      const response = await axios.post(`/api/content-versions/publish/${versionId}`);
      return response.data;
    } catch (error) {
      console.error('Error publishing version:', error);
      throw error;
    }
  }

  /**
   * Delete a version
   * @param {String} versionId - ID of the version
   * @returns {Promise<Object>} Response data
   */
  async deleteVersion(versionId) {
    try {
      const response = await axios.delete(`/api/content-versions/version/${versionId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting version:', error);
      throw error;
    }
  }
}

export default new ContentVersionService();
