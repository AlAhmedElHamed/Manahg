import apiClient from './apiClient';

/**
 * Assignment Service
 * Handles all assignment-related API calls for instructors and students
 */
class AssignmentService {
  // Instructor Assignment Management
  
  /**
   * Get all assignments for an instructor
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Assignment data
   */
  async getInstructorAssignments(params = {}) {
    try {
      const response = await apiClient.get('/api/instructor/assignments', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching instructor assignments:', error);
      // Fallback to mock data
      return this.getMockInstructorAssignments();
    }
  }

  /**
   * Create a new assignment
   * @param {Object} assignmentData - Assignment details
   * @returns {Promise<Object>} Created assignment
   */
  async createAssignment(assignmentData) {
    try {
      const response = await apiClient.post('/api/instructor/assignments/create', assignmentData);
      return response.data;
    } catch (error) {
      console.error('Error creating assignment:', error);
      throw error;
    }
  }

  /**
   * Update an existing assignment
   * @param {string} assignmentId - Assignment ID
   * @param {Object} assignmentData - Updated assignment details
   * @returns {Promise<Object>} Updated assignment
   */
  async updateAssignment(assignmentId, assignmentData) {
    try {
      const response = await apiClient.put(`/api/instructor/assignments/${assignmentId}`, assignmentData);
      return response.data;
    } catch (error) {
      console.error('Error updating assignment:', error);
      throw error;
    }
  }

  /**
   * Delete an assignment
   * @param {string} assignmentId - Assignment ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteAssignment(assignmentId) {
    try {
      const response = await apiClient.delete(`/api/instructor/assignments/${assignmentId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting assignment:', error);
      throw error;
    }
  }

  /**
   * Get assignment submissions
   * @param {string} assignmentId - Assignment ID
   * @returns {Promise<Object>} Submission data
   */
  async getAssignmentSubmissions(assignmentId) {
    try {
      const response = await apiClient.get(`/api/instructor/assignments/${assignmentId}/submissions`);
      return response.data;
    } catch (error) {
      console.error('Error fetching assignment submissions:', error);
      return this.getMockSubmissions();
    }
  }

  /**
   * Grade an assignment submission
   * @param {string} submissionId - Submission ID
   * @param {Object} gradeData - Grade and feedback
   * @returns {Promise<Object>} Grading result
   */
  async gradeSubmission(submissionId, gradeData) {
    try {
      const response = await apiClient.post(`/api/instructor/assignments/submissions/${submissionId}/grade`, gradeData);
      return response.data;
    } catch (error) {
      console.error('Error grading submission:', error);
      throw error;
    }
  }

  /**
   * Bulk grade multiple submissions
   * @param {Array} submissions - Array of submission IDs and grades
   * @returns {Promise<Object>} Bulk grading result
   */
  async bulkGradeSubmissions(submissions) {
    try {
      const response = await apiClient.post('/api/instructor/assignments/bulk-grading', { submissions });
      return response.data;
    } catch (error) {
      console.error('Error bulk grading submissions:', error);
      throw error;
    }
  }

  /**
   * Get rubrics for assignments
   * @returns {Promise<Object>} Rubric data
   */
  async getRubrics() {
    try {
      const response = await apiClient.get('/api/instructor/assignments/rubrics');
      return response.data;
    } catch (error) {
      console.error('Error fetching rubrics:', error);
      return this.getMockRubrics();
    }
  }

  /**
   * Create or update a rubric
   * @param {Object} rubricData - Rubric details
   * @returns {Promise<Object>} Rubric result
   */
  async saveRubric(rubricData) {
    try {
      const url = rubricData.id 
        ? `/api/instructor/assignments/rubrics/${rubricData.id}`
        : '/api/instructor/assignments/rubrics';
      const method = rubricData.id ? 'put' : 'post';
      const response = await apiClient[method](url, rubricData);
      return response.data;
    } catch (error) {
      console.error('Error saving rubric:', error);
      throw error;
    }
  }

  /**
   * Check for plagiarism in submissions
   * @param {string} assignmentId - Assignment ID
   * @returns {Promise<Object>} Plagiarism check results
   */
  async checkPlagiarism(assignmentId) {
    try {
      const response = await apiClient.post(`/api/instructor/assignments/${assignmentId}/plagiarism`);
      return response.data;
    } catch (error) {
      console.error('Error checking plagiarism:', error);
      return this.getMockPlagiarismResults();
    }
  }

  // Student Assignment Functions

  /**
   * Get assignments for a student
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Student assignment data
   */
  async getStudentAssignments(params = {}) {
    try {
      const response = await apiClient.get('/api/student/assignments', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching student assignments:', error);
      return this.getMockStudentAssignments();
    }
  }

  /**
   * Submit an assignment
   * @param {string} assignmentId - Assignment ID
   * @param {FormData} submissionData - Submission files and data
   * @returns {Promise<Object>} Submission result
   */
  async submitAssignment(assignmentId, submissionData) {
    try {
      const response = await apiClient.post(`/api/student/assignments/${assignmentId}/submit`, submissionData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting assignment:', error);
      throw error;
    }
  }

  /**
   * Get peer review assignments
   * @returns {Promise<Object>} Peer review data
   */
  async getPeerReviewAssignments() {
    try {
      const response = await apiClient.get('/api/student/assignments/peer-review');
      return response.data;
    } catch (error) {
      console.error('Error fetching peer review assignments:', error);
      return this.getMockPeerReviews();
    }
  }

  /**
   * Submit a peer review
   * @param {string} reviewId - Review ID
   * @param {Object} reviewData - Review feedback and scores
   * @returns {Promise<Object>} Review submission result
   */
  async submitPeerReview(reviewId, reviewData) {
    try {
      const response = await apiClient.post(`/api/student/assignments/peer-review/${reviewId}`, reviewData);
      return response.data;
    } catch (error) {
      console.error('Error submitting peer review:', error);
      throw error;
    }
  }

  // Mock Data Methods (fallbacks when API is unavailable)

  getMockInstructorAssignments() {
    return {
      success: true,
      data: {
        assignments: [
          {
            id: 1,
            title: 'Build a React Component',
            courseId: 1,
            courseName: 'Introduction to React',
            status: 'active',
            dueDate: '2025-07-15',
            submissionCount: 98,
            gradedCount: 76,
            points: 100,
            type: 'project',
            description: 'Create a reusable React component with props and state management.'
          },
          {
            id: 2,
            title: 'JavaScript Design Patterns Implementation',
            courseId: 2,
            courseName: 'Advanced JavaScript Patterns',
            status: 'draft',
            dueDate: '2025-08-01',
            submissionCount: 0,
            gradedCount: 0,
            points: 150,
            type: 'project',
            description: 'Implement common design patterns in JavaScript.'
          },
          {
            id: 3,
            title: 'MongoDB Schema Design',
            courseId: 3,
            courseName: 'Full Stack Development with MERN',
            status: 'active',
            dueDate: '2025-07-10',
            submissionCount: 45,
            gradedCount: 20,
            points: 80,
            type: 'exercise',
            description: 'Design and implement a MongoDB schema for an e-commerce application.'
          }
        ],
        total: 3,
        page: 1,
        limit: 10
      }
    };
  }

  getMockStudentAssignments() {
    return {
      success: true,
      data: {
        assignments: [
          {
            id: 1,
            title: 'Build a Todo App with React Hooks',
            course: 'Introduction to React',
            courseId: 1,
            dueDate: '2025-06-25',
            status: 'pending',
            points: null,
            maxPoints: 100,
            description: 'Create a simple todo application using React Hooks for state management.',
            submissionType: 'file',
            hasSubmitted: false,
            feedback: null,
            attachments: [
              { name: 'Assignment_Instructions.pdf', url: '#' },
              { name: 'Starter_Code.zip', url: '#' }
            ]
          },
          {
            id: 2,
            title: 'Data Visualization with Matplotlib',
            course: 'Python for Data Science',
            courseId: 3,
            dueDate: '2025-06-15',
            status: 'graded',
            points: 75,
            maxPoints: 80,
            description: 'Create visualizations of the provided dataset using Matplotlib.',
            submissionType: 'file',
            hasSubmitted: true,
            submissionDate: '2025-06-14',
            feedback: 'Great work on the visualizations! Consider adding more descriptive labels.',
            attachments: [
              { name: 'Dataset.csv', url: '#' },
              { name: 'Visualization_Requirements.pdf', url: '#' }
            ]
          }
        ],
        total: 2,
        page: 1,
        limit: 10
      }
    };
  }

  getMockSubmissions() {
    return {
      success: true,
      data: {
        submissions: [
          {
            id: 1,
            studentId: 101,
            studentName: 'John Doe',
            submittedAt: '2025-06-20T10:30:00Z',
            status: 'submitted',
            grade: null,
            feedback: null,
            files: [
              { name: 'todo-app.zip', url: '#', size: '2.5 MB' }
            ]
          },
          {
            id: 2,
            studentId: 102,
            studentName: 'Jane Smith',
            submittedAt: '2025-06-19T14:15:00Z',
            status: 'graded',
            grade: 95,
            feedback: 'Excellent implementation with clean code structure.',
            files: [
              { name: 'react-component.zip', url: '#', size: '1.8 MB' }
            ]
          }
        ],
        total: 2,
        page: 1,
        limit: 10
      }
    };
  }

  getMockRubrics() {
    return {
      success: true,
      data: {
        rubrics: [
          {
            id: 1,
            name: 'Programming Assignment Rubric',
            criteria: [
              {
                name: 'Code Quality',
                description: 'Clean, readable, and well-structured code',
                points: 25
              },
              {
                name: 'Functionality',
                description: 'All requirements met and working correctly',
                points: 50
              },
              {
                name: 'Documentation',
                description: 'Clear comments and documentation',
                points: 15
              },
              {
                name: 'Testing',
                description: 'Adequate test coverage',
                points: 10
              }
            ],
            totalPoints: 100
          }
        ]
      }
    };
  }

  getMockPlagiarismResults() {
    return {
      success: true,
      data: {
        results: [
          {
            submissionId: 1,
            studentName: 'John Doe',
            similarityScore: 15,
            status: 'clean',
            matches: []
          },
          {
            submissionId: 2,
            studentName: 'Jane Smith',
            similarityScore: 85,
            status: 'flagged',
            matches: [
              {
                source: 'GitHub Repository',
                similarity: 85,
                url: 'https://github.com/example/repo'
              }
            ]
          }
        ]
      }
    };
  }

  getMockPeerReviews() {
    return {
      success: true,
      data: {
        reviews: [
          {
            id: 1,
            assignmentTitle: 'React Component Project',
            submissionId: 101,
            dueDate: '2025-06-30',
            status: 'pending',
            criteria: [
              { name: 'Code Quality', maxPoints: 25 },
              { name: 'Functionality', maxPoints: 50 },
              { name: 'Documentation', maxPoints: 25 }
            ]
          }
        ]
      }
    };
  }
}

export default new AssignmentService();