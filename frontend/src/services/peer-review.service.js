import api from '../utils/api';
import { handleApiError } from '../utils/errorHandler';

/**
 * Service for peer review-related API calls
 */
class PeerReviewService {
  /**
   * Get a peer review by ID
   * @param {string} reviewId - ID of the peer review
   * @returns {Promise<Object>} Peer review data
   */
  async getPeerReview(reviewId) {
    try {
      const response = await api.get(`/peer-reviews/${reviewId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get all peer reviews for a user
   * @param {Object} params - Query parameters
   * @param {string} params.status - Filter by status (optional)
   * @returns {Promise<Array>} List of peer reviews
   */
  async getUserPeerReviews(params = {}) {
    try {
      const response = await api.get('/peer-reviews/user', { params });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Submit a peer review
   * @param {string} reviewId - ID of the peer review
   * @param {Object} reviewData - Review data to submit
   * @returns {Promise<Object>} Submitted peer review
   */
  async submitPeerReview(reviewId, reviewData) {
    try {
      const response = await api.post(`/peer-reviews/${reviewId}/submit`, reviewData);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Save a draft of a peer review
   * @param {string} reviewId - ID of the peer review
   * @param {Object} draftData - Draft data to save
   * @returns {Promise<Object>} Saved draft
   */
  async savePeerReviewDraft(reviewId, draftData) {
    try {
      const response = await api.post(`/peer-reviews/${reviewId}/draft`, draftData);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get peer review statistics for a user
   * @returns {Promise<Object>} Peer review statistics
   */
  async getUserPeerReviewStats() {
    try {
      const response = await api.get('/peer-reviews/user/stats');
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }
}

export default new PeerReviewService();
