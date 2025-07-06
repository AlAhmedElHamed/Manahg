import apiClient from './apiClient';

/**
 * Grading Service
 * Handles all grading and feedback-related API calls
 */
class GradingService {
  // Instructor Grading Functions
  
  /**
   * Get gradebook for a course
   * @param {string} courseId - Course ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Gradebook data
   */
  async getGradebook(courseId, params = {}) {
    try {
      const response = await apiClient.get(`/api/instructor/grading/gradebook/${courseId}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching gradebook:', error);
      return this.getMockGradebook();
    }
  }

  /**
   * Get pending grading items
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Pending grading data
   */
  async getPendingGrading(params = {}) {
    try {
      const response = await apiClient.get('/api/instructor/grading/pending', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching pending grading:', error);
      return this.getMockPendingGrading();
    }
  }

  /**
   * Grade a submission
   * @param {string} submissionId - Submission ID
   * @param {Object} gradeData - Grade and feedback data
   * @returns {Promise<Object>} Grading result
   */
  async gradeSubmission(submissionId, gradeData) {
    try {
      const response = await apiClient.post(`/api/instructor/grading/submissions/${submissionId}`, gradeData);
      return response.data;
    } catch (error) {
      console.error('Error grading submission:', error);
      throw error;
    }
  }

  /**
   * Bulk grade multiple submissions
   * @param {Array} submissions - Array of submission grading data
   * @returns {Promise<Object>} Bulk grading result
   */
  async bulkGradeSubmissions(submissions) {
    try {
      const response = await apiClient.post('/api/instructor/grading/bulk-grade', { submissions });
      return response.data;
    } catch (error) {
      console.error('Error bulk grading submissions:', error);
      throw error;
    }
  }

  /**
   * Get feedback templates
   * @returns {Promise<Object>} Feedback templates
   */
  async getFeedbackTemplates() {
    try {
      const response = await apiClient.get('/api/instructor/grading/feedback-templates');
      return response.data;
    } catch (error) {
      console.error('Error fetching feedback templates:', error);
      return this.getMockFeedbackTemplates();
    }
  }

  /**
   * Create or update feedback template
   * @param {Object} templateData - Template data
   * @returns {Promise<Object>} Template result
   */
  async saveFeedbackTemplate(templateData) {
    try {
      const url = templateData.id 
        ? `/api/instructor/grading/feedback-templates/${templateData.id}`
        : '/api/instructor/grading/feedback-templates';
      const method = templateData.id ? 'put' : 'post';
      const response = await apiClient[method](url, templateData);
      return response.data;
    } catch (error) {
      console.error('Error saving feedback template:', error);
      throw error;
    }
  }

  /**
   * Delete feedback template
   * @param {string} templateId - Template ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteFeedbackTemplate(templateId) {
    try {
      const response = await apiClient.delete(`/api/instructor/grading/feedback-templates/${templateId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting feedback template:', error);
      throw error;
    }
  }

  /**
   * Get grading rubrics
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Rubrics data
   */
  async getGradingRubrics(params = {}) {
    try {
      const response = await apiClient.get('/api/instructor/grading/rubrics', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching grading rubrics:', error);
      return this.getMockGradingRubrics();
    }
  }

  /**
   * Create or update grading rubric
   * @param {Object} rubricData - Rubric data
   * @returns {Promise<Object>} Rubric result
   */
  async saveGradingRubric(rubricData) {
    try {
      const url = rubricData.id 
        ? `/api/instructor/grading/rubrics/${rubricData.id}`
        : '/api/instructor/grading/rubrics';
      const method = rubricData.id ? 'put' : 'post';
      const response = await apiClient[method](url, rubricData);
      return response.data;
    } catch (error) {
      console.error('Error saving grading rubric:', error);
      throw error;
    }
  }

  /**
   * Get grading analytics
   * @param {string} courseId - Course ID
   * @returns {Promise<Object>} Grading analytics
   */
  async getGradingAnalytics(courseId) {
    try {
      const response = await apiClient.get(`/api/instructor/grading/analytics/${courseId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching grading analytics:', error);
      return this.getMockGradingAnalytics();
    }
  }

  /**
   * Export grades
   * @param {string} courseId - Course ID
   * @param {Object} options - Export options
   * @returns {Promise<Object>} Export result
   */
  async exportGrades(courseId, options = {}) {
    try {
      const response = await apiClient.post(`/api/instructor/grading/export/${courseId}`, options, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting grades:', error);
      throw error;
    }
  }

  /**
   * Import grades
   * @param {string} courseId - Course ID
   * @param {FormData} fileData - Grade file data
   * @returns {Promise<Object>} Import result
   */
  async importGrades(courseId, fileData) {
    try {
      const response = await apiClient.post(`/api/instructor/grading/import/${courseId}`, fileData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error importing grades:', error);
      throw error;
    }
  }

  /**
   * Get grade distribution
   * @param {string} courseId - Course ID
   * @param {string} assignmentId - Assignment ID (optional)
   * @returns {Promise<Object>} Grade distribution data
   */
  async getGradeDistribution(courseId, assignmentId = null) {
    try {
      const url = assignmentId 
        ? `/api/instructor/grading/distribution/${courseId}/${assignmentId}`
        : `/api/instructor/grading/distribution/${courseId}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching grade distribution:', error);
      return this.getMockGradeDistribution();
    }
  }

  /**
   * Send grade notifications
   * @param {Array} studentIds - Array of student IDs
   * @param {string} assignmentId - Assignment ID
   * @returns {Promise<Object>} Notification result
   */
  async sendGradeNotifications(studentIds, assignmentId) {
    try {
      const response = await apiClient.post('/api/instructor/grading/notifications', {
        studentIds,
        assignmentId
      });
      return response.data;
    } catch (error) {
      console.error('Error sending grade notifications:', error);
      throw error;
    }
  }

  /**
   * Get instructor feedback
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Instructor feedback data
   */
  async getInstructorFeedback(instructorId, params = {}) {
    try {
      const response = await apiClient.get(`/api/instructor/feedback/${instructorId}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching instructor feedback:', error);
      // Return mock data if API fails
      return {
        feedback: [
          {
            id: 'fb1',
            courseId: 'course1',
            courseName: 'React Fundamentals',
            studentId: 'student1',
            studentName: 'John Smith',
            assignmentId: 'assignment1',
            assignmentName: 'Component Project',
            feedback: 'Great work on implementing the component lifecycle methods!',
            rating: 4.5,
            createdAt: new Date(Date.now() - 86400000).toISOString()
          },
          {
            id: 'fb2',
            courseId: 'course2',
            courseName: 'JavaScript Mastery',
            studentId: 'student2',
            studentName: 'Emily Johnson',
            assignmentId: 'assignment2',
            assignmentName: 'Advanced Functions',
            feedback: 'Your solution was elegant and well-documented.',
            rating: 5.0,
            createdAt: new Date(Date.now() - 172800000).toISOString()
          },
          {
            id: 'fb3',
            courseId: 'course1',
            courseName: 'React Fundamentals',
            studentId: 'student3',
            studentName: 'Michael Brown',
            assignmentId: 'assignment3',
            assignmentName: 'State Management',
            feedback: 'You need to improve error handling in your state updates.',
            rating: 3.5,
            createdAt: new Date(Date.now() - 259200000).toISOString()
          }
        ],
        pagination: {
          total: 3,
          page: 1,
          limit: 20,
          totalPages: 1
        }
      };
    }
  }

  // Student Grading Functions

  /**
   * Get student grades
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Student grades data
   */
  async getStudentGrades(params = {}) {
    try {
      const response = await apiClient.get('/api/student/grades', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching student grades:', error);
      return this.getMockStudentGrades();
    }
  }

  /**
   * Get detailed grade for a specific assignment
   * @param {string} assignmentId - Assignment ID
   * @returns {Promise<Object>} Detailed grade data
   */
  async getAssignmentGrade(assignmentId) {
    try {
      const response = await apiClient.get(`/api/student/grades/assignment/${assignmentId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching assignment grade:', error);
      return this.getMockAssignmentGrade();
    }
  }

  /**
   * Request grade review
   * @param {string} gradeId - Grade ID
   * @param {string} reason - Review reason
   * @returns {Promise<Object>} Review request result
   */
  async requestGradeReview(gradeId, reason) {
    try {
      const response = await apiClient.post(`/api/student/grades/${gradeId}/review-request`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error requesting grade review:', error);
      throw error;
    }
  }

  /**
   * Get grade history for a student
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Grade history data
   */
  /**
   * Get instructor feedback data
   * @param {string} instructorId - Instructor ID
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Instructor feedback data
   */
  async getInstructorFeedback(instructorId, params = {}) {
    try {
      const response = await apiClient.get(`/instructor/grading/feedback/${instructorId}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching instructor feedback:', error);
      return this.getMockInstructorFeedback();
    }
  }

  async getGradeHistory(params = {}) {
    try {
      const response = await apiClient.get('/api/student/grades/history', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching grade history:', error);
      return this.getMockGradeHistory();
    }
  }

  // Mock Data Methods (fallbacks when API is unavailable)
  getMockInstructorFeedback() {
    return {
      feedbackHistory: [
        {
          id: 'mock-feedback-1',
          studentName: 'John Doe',
          courseName: 'Introduction to React',
          assignmentName: 'Final Project',
          submissionDate: new Date().toISOString(),
          feedbackDate: new Date().toISOString(),
          grade: 85,
          feedbackText: 'Good work overall. Your component structure is excellent, but there are some performance optimizations you could implement.',
          status: 'completed'
        },
        {
          id: 'mock-feedback-2',
          studentName: 'Jane Smith',
          courseName: 'Advanced JavaScript',
          assignmentName: 'Midterm Assignment',
          submissionDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          feedbackDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          grade: 92,
          feedbackText: 'Excellent work! Your code is clean, well-documented, and follows best practices.',
          status: 'completed'
        },
        {
          id: 'mock-feedback-3',
          studentName: 'Michael Johnson',
          courseName: 'Introduction to React',
          assignmentName: 'Component Design Exercise',
          submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          feedbackDate: null,
          grade: null,
          feedbackText: null,
          status: 'pending'
        }
      ],
      stats: {
        totalFeedbackGiven: 2,
        averageResponseTime: 48, // hours
        pendingFeedback: 1,
        averageRating: 4.5, // out of 5
        feedbackQualityScore: 92 // percentage
      }
    };
  }

  getMockGradebook() {
    return {
      success: true,
      data: {
        course: {
          id: 1,
          name: 'Introduction to React',
          totalStudents: 45
        },
        assignments: [
          {
            id: 1,
            title: 'React Component Project',
            type: 'assignment',
            maxPoints: 100,
            dueDate: '2025-06-30',
            submissionCount: 42,
            gradedCount: 38
          },
          {
            id: 2,
            title: 'React Fundamentals Quiz',
            type: 'quiz',
            maxPoints: 50,
            dueDate: '2025-06-25',
            submissionCount: 45,
            gradedCount: 45
          }
        ],
        students: [
          {
            id: 101,
            name: 'John Doe',
            email: 'john.doe@example.com',
            grades: [
              { assignmentId: 1, score: 85, maxScore: 100, status: 'graded' },
              { assignmentId: 2, score: 42, maxScore: 50, status: 'graded' }
            ],
            totalScore: 127,
            totalMaxScore: 150,
            percentage: 84.7
          },
          {
            id: 102,
            name: 'Jane Smith',
            email: 'jane.smith@example.com',
            grades: [
              { assignmentId: 1, score: 95, maxScore: 100, status: 'graded' },
              { assignmentId: 2, score: 48, maxScore: 50, status: 'graded' }
            ],
            totalScore: 143,
            totalMaxScore: 150,
            percentage: 95.3
          }
        ]
      }
    };
  }

  getMockPendingGrading() {
    return {
      success: true,
      data: {
        pendingItems: [
          {
            id: 1,
            type: 'assignment',
            title: 'React Component Project',
            course: 'Introduction to React',
            studentName: 'John Doe',
            submittedAt: '2025-06-20T10:30:00Z',
            daysOverdue: 2,
            priority: 'high'
          },
          {
            id: 2,
            type: 'quiz',
            title: 'JavaScript Fundamentals Quiz',
            course: 'Advanced JavaScript',
            studentName: 'Jane Smith',
            submittedAt: '2025-06-21T14:15:00Z',
            daysOverdue: 1,
            priority: 'medium'
          }
        ],
        total: 2,
        summary: {
          totalPending: 15,
          overdue: 8,
          dueToday: 3,
          dueTomorrow: 4
        }
      }
    };
  }

  getMockFeedbackTemplates() {
    return {
      success: true,
      data: {
        templates: [
          {
            id: 1,
            name: 'Excellent Work',
            category: 'positive',
            content: 'Excellent work! Your solution demonstrates a clear understanding of the concepts and shows great attention to detail.',
            tags: ['excellent', 'positive', 'detailed']
          },
          {
            id: 2,
            name: 'Needs Improvement',
            category: 'constructive',
            content: 'Good effort, but there are some areas that need improvement. Please review the following concepts: {concepts}. Consider revising your approach to {specific_area}.',
            tags: ['improvement', 'constructive', 'specific']
          },
          {
            id: 3,
            name: 'Code Quality',
            category: 'technical',
            content: 'Your logic is correct, but consider improving code readability by adding comments and following naming conventions. Also, look into optimizing the performance of your solution.',
            tags: ['code-quality', 'technical', 'optimization']
          }
        ]
      }
    };
  }

  getMockGradingRubrics() {
    return {
      success: true,
      data: {
        rubrics: [
          {
            id: 1,
            name: 'Programming Assignment Rubric',
            description: 'Standard rubric for programming assignments',
            criteria: [
              {
                name: 'Functionality',
                description: 'Code works as expected and meets all requirements',
                levels: [
                  { name: 'Excellent', points: 25, description: 'All requirements met perfectly' },
                  { name: 'Good', points: 20, description: 'Most requirements met with minor issues' },
                  { name: 'Satisfactory', points: 15, description: 'Basic requirements met' },
                  { name: 'Needs Improvement', points: 10, description: 'Some requirements missing' },
                  { name: 'Unsatisfactory', points: 0, description: 'Major requirements missing' }
                ]
              },
              {
                name: 'Code Quality',
                description: 'Code is clean, readable, and well-structured',
                levels: [
                  { name: 'Excellent', points: 15, description: 'Exceptional code quality' },
                  { name: 'Good', points: 12, description: 'Good code quality with minor issues' },
                  { name: 'Satisfactory', points: 9, description: 'Acceptable code quality' },
                  { name: 'Needs Improvement', points: 6, description: 'Poor code quality' },
                  { name: 'Unsatisfactory', points: 0, description: 'Very poor code quality' }
                ]
              }
            ],
            totalPoints: 40
          }
        ]
      }
    };
  }

  getMockGradingAnalytics() {
    return {
      success: true,
      data: {
        overview: {
          totalAssignments: 8,
          totalSubmissions: 320,
          gradedSubmissions: 285,
          pendingGrading: 35,
          averageGradingTime: 12, // minutes
          averageScore: 78.5
        },
        gradeDistribution: [
          { range: 'A (90-100)', count: 85, percentage: 26.6 },
          { range: 'B (80-89)', count: 120, percentage: 37.5 },
          { range: 'C (70-79)', count: 80, percentage: 25.0 },
          { range: 'D (60-69)', count: 25, percentage: 7.8 },
          { range: 'F (0-59)', count: 10, percentage: 3.1 }
        ],
        assignmentPerformance: [
          {
            assignmentId: 1,
            title: 'React Component Project',
            averageScore: 82.3,
            submissionRate: 95.6,
            gradingTime: 15
          },
          {
            assignmentId: 2,
            title: 'JavaScript Quiz',
            averageScore: 76.8,
            submissionRate: 100,
            gradingTime: 8
          }
        ],
        gradingTrends: [
          { week: 'Week 1', averageScore: 75.2, submissionCount: 45 },
          { week: 'Week 2', averageScore: 78.1, submissionCount: 42 },
          { week: 'Week 3', averageScore: 81.5, submissionCount: 48 },
          { week: 'Week 4', averageScore: 79.3, submissionCount: 44 }
        ]
      }
    };
  }

  getMockGradeDistribution() {
    return {
      success: true,
      data: {
        distribution: [
          { grade: 'A+', range: '97-100', count: 12, percentage: 8.0 },
          { grade: 'A', range: '93-96', count: 18, percentage: 12.0 },
          { grade: 'A-', range: '90-92', count: 15, percentage: 10.0 },
          { grade: 'B+', range: '87-89', count: 22, percentage: 14.7 },
          { grade: 'B', range: '83-86', count: 25, percentage: 16.7 },
          { grade: 'B-', range: '80-82', count: 20, percentage: 13.3 },
          { grade: 'C+', range: '77-79', count: 15, percentage: 10.0 },
          { grade: 'C', range: '73-76', count: 12, percentage: 8.0 },
          { grade: 'C-', range: '70-72', count: 8, percentage: 5.3 },
          { grade: 'D', range: '60-69', count: 3, percentage: 2.0 }
        ],
        statistics: {
          mean: 84.2,
          median: 85.0,
          mode: 87,
          standardDeviation: 8.5,
          totalStudents: 150
        }
      }
    };
  }

  getMockStudentGrades() {
    return {
      success: true,
      data: {
        courses: [
          {
            courseId: 1,
            courseName: 'Introduction to React',
            instructor: 'Dr. Smith',
            currentGrade: 'B+',
            percentage: 87.5,
            assignments: [
              {
                id: 1,
                title: 'React Component Project',
                type: 'assignment',
                score: 85,
                maxScore: 100,
                percentage: 85,
                submittedAt: '2025-06-20T10:30:00Z',
                gradedAt: '2025-06-22T14:15:00Z',
                feedback: 'Great work on component structure. Consider adding more comments for clarity.'
              },
              {
                id: 2,
                title: 'React Fundamentals Quiz',
                type: 'quiz',
                score: 42,
                maxScore: 50,
                percentage: 84,
                submittedAt: '2025-06-18T09:00:00Z',
                gradedAt: '2025-06-18T09:30:00Z',
                feedback: 'Good understanding of React concepts. Review state management.'
              }
            ]
          },
          {
            courseId: 2,
            courseName: 'Advanced JavaScript',
            instructor: 'Prof. Johnson',
            currentGrade: 'A-',
            percentage: 91.2,
            assignments: [
              {
                id: 3,
                title: 'Closure Implementation',
                type: 'assignment',
                score: 95,
                maxScore: 100,
                percentage: 95,
                submittedAt: '2025-06-15T16:45:00Z',
                gradedAt: '2025-06-17T11:20:00Z',
                feedback: 'Excellent implementation! Your understanding of closures is very clear.'
              }
            ]
          }
        ],
        overallGPA: 3.7,
        totalCredits: 6
      }
    };
  }

  getMockAssignmentGrade() {
    return {
      success: true,
      data: {
        assignment: {
          id: 1,
          title: 'React Component Project',
          course: 'Introduction to React',
          dueDate: '2025-06-20T23:59:00Z',
          maxScore: 100
        },
        grade: {
          score: 85,
          percentage: 85,
          letterGrade: 'B',
          submittedAt: '2025-06-20T10:30:00Z',
          gradedAt: '2025-06-22T14:15:00Z',
          feedback: 'Great work on component structure and functionality. Your code is clean and well-organized. Consider adding more comprehensive error handling and prop validation for even better quality.',
          rubricScores: [
            {
              criterion: 'Functionality',
              score: 22,
              maxScore: 25,
              feedback: 'All core features work correctly. Minor issue with edge case handling.'
            },
            {
              criterion: 'Code Quality',
              score: 20,
              maxScore: 25,
              feedback: 'Clean, readable code with good structure. Could benefit from more comments.'
            },
            {
              criterion: 'Design',
              score: 23,
              maxScore: 25,
              feedback: 'Excellent UI design and user experience.'
            },
            {
              criterion: 'Documentation',
              score: 20,
              maxScore: 25,
              feedback: 'Good README file. Could include more detailed setup instructions.'
            }
          ],
          attachments: [
            {
              name: 'graded_project.zip',
              url: '#',
              type: 'application/zip',
              size: '2.1 MB'
            }
          ]
        }
      }
    };
  }

  getMockGradeHistory() {
    return {
      success: true,
      data: {
        history: [
          {
            id: 1,
            assignmentTitle: 'React Component Project',
            course: 'Introduction to React',
            score: 85,
            maxScore: 100,
            percentage: 85,
            letterGrade: 'B',
            gradedAt: '2025-06-22T14:15:00Z',
            semester: 'Spring 2025'
          },
          {
            id: 2,
            assignmentTitle: 'JavaScript Fundamentals Quiz',
            course: 'Advanced JavaScript',
            score: 95,
            maxScore: 100,
            percentage: 95,
            letterGrade: 'A',
            gradedAt: '2025-06-15T09:30:00Z',
            semester: 'Spring 2025'
          },
          {
            id: 3,
            assignmentTitle: 'CSS Layout Project',
            course: 'Web Design Fundamentals',
            score: 78,
            maxScore: 100,
            percentage: 78,
            letterGrade: 'C+',
            gradedAt: '2025-05-28T16:45:00Z',
            semester: 'Spring 2025'
          }
        ],
        statistics: {
          totalAssignments: 3,
          averageScore: 86,
          highestScore: 95,
          lowestScore: 78,
          improvementTrend: 'positive'
        }
      }
    };
  }
}

export default new GradingService();