/**
 * Default data for the CourseFunnels application
 * 
 * This file provides minimal placeholder data structures to replace the previous mock data.
 * It's designed to be a drop-in replacement for mockData.js with minimal data structures.
 * 
 * DEPRECATED: This module is provided for backward compatibility only.
 * New code should use real API calls instead of relying on this data.
 */

// Re-export all default data from specialized modules
import { defaultLandingPages, defaultCourses, defaultFunnels, defaultAnalytics } from './defaultApiData';
import { defaultUserAccounts } from './defaultUserAccounts';
import { arabicTranslations } from './defaultTranslationData';
import defaultI18nResources from './defaultI18nData';
import defaultAssessmentData from './defaultAssessmentData';
import defaultFormatData from './defaultFormatData';

// Static data exports
export const staticData = {
  // Warning message that appears in console when this module is imported
  __init: (() => {
    console.warn(
      'DEPRECATED: mockData.js is being phased out. ' +
      'Please use real API calls instead of mock data. ' +
      'This module will be removed in a future version.'
    );
    return true;
  })(),
  
  // Landing pages
  landingPages: defaultLandingPages,
  
  // Courses
  courses: defaultCourses,
  
  // Funnels
  funnels: defaultFunnels,
  
  // Analytics
  analytics: defaultAnalytics,
  
  // User accounts
  userAccounts: defaultUserAccounts,
  
  // Translations
  navigationTranslation_arabicTranslations: arabicTranslations,
  
  // i18n resources
  i18n_resources: defaultI18nResources,
  
  // Assessment data
  AssessmentManagement_mockAssessments: defaultAssessmentData.assessments,
  AssessmentManagement_mockQuestionBank: defaultAssessmentData.questionBank,
  
  // Format data
  formatUtils_currencyConfigs: defaultFormatData.currencyConfigs,
  formatUtils_dateConfigs: defaultFormatData.dateConfigs,
  
  // Default empty arrays for various data types
  teachers: [],
  students: [],
  questionBanks: [],
  certificates: [],
  events: [],
  resources: [],
  discussions: [],
  studyGroups: [],
  templates: [],
  subscriptionPlans: [
    { id: 'basic', name: 'Basic Plan', price: 9.99, features: ['Feature 1', 'Feature 2'] },
    { id: 'pro', name: 'Pro Plan', price: 19.99, features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'] }
  ],
  
  // Default empty objects for various settings
  settings: {
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    timezone: 'UTC',
    currency: 'USD'
  },
  
  // Animation data
  index_DURATIONS: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
    VERY_SLOW: 800
  },
  index_EASINGS: {
    LINEAR: 'linear',
    EASE: 'ease',
    EASE_IN: 'ease-in',
    EASE_OUT: 'ease-out',
    EASE_IN_OUT: 'ease-in-out',
    SWIFT: 'cubic-bezier(0.55, 0, 0.1, 1)',
    ACCELERATE: 'cubic-bezier(0.4, 0, 1, 1)'
  },
  index_pageTransitionVariants: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
  },
  index_staggeredListVariants: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } }
  },
  index_modalVariants: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
  },
  index_backdropVariants: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.2 } }
  },
  index_spinnerVariants: {
    animate: { rotate: 360, transition: { duration: 1, repeat: Infinity } }
  },
  index_progressVariants: {
    initial: { width: '0%' },
    animate: { width: '100%', transition: { duration: 0.5 } }
  },
  index_fadeVariants: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.2 } }
  },
  
  // Auth related
  devAuth_newUser: {
    _id: 'user-new',
    name: 'New User',
    email: 'new@example.com',
    password: 'password123',
    role: 'student',
    avatar: '/images/avatars/default-student.png',
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  },
  
  // Routes related
  routes_defaultBreadcrumbs: [
    { title: 'Home', path: '/' }
  ],
  
  // API related
  mockApi_sortedPages: [],
  
  // Empty placeholder for any other data that might be accessed
  __placeholder: {}
};

// For backward compatibility with direct imports
export const mockUserAccounts = defaultUserAccounts;
export const mockLandingPages = defaultLandingPages;
export const mockCourses = defaultCourses;
export const mockFunnels = defaultFunnels;
export const mockAnalytics = defaultAnalytics;

// Static data service with empty implementations
export const dataService = {
  // These methods now return empty results instead of warnings
  resetData: () => true,
  getById: () => null,
  getAll: () => [],
};
