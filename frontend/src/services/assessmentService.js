/**
 * Assessment Service
 * 
 * This module provides methods for interacting with the assessment-related endpoints
 * of the manahg API.
 */

import apiClient from './apiClient';

/**
 * Get all assessments
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of assessment objects
 */
export const getAssessments = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/assessments', { params });
    // Ensure we're returning an array, even if the API returns {data: [...]} structure
    return Array.isArray(response.data) ? response.data : 
           (response.data && Array.isArray(response.data.assessments) ? response.data.assessments : []);
  } catch (error) {
    console.error('Error fetching assessments:', error);
    return []; // Return empty array as fallback
  }
};

/**
 * Get an assessment by ID
 * @param {string} id - Assessment ID
 * @returns {Promise<Object|null>} - Assessment object or null if not found
 */
export const getAssessmentById = async (id) => {
  try {
    const response = await apiClient.get(`/instructor/assessments/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching assessment ${id}:`, error);
    return null;
  }
};

/**
 * Create a new assessment
 * @param {Object} assessmentData - Assessment data
 * @returns {Promise<Object>} - Created assessment object
 */
export const createAssessment = async (assessmentData) => {
  try {
    const response = await apiClient.post('/instructor/assessments', assessmentData);
    return response.data;
  } catch (error) {
    console.error('Error creating assessment:', error);
    throw error;
  }
};

/**
 * Update an assessment
 * @param {string} id - Assessment ID
 * @param {Object} assessmentData - Updated assessment data
 * @returns {Promise<Object>} - Updated assessment object
 */
export const updateAssessment = async (id, assessmentData) => {
  try {
    const response = await apiClient.put(`/instructor/assessments/${id}`, assessmentData);
    return response.data;
  } catch (error) {
    console.error(`Error updating assessment ${id}:`, error);
    throw error;
  }
};

/**
 * Delete an assessment
 * @param {string} id - Assessment ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteAssessment = async (id) => {
  try {
    await apiClient.delete(`/instructor/assessments/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting assessment ${id}:`, error);
    return false;
  }
};

/**
 * Get question bank
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of question objects
 */
export const getQuestionBank = async (params = {}) => {
  try {
    const response = await apiClient.get('/instructor/question-bank', { params });
    // Ensure we're returning an array, even if the API returns {data: [...]} structure
    return Array.isArray(response.data) ? response.data : 
           (response.data && Array.isArray(response.data.questions) ? response.data.questions : []);
  } catch (error) {
    console.error('Error fetching question bank:', error);
    return [];
  }
};

/**
 * Get a question by ID
 * @param {string} id - Question ID
 * @returns {Promise<Object|null>} - Question object or null if not found
 */
export const getQuestionById = async (id) => {
  try {
    const response = await apiClient.get(`/instructor/question-bank/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching question ${id}:`, error);
    return null;
  }
};

/**
 * Create a new question
 * @param {Object} questionData - Question data
 * @returns {Promise<Object>} - Created question object
 */
export const createQuestion = async (questionData) => {
  try {
    const response = await apiClient.post('/instructor/question-bank', questionData);
    return response.data;
  } catch (error) {
    console.error('Error creating question:', error);
    throw error;
  }
};

/**
 * Update a question
 * @param {string} id - Question ID
 * @param {Object} questionData - Updated question data
 * @returns {Promise<Object>} - Updated question object
 */
export const updateQuestion = async (id, questionData) => {
  try {
    const response = await apiClient.put(`/instructor/question-bank/${id}`, questionData);
    return response.data;
  } catch (error) {
    console.error(`Error updating question ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a question
 * @param {string} id - Question ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteQuestion = async (id) => {
  try {
    await apiClient.delete(`/instructor/question-bank/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting question ${id}:`, error);
    return false;
  }
};

/**
 * Get assessment submissions
 * @param {string} assessmentId - Assessment ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of submission objects
 */
export const getAssessmentSubmissions = async (assessmentId, params = {}) => {
  try {
    const response = await apiClient.get(`/assessments/${assessmentId}/submissions`, { params });
    // Ensure we're returning an array, even if the API returns {data: [...]} structure
    return Array.isArray(response.data) ? response.data : 
           (response.data && Array.isArray(response.data.submissions) ? response.data.submissions : []);
  } catch (error) {
    console.error(`Error fetching submissions for assessment ${assessmentId}:`, error);
    return [];
  }
};

/**
 * Get a specific submission
 * @param {string} assessmentId - Assessment ID
 * @param {string} submissionId - Submission ID
 * @returns {Promise<Object|null>} - Submission object or null if not found
 */
export const getSubmission = async (assessmentId, submissionId) => {
  try {
    const response = await apiClient.get(`/assessments/${assessmentId}/submissions/${submissionId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching submission ${submissionId}:`, error);
    return null;
  }
};

/**
 * Submit an assessment
 * @param {string} assessmentId - Assessment ID
 * @param {Object} submissionData - Submission data
 * @returns {Promise<Object>} - Submission result
 */
export const submitAssessment = async (assessmentId, submissionData) => {
  try {
    const response = await apiClient.post(`/assessments/${assessmentId}/submit`, submissionData);
    return response.data;
  } catch (error) {
    console.error(`Error submitting assessment ${assessmentId}:`, error);
    throw error;
  }
};

/**
 * Grade a submission
 * @param {string} assessmentId - Assessment ID
 * @param {string} submissionId - Submission ID
 * @param {Object} gradingData - Grading data
 * @returns {Promise<Object>} - Updated submission with grades
 */
export const gradeSubmission = async (assessmentId, submissionId, gradingData) => {
  try {
    const response = await apiClient.post(
      `/assessments/${assessmentId}/submissions/${submissionId}/grade`, 
      gradingData
    );
    return response.data;
  } catch (error) {
    console.error(`Error grading submission ${submissionId}:`, error);
    throw error;
  }
};
