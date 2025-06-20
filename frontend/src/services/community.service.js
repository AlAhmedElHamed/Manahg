import api from '../utils/api';
import { handleApiError } from '../utils/errorHandlers';

/**
 * Service for community-related API calls
 */
const CommunityService = {
  /**
   * Get all forums
   * @returns {Promise} - Promise with forums data
   */
  async getForums() {
    try {
      const response = await api.get('/community/forums');
      return response.data;
    } catch (error) {
      return handleApiError('Error fetching forums', error);
    }
  },

  /**
   * Get forum details by ID
   * @param {string} forumId - Forum ID
   * @returns {Promise} - Promise with forum details
   */
  async getForumById(forumId) {
    try {
      const response = await api.get(`/community/forums/${forumId}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching forum with ID ${forumId}`, error);
    }
  },

  /**
   * Get topics for a forum
   * @param {string} forumId - Forum ID
   * @param {Object} params - Optional query parameters
   * @returns {Promise} - Promise with topics data
   */
  async getTopics(forumId, params = {}) {
    try {
      const response = await api.get(`/community/forums/${forumId}/topics`, { params });
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching topics for forum ${forumId}`, error);
    }
  },

  /**
   * Create a new topic
   * @param {string} forumId - Forum ID
   * @param {Object} topicData - Topic data
   * @returns {Promise} - Promise with created topic
   */
  async createTopic(forumId, topicData) {
    try {
      const response = await api.post(`/community/forums/${forumId}/topics`, topicData);
      return response.data;
    } catch (error) {
      return handleApiError('Error creating topic', error);
    }
  },

  /**
   * Get topic details by ID
   * @param {string} topicId - Topic ID
   * @returns {Promise} - Promise with topic details
   */
  async getTopicById(topicId) {
    try {
      const response = await api.get(`/community/topics/${topicId}`);
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching topic with ID ${topicId}`, error);
    }
  },

  /**
   * Get replies for a topic
   * @param {string} topicId - Topic ID
   * @param {Object} params - Optional query parameters
   * @returns {Promise} - Promise with replies data
   */
  async getReplies(topicId, params = {}) {
    try {
      const response = await api.get(`/community/topics/${topicId}/replies`, { params });
      return response.data;
    } catch (error) {
      return handleApiError(`Error fetching replies for topic ${topicId}`, error);
    }
  },

  /**
   * Create a reply to a topic
   * @param {string} topicId - Topic ID
   * @param {Object} replyData - Reply data
   * @returns {Promise} - Promise with created reply
   */
  async createReply(topicId, replyData) {
    try {
      const response = await api.post(`/community/topics/${topicId}/replies`, replyData);
      return response.data;
    } catch (error) {
      return handleApiError('Error creating reply', error);
    }
  }
};

export default CommunityService;
