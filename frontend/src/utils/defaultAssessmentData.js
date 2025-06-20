/**
 * Default assessment data for the CourseFunnels application
 * 
 * This file provides standard assessment data structures for fallback and testing.
 * It's designed to be used by components when API calls fail or during development.
 * 
 * DEPRECATED: This module is provided for backward compatibility only.
 * New code should use proper API calls instead.
 */

// Default assessment data
export const defaultAssessments = [
  {
    id: 'a1',
    title: 'Introduction to Digital Marketing',
    type: 'quiz',
    course: 'Digital Marketing Fundamentals',
    status: 'published',
    questions: 10,
    completions: 24,
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    description: 'A basic quiz covering digital marketing fundamentals',
    timeLimit: 15,
    maxAttempts: 3,
    passingScore: 70,
    questionList: [
      {
        text: 'What is SEO?',
        type: 'multiple_choice',
        points: 10
      },
      {
        text: 'Explain the difference between SEO and SEM',
        type: 'essay',
        points: 20
      }
    ]
  },
  {
    id: 'a2',
    title: 'Advanced Web Development Concepts',
    type: 'exam',
    course: 'Full-Stack Web Development',
    status: 'draft',
    questions: 25,
    completions: 0,
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    description: 'Comprehensive exam covering advanced web development topics',
    timeLimit: 90,
    maxAttempts: 1,
    passingScore: 75,
    questionList: [
      {
        text: 'Implement a basic authentication system using JWT',
        type: 'code',
        points: 25
      },
      {
        text: 'What are the benefits of server-side rendering?',
        type: 'multiple_choice',
        points: 10
      }
    ]
  },
  {
    id: 'a3',
    title: 'Course Feedback Survey',
    type: 'assignment',
    course: 'Data Science Basics',
    status: 'archived',
    questions: 5,
    completions: 18,
    updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    description: 'End of course feedback survey',
    timeLimit: null,
    maxAttempts: null,
    passingScore: null,
    questionList: [
      {
        text: 'How would you rate the course content?',
        type: 'multiple_choice',
        points: 0
      },
      {
        text: 'What improvements would you suggest for the course?',
        type: 'essay',
        points: 0
      }
    ]
  }
];

// Default question bank data
export const defaultQuestionBank = [
  {
    id: 'qb1',
    title: 'General Knowledge',
    questionCount: 25,
    categories: ['general', 'knowledge']
  },
  {
    id: 'qb2',
    title: 'Programming Basics',
    questionCount: 40,
    categories: ['programming', 'basics']
  },
  {
    id: 'qb3',
    title: 'Advanced Mathematics',
    questionCount: 30,
    categories: ['mathematics', 'advanced']
  }
];

// Export for use in defaultData.js
export default {
  assessments: defaultAssessments,
  questionBank: defaultQuestionBank
};
