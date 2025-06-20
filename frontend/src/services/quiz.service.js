import api from '../utils/api';
import { handleApiError } from '../utils/errorHandler';

/**
 * Service for quiz-related API calls
 */
class QuizService {
  /**
   * Get a quiz by ID
   * @param {string} quizId - ID of the quiz
   * @returns {Promise<Object>} Quiz data
   */
  async getQuiz(quizId) {
    try {
      const response = await api.get(`/quizzes/${quizId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get all quizzes for a course
   * @param {string} courseId - ID of the course
   * @returns {Promise<Array>} List of quizzes
   */
  async getCourseQuizzes(courseId) {
    try {
      const response = await api.get(`/courses/${courseId}/quizzes`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get question banks for a course
   * @param {string} courseId - ID of the course
   * @returns {Promise<Array>} List of question banks
   */
  async getQuestionBanks(courseId) {
    try {
      const response = await api.get(`/courses/${courseId}/question-banks`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Create a new question bank
   * @param {string} courseId - ID of the course
   * @param {Object} bankData - Question bank data
   * @returns {Promise<Object>} Created question bank
   */
  async createQuestionBank(courseId, bankData) {
    try {
      const response = await api.post(`/courses/${courseId}/question-banks`, bankData);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Update a question bank
   * @param {string} bankId - ID of the question bank
   * @param {Object} bankData - Updated question bank data
   * @returns {Promise<Object>} Updated question bank
   */
  async updateQuestionBank(bankId, bankData) {
    try {
      const response = await api.put(`/question-banks/${bankId}`, bankData);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Delete a question bank
   * @param {string} bankId - ID of the question bank
   * @returns {Promise<Object>} Response data
   */
  async deleteQuestionBank(bankId) {
    try {
      const response = await api.delete(`/question-banks/${bankId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Update a quiz
   * @param {string} quizId - ID of the quiz
   * @param {Object} quizData - Updated quiz data
   * @returns {Promise<Object>} Updated quiz
   */
  async updateQuiz(quizId, quizData) {
    try {
      const response = await api.put(`/quizzes/${quizId}`, quizData);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Get quiz results
   * @param {string} quizId - ID of the quiz
   * @param {Object} params - Query parameters
   * @returns {Promise<Array>} Quiz results
   */
  async getQuizResults(quizId, params = {}) {
    try {
      const response = await api.get(`/quizzes/${quizId}/results`, { params });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }

  /**
   * Grade a quiz submission using AI
   * @param {string} submissionId - ID of the submission
   * @returns {Promise<Object>} Graded submission
   */
  async gradeWithAI(submissionId) {
    try {
      const response = await api.post(`/quiz-submissions/${submissionId}/grade-ai`);
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  }
}

export default new QuizService();
