import apiClient from './apiClient';

/**
 * Quiz Service
 * Handles all quiz-related API calls for instructors and students
 */
class QuizService {
  // Instructor Quiz Management
  
  /**
   * Get all quizzes for an instructor
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Quiz data
   */
  async getInstructorQuizzes(params = {}) {
    try {
      const response = await apiClient.get('/api/instructor/quizzes', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching instructor quizzes:', error);
      // Fallback to mock data
      return this.getMockInstructorQuizzes();
    }
  }

  /**
   * Create a new quiz
   * @param {Object} quizData - Quiz details
   * @returns {Promise<Object>} Created quiz
   */
  async createQuiz(quizData) {
    try {
      const response = await apiClient.post('/api/instructor/quizzes/create', quizData);
      return response.data;
    } catch (error) {
      console.error('Error creating quiz:', error);
      throw error;
    }
  }

  /**
   * Update an existing quiz
   * @param {string} quizId - Quiz ID
   * @param {Object} quizData - Updated quiz details
   * @returns {Promise<Object>} Updated quiz
   */
  async updateQuiz(quizId, quizData) {
    try {
      const response = await apiClient.put(`/api/instructor/quizzes/${quizId}`, quizData);
      return response.data;
    } catch (error) {
      console.error('Error updating quiz:', error);
      throw error;
    }
  }

  /**
   * Delete a quiz
   * @param {string} quizId - Quiz ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteQuiz(quizId) {
    try {
      const response = await apiClient.delete(`/api/instructor/quizzes/${quizId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  }

  /**
   * Get question bank for quiz creation
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Question bank data
   */
  async getQuestionBank(params = {}) {
    try {
      const response = await apiClient.get('/api/instructor/quizzes/question-bank', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching question bank:', error);
      return this.getMockQuestionBank();
    }
  }

  /**
   * Add question to question bank
   * @param {Object} questionData - Question details
   * @returns {Promise<Object>} Created question
   */
  async addQuestionToBank(questionData) {
    try {
      const response = await apiClient.post('/api/instructor/quizzes/question-bank', questionData);
      return response.data;
    } catch (error) {
      console.error('Error adding question to bank:', error);
      throw error;
    }
  }

  /**
   * Update question in question bank
   * @param {string} questionId - Question ID
   * @param {Object} questionData - Updated question details
   * @returns {Promise<Object>} Updated question
   */
  async updateQuestion(questionId, questionData) {
    try {
      const response = await apiClient.put(`/api/instructor/quizzes/question-bank/${questionId}`, questionData);
      return response.data;
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  /**
   * Delete question from question bank
   * @param {string} questionId - Question ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteQuestion(questionId) {
    try {
      const response = await apiClient.delete(`/api/instructor/quizzes/question-bank/${questionId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  /**
   * Get quiz attempts and results
   * @param {string} quizId - Quiz ID
   * @returns {Promise<Object>} Quiz attempts data
   */
  async getQuizAttempts(quizId) {
    try {
      const response = await apiClient.get(`/api/instructor/quizzes/${quizId}/attempts`);
      return response.data;
    } catch (error) {
      console.error('Error fetching quiz attempts:', error);
      return this.getMockQuizAttempts();
    }
  }

  /**
   * Auto-grade quiz submissions
   * @param {string} quizId - Quiz ID
   * @returns {Promise<Object>} Auto-grading results
   */
  async autoGradeQuiz(quizId) {
    try {
      const response = await apiClient.post(`/api/instructor/quizzes/${quizId}/auto-grading`);
      return response.data;
    } catch (error) {
      console.error('Error auto-grading quiz:', error);
      throw error;
    }
  }

  /**
   * Manually grade a quiz attempt
   * @param {string} attemptId - Attempt ID
   * @param {Object} gradeData - Grading details
   * @returns {Promise<Object>} Grading result
   */
  async gradeQuizAttempt(attemptId, gradeData) {
    try {
      const response = await apiClient.post(`/api/instructor/quizzes/attempts/${attemptId}/grade`, gradeData);
      return response.data;
    } catch (error) {
      console.error('Error grading quiz attempt:', error);
      throw error;
    }
  }

  /**
   * Get quiz analytics
   * @param {string} quizId - Quiz ID
   * @returns {Promise<Object>} Quiz analytics data
   */
  async getQuizAnalytics(quizId) {
    try {
      const response = await apiClient.get(`/api/instructor/quizzes/${quizId}/analytics`);
      return response.data;
    } catch (error) {
      console.error('Error fetching quiz analytics:', error);
      return this.getMockQuizAnalytics();
    }
  }

  // Student Quiz Functions

  /**
   * Get available quizzes for a student
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Student quiz data
   */
  async getStudentQuizzes(params = {}) {
    try {
      const response = await apiClient.get('/api/student/quizzes', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching student quizzes:', error);
      return this.getMockStudentQuizzes();
    }
  }

  /**
   * Start a quiz attempt
   * @param {string} quizId - Quiz ID
   * @returns {Promise<Object>} Quiz attempt data
   */
  async startQuizAttempt(quizId) {
    try {
      const response = await apiClient.post(`/api/student/quizzes/${quizId}/start`);
      return response.data;
    } catch (error) {
      console.error('Error starting quiz attempt:', error);
      throw error;
    }
  }

  /**
   * Submit quiz answers
   * @param {string} attemptId - Attempt ID
   * @param {Object} answers - Quiz answers
   * @returns {Promise<Object>} Submission result
   */
  async submitQuizAnswers(attemptId, answers) {
    try {
      const response = await apiClient.post(`/api/student/quizzes/attempts/${attemptId}/submit`, { answers });
      return response.data;
    } catch (error) {
      console.error('Error submitting quiz answers:', error);
      throw error;
    }
  }

  /**
   * Get quiz retake opportunities
   * @returns {Promise<Object>} Retake data
   */
  async getQuizRetakes() {
    try {
      const response = await apiClient.get('/api/student/quizzes/retakes');
      return response.data;
    } catch (error) {
      console.error('Error fetching quiz retakes:', error);
      return this.getMockQuizRetakes();
    }
  }

  /**
   * Request quiz retake
   * @param {string} quizId - Quiz ID
   * @param {string} reason - Retake reason
   * @returns {Promise<Object>} Retake request result
   */
  async requestQuizRetake(quizId, reason) {
    try {
      const response = await apiClient.post(`/api/student/quizzes/${quizId}/retake-request`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error requesting quiz retake:', error);
      throw error;
    }
  }

  /**
   * Get practice quizzes
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Practice quiz data
   */
  async getPracticeQuizzes(params = {}) {
    try {
      const response = await apiClient.get('/api/student/quizzes/practice', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching practice quizzes:', error);
      return this.getMockPracticeQuizzes();
    }
  }

  /**
   * Take a practice quiz
   * @param {string} practiceQuizId - Practice quiz ID
   * @returns {Promise<Object>} Practice quiz data
   */
  async takePracticeQuiz(practiceQuizId) {
    try {
      const response = await apiClient.get(`/api/student/quizzes/practice/${practiceQuizId}`);
      return response.data;
    } catch (error) {
      console.error('Error taking practice quiz:', error);
      return this.getMockPracticeQuizData();
    }
  }

  /**
   * Submit practice quiz answers
   * @param {string} practiceQuizId - Practice quiz ID
   * @param {Object} answers - Practice quiz answers
   * @returns {Promise<Object>} Practice quiz results
   */
  async submitPracticeQuiz(practiceQuizId, answers) {
    try {
      const response = await apiClient.post(`/api/student/quizzes/practice/${practiceQuizId}/submit`, { answers });
      return response.data;
    } catch (error) {
      console.error('Error submitting practice quiz:', error);
      throw error;
    }
  }

  // Mock Data Methods (fallbacks when API is unavailable)

  getMockInstructorQuizzes() {
    return {
      success: true,
      data: {
        quizzes: [
          {
            id: 1,
            title: 'React Fundamentals Quiz',
            courseId: 1,
            courseName: 'Introduction to React',
            status: 'published',
            questions: 15,
            timeLimit: 30,
            attempts: 124,
            avgScore: 78,
            lastUpdated: '2025-06-05',
            description: 'Test your knowledge of React fundamentals including components, props, and state.'
          },
          {
            id: 2,
            title: 'JavaScript Closures',
            courseId: 2,
            courseName: 'Advanced JavaScript Patterns',
            status: 'draft',
            questions: 10,
            timeLimit: 20,
            attempts: 0,
            avgScore: 0,
            lastUpdated: '2025-06-18',
            description: 'Understanding closures and their practical applications in JavaScript.'
          },
          {
            id: 3,
            title: 'MongoDB Basics',
            courseId: 3,
            courseName: 'Full Stack Development with MERN',
            status: 'published',
            questions: 12,
            timeLimit: 25,
            attempts: 67,
            avgScore: 82,
            lastUpdated: '2025-05-25',
            description: 'Basic MongoDB operations and schema design principles.'
          }
        ],
        total: 3,
        page: 1,
        limit: 10
      }
    };
  }

  getMockStudentQuizzes() {
    return {
      success: true,
      data: {
        quizzes: [
          {
            id: 1,
            title: 'React Fundamentals Quiz',
            course: 'Introduction to React',
            courseId: 1,
            dueDate: '2025-06-30',
            timeLimit: 30,
            questions: 15,
            maxAttempts: 3,
            attemptsUsed: 1,
            bestScore: 85,
            status: 'available',
            description: 'Test your knowledge of React fundamentals.'
          },
          {
            id: 2,
            title: 'JavaScript Advanced Concepts',
            course: 'Advanced JavaScript Patterns',
            courseId: 2,
            dueDate: '2025-07-05',
            timeLimit: 45,
            questions: 20,
            maxAttempts: 2,
            attemptsUsed: 0,
            bestScore: null,
            status: 'available',
            description: 'Advanced JavaScript concepts and patterns.'
          }
        ],
        total: 2,
        page: 1,
        limit: 10
      }
    };
  }

  getMockQuestionBank() {
    return {
      success: true,
      data: {
        questions: [
          {
            id: 1,
            type: 'multiple-choice',
            question: 'What is the virtual DOM in React?',
            options: [
              'A copy of the real DOM kept in memory',
              'A new type of HTML element',
              'A React component',
              'A JavaScript library'
            ],
            correctAnswer: 0,
            points: 5,
            difficulty: 'medium',
            tags: ['react', 'virtual-dom'],
            explanation: 'The virtual DOM is a programming concept where a virtual representation of the UI is kept in memory and synced with the real DOM.'
          },
          {
            id: 2,
            type: 'short-answer',
            question: 'Explain the difference between props and state in React.',
            correctAnswer: 'Props are read-only data passed from parent to child components, while state is mutable data managed within a component.',
            points: 10,
            difficulty: 'medium',
            tags: ['react', 'props', 'state'],
            explanation: 'Understanding the distinction between props and state is fundamental to React development.'
          },
          {
            id: 3,
            type: 'true-false',
            question: 'React components must always return a single element.',
            correctAnswer: false,
            points: 3,
            difficulty: 'easy',
            tags: ['react', 'components'],
            explanation: 'React components can return multiple elements using fragments or arrays.'
          }
        ],
        total: 3,
        page: 1,
        limit: 10
      }
    };
  }

  getMockQuizAttempts() {
    return {
      success: true,
      data: {
        attempts: [
          {
            id: 1,
            studentId: 101,
            studentName: 'John Doe',
            startedAt: '2025-06-20T10:00:00Z',
            submittedAt: '2025-06-20T10:25:00Z',
            score: 85,
            maxScore: 100,
            timeSpent: 25,
            status: 'completed'
          },
          {
            id: 2,
            studentId: 102,
            studentName: 'Jane Smith',
            startedAt: '2025-06-20T14:00:00Z',
            submittedAt: null,
            score: null,
            maxScore: 100,
            timeSpent: 15,
            status: 'in-progress'
          }
        ],
        total: 2,
        page: 1,
        limit: 10
      }
    };
  }

  getMockQuizAnalytics() {
    return {
      success: true,
      data: {
        overview: {
          totalAttempts: 124,
          averageScore: 78,
          completionRate: 92,
          averageTimeSpent: 22
        },
        questionAnalytics: [
          {
            questionId: 1,
            question: 'What is the virtual DOM in React?',
            correctAnswers: 98,
            totalAnswers: 124,
            successRate: 79,
            averageTimeSpent: 45
          },
          {
            questionId: 2,
            question: 'Explain the difference between props and state.',
            correctAnswers: 76,
            totalAnswers: 124,
            successRate: 61,
            averageTimeSpent: 120
          }
        ],
        scoreDistribution: [
          { range: '90-100', count: 25 },
          { range: '80-89', count: 45 },
          { range: '70-79', count: 35 },
          { range: '60-69', count: 15 },
          { range: '0-59', count: 4 }
        ]
      }
    };
  }

  getMockQuizRetakes() {
    return {
      success: true,
      data: {
        retakes: [
          {
            id: 1,
            quizTitle: 'React Fundamentals Quiz',
            originalScore: 65,
            retakeReason: 'Technical difficulties during original attempt',
            status: 'approved',
            retakeDate: '2025-06-25'
          }
        ]
      }
    };
  }

  getMockPracticeQuizzes() {
    return {
      success: true,
      data: {
        practiceQuizzes: [
          {
            id: 1,
            title: 'React Hooks Practice',
            course: 'Introduction to React',
            questions: 10,
            timeLimit: 15,
            difficulty: 'medium',
            description: 'Practice quiz for React Hooks concepts.'
          },
          {
            id: 2,
            title: 'JavaScript ES6 Features',
            course: 'Advanced JavaScript Patterns',
            questions: 8,
            timeLimit: 12,
            difficulty: 'easy',
            description: 'Practice quiz for ES6 features and syntax.'
          }
        ]
      }
    };
  }

  getMockPracticeQuizData() {
    return {
      success: true,
      data: {
        quiz: {
          id: 1,
          title: 'React Hooks Practice',
          timeLimit: 15,
          questions: [
            {
              id: 1,
              type: 'multiple-choice',
              question: 'Which hook is used for managing state in functional components?',
              options: ['useEffect', 'useState', 'useContext', 'useReducer'],
              correctAnswer: 1
            },
            {
              id: 2,
              type: 'multiple-choice',
              question: 'What does useEffect hook do?',
              options: [
                'Manages component state',
                'Handles side effects',
                'Creates context',
                'Optimizes performance'
              ],
              correctAnswer: 1
            }
          ]
        }
      }
    };
  }
}

export default new QuizService();