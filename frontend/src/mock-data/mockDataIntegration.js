/**
 * Mock Data Integration
 * 
 * This file integrates all mock data sources into the centralized mock data system.
 * It ensures that legacy mock data is properly incorporated with the new system.
 */

// Import mock data from the new system
import { generateMockStudents, getMockStudentById } from './users/students';
import { generateMockInstructors, getMockInstructorById } from './users/instructors';
import { generateMockCourses, getMockCourseById } from './courses/courses';
import { generateMockFunnels, getMockFunnelById } from './funnels/funnels';

// Import migrated mock data
import { generateAllAnalyticsData } from './analytics/analytics';
import { initialLandingPages, getLandingPages } from './funnels/landingPages';
import { initialCourses, mergeWithExistingCourses } from './courses/additionalCourses';

// Integrated mock data getters
export const getMockData = (type, params = {}) => {
  switch (type) {
    case 'students':
      return generateMockStudents(params.count || 10);
    case 'student':
      return getMockStudentById(params.id);
    case 'instructors':
      return generateMockInstructors(params.count || 5);
    case 'instructor':
      return getMockInstructorById(params.id);
    case 'courses':
      const generatedCourses = generateMockCourses(params.count || 10);
      return params.includeAdditional 
        ? mergeWithExistingCourses(generatedCourses) 
        : generatedCourses;
    case 'course':
      return getMockCourseById(params.id);
    case 'funnels':
      return generateMockFunnels(params.count || 5);
    case 'funnel':
      return getMockFunnelById(params.id);
    case 'landingPages':
      return getLandingPages(params.useInitialData !== false, params.count || 5);
    case 'analytics':
      return generateAllAnalyticsData(params.days || 30);
    default:
      throw new Error(`Unknown mock data type: ${type}`);
  }
};

// Export a comprehensive mock data object
export const getAllMockData = () => {
  return {
    students: generateMockStudents(20),
    instructors: generateMockInstructors(10),
    courses: mergeWithExistingCourses(generateMockCourses(15)),
    funnels: generateMockFunnels(8),
    landingPages: getLandingPages(true),
    analytics: generateAllAnalyticsData(30)
  };
};

// Export individual mock data generators
export {
  generateMockStudents,
  getMockStudentById,
  generateMockInstructors,
  getMockInstructorById,
  generateMockCourses,
  getMockCourseById,
  generateMockFunnels,
  getMockFunnelById,
  generateAllAnalyticsData,
  getLandingPages,
  initialLandingPages,
  initialCourses,
  mergeWithExistingCourses
};
