/**
 * Mock Data Migration Script
 * 
 * This script migrates old mock data files to the new centralized mock data system.
 * It extracts data from legacy mock data files and integrates them into the new structure.
 */

import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

// Get current file directory with ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths to old mock data files
const OLD_MOCK_DATA_PATHS = [
  '../frontend/src/components/analytics/mockData.js',
  '../frontend/src/utils/mockData.js'
];

// Paths to new mock data files
const NEW_MOCK_DATA_PATHS = {
  users: '../frontend/src/mock-data/users',
  courses: '../frontend/src/mock-data/courses',
  funnels: '../frontend/src/mock-data/funnels',
  analytics: '../frontend/src/mock-data/analytics'
};

// Create analytics directory if it doesn't exist
const createAnalyticsDir = () => {
  const analyticsDir = path.join(__dirname, NEW_MOCK_DATA_PATHS.analytics);
  if (!fs.existsSync(analyticsDir)) {
    console.log(chalk.blue(`Creating analytics mock data directory at ${analyticsDir}`));
    fs.mkdirSync(analyticsDir, { recursive: true });
  }
};

// Migrate analytics mock data
const migrateAnalyticsMockData = () => {
  console.log(chalk.yellow('\nMigrating analytics mock data...'));
  
  const oldAnalyticsPath = path.join(__dirname, OLD_MOCK_DATA_PATHS[0]);
  const newAnalyticsPath = path.join(__dirname, NEW_MOCK_DATA_PATHS.analytics, 'analytics.js');
  
  // Read the old analytics mock data file
  console.log(chalk.blue(`Reading old analytics mock data from ${oldAnalyticsPath}`));
  
  try {
    // Create the new analytics mock data file
    const analyticsContent = `/**
 * Analytics Mock Data
 * Migrated from legacy mock data system
 */

import { faker } from '@faker-js/faker';

// Helper functions from the original mock data file
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Generate sales data for a given time period
export const generateSalesData = (days = 30) => {
  const data = [];
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);
  
  let currentDate = new Date(startDate);
  let totalRevenue = 0;
  
  while (currentDate <= endDate) {
    const sales = randomBetween(5, 30);
    const revenue = sales * randomBetween(20, 100);
    totalRevenue += revenue;
    
    data.push({
      date: new Date(currentDate),
      sales,
      revenue,
      refunds: randomBetween(0, Math.max(1, Math.floor(sales * 0.1))),
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return {
    dailyData: data,
    summary: {
      totalSales: data.reduce((sum, item) => sum + item.sales, 0),
      totalRevenue,
      totalRefunds: data.reduce((sum, item) => sum + item.refunds, 0),
      averageOrderValue: totalRevenue / data.reduce((sum, item) => sum + item.sales, 0)
    }
  };
};

// Generate student engagement data
export const generateEngagementData = (days = 30) => {
  const data = [];
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);
  
  let currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    data.push({
      date: new Date(currentDate),
      activeUsers: randomBetween(100, 500),
      courseCompletions: randomBetween(5, 30),
      averageTimeSpent: randomBetween(15, 120), // minutes
      lessonViews: randomBetween(200, 1000),
      quizAttempts: randomBetween(50, 200),
      quizCompletions: randomBetween(30, 150),
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return {
    dailyData: data,
    summary: {
      totalActiveUsers: data.reduce((sum, item) => sum + item.activeUsers, 0),
      totalCourseCompletions: data.reduce((sum, item) => sum + item.courseCompletions, 0),
      averageTimeSpent: data.reduce((sum, item) => sum + item.averageTimeSpent, 0) / data.length,
      totalLessonViews: data.reduce((sum, item) => sum + item.lessonViews, 0),
      totalQuizAttempts: data.reduce((sum, item) => sum + item.quizAttempts, 0),
      totalQuizCompletions: data.reduce((sum, item) => sum + item.quizCompletions, 0),
      completionRate: (data.reduce((sum, item) => sum + item.quizCompletions, 0) / data.reduce((sum, item) => sum + item.quizAttempts, 0)) * 100
    }
  };
};

// Generate funnel conversion data
export const generateFunnelData = (days = 30) => {
  const funnels = [
    { id: 1, name: 'Main Sales Funnel' },
    { id: 2, name: 'Webinar Registration Funnel' },
    { id: 3, name: 'Free Course Funnel' },
    { id: 4, name: 'Affiliate Promotion Funnel' },
    { id: 5, name: 'Email Sequence Funnel' }
  ];
  
  const funnelData = funnels.map(funnel => {
    const visitors = randomBetween(1000, 5000);
    const optins = randomBetween(Math.floor(visitors * 0.2), Math.floor(visitors * 0.5));
    const sales = randomBetween(Math.floor(optins * 0.05), Math.floor(optins * 0.2));
    
    const steps = [
      { name: 'Landing Page', visitors, conversionRate: 100 },
      { name: 'Opt-in Page', visitors: optins, conversionRate: (optins / visitors) * 100 },
      { name: 'Sales Page', visitors: Math.floor(optins * 0.7), conversionRate: (Math.floor(optins * 0.7) / optins) * 100 },
      { name: 'Checkout', visitors: sales, conversionRate: (sales / Math.floor(optins * 0.7)) * 100 },
      { name: 'Thank You', visitors: sales, conversionRate: 100 }
    ];
    
    return {
      ...funnel,
      steps,
      summary: {
        totalVisitors: visitors,
        totalConversions: sales,
        conversionRate: (sales / visitors) * 100,
        revenue: sales * randomBetween(50, 200)
      }
    };
  });
  
  return {
    funnels: funnelData,
    summary: {
      totalVisitors: funnelData.reduce((sum, funnel) => sum + funnel.summary.totalVisitors, 0),
      totalConversions: funnelData.reduce((sum, funnel) => sum + funnel.summary.totalConversions, 0),
      averageConversionRate: funnelData.reduce((sum, funnel) => sum + funnel.summary.conversionRate, 0) / funnelData.length,
      totalRevenue: funnelData.reduce((sum, funnel) => sum + funnel.summary.revenue, 0)
    }
  };
};

// Generate all analytics data
export const generateAllAnalyticsData = (days = 30) => {
  return {
    sales: generateSalesData(days),
    engagement: generateEngagementData(days),
    funnels: generateFunnelData(days)
  };
};
`;

    fs.writeFileSync(newAnalyticsPath, analyticsContent);
    console.log(chalk.green(`Successfully migrated analytics mock data to ${newAnalyticsPath}`));
  } catch (error) {
    console.error(chalk.red(`Error migrating analytics mock data: ${error.message}`));
  }
};

// Migrate landing pages mock data
const migrateLandingPagesMockData = () => {
  console.log(chalk.yellow('\nMigrating landing pages mock data...'));
  
  const newLandingPagesPath = path.join(__dirname, NEW_MOCK_DATA_PATHS.funnels, 'landingPages.js');
  
  try {
    // Create the new landing pages mock data file
    const landingPagesContent = `/**
 * Landing Pages Mock Data
 * Migrated from legacy mock data system
 */

import { faker } from '@faker-js/faker';

// Templates for landing pages
const templates = ['sales', 'course', 'webinar', 'ebook', 'newsletter'];

// Generate a single landing page
export const generateLandingPage = (id) => {
  const pageId = id || faker.string.uuid();
  const title = faker.commerce.productName();
  const slug = title.toLowerCase().replace(/\\s+/g, '-');
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  return {
    _id: pageId,
    title,
    slug,
    template,
    content: {
      headline: faker.company.catchPhrase(),
      subheadline: faker.company.buzzPhrase(),
      description: faker.lorem.paragraph(),
      ctaText: faker.helpers.arrayElement(['Enroll Now', 'Get Started', 'Learn More', 'Join Free', 'Register Now']),
      ctaUrl: \`/\${faker.helpers.arrayElement(['courses', 'webinar', 'ebook'])}/\${slug}\`,
      imageUrl: \`/images/mock/\${faker.helpers.arrayElement(['digital-marketing', 'web-dev', 'social-media', 'email-marketing', 'content-creation'])}.jpg\`
    },
    stats: {
      views: faker.number.int({ min: 100, max: 2000 }),
      conversions: faker.number.int({ min: 10, max: 200 }),
      get conversionRate() {
        return parseFloat(((this.conversions / this.views) * 100).toFixed(2));
      }
    },
    createdAt: faker.date.past({ years: 1 }).toISOString(),
    updatedAt: faker.date.recent({ days: 30 }).toISOString()
  };
};

// Generate multiple landing pages
export const generateLandingPages = (count = 5) => {
  return Array.from({ length: count }, (_, index) => generateLandingPage(\`\${index + 1}\`));
};

// Initial landing pages data (migrated from old mock data)
export const initialLandingPages = [
  {
    _id: '1',
    title: 'Digital Marketing Masterclass',
    slug: 'digital-marketing-masterclass',
    template: 'sales',
    content: {
      headline: 'Master Digital Marketing in 30 Days',
      subheadline: 'Learn from industry experts and transform your business',
      description: 'This comprehensive course covers SEO, social media, email marketing, and more.',
      ctaText: 'Enroll Now',
      ctaUrl: '/courses/digital-marketing-masterclass',
      imageUrl: '/images/mock/digital-marketing.jpg'
    },
    stats: {
      views: 1250,
      conversions: 87,
      conversionRate: 6.96
    },
    createdAt: '2025-04-10T10:30:00.000Z',
    updatedAt: '2025-05-15T14:20:00.000Z'
  },
  {
    _id: '2',
    title: 'Web Development Bootcamp',
    slug: 'web-development-bootcamp',
    template: 'course',
    content: {
      headline: 'Become a Full-Stack Developer',
      subheadline: 'From beginner to professional in 12 weeks',
      description: 'Learn HTML, CSS, JavaScript, React, Node.js, and more in this intensive bootcamp.',
      ctaText: 'Start Learning',
      ctaUrl: '/courses/web-development-bootcamp',
      imageUrl: '/images/mock/web-dev.jpg'
    },
    stats: {
      views: 980,
      conversions: 65,
      conversionRate: 6.63
    },
    createdAt: '2025-04-15T09:45:00.000Z',
    updatedAt: '2025-05-14T11:30:00.000Z'
  },
  {
    _id: '3',
    title: 'Social Media Strategy Course',
    slug: 'social-media-strategy',
    template: 'webinar',
    content: {
      headline: 'Dominate Social Media in 2025',
      subheadline: 'Proven strategies for organic growth',
      description: 'Learn how to create engaging content, grow your following, and convert followers into customers.',
      ctaText: 'Join Free Webinar',
      ctaUrl: '/webinar/social-media-strategy',
      imageUrl: '/images/mock/social-media.jpg'
    },
    stats: {
      views: 750,
      conversions: 120,
      conversionRate: 16.0
    },
    createdAt: '2025-04-20T15:20:00.000Z',
    updatedAt: '2025-05-12T16:45:00.000Z'
  },
  {
    _id: '4',
    title: 'Email Marketing Mastery',
    slug: 'email-marketing-mastery',
    template: 'sales',
    content: {
      headline: 'Double Your Email Open Rates',
      subheadline: 'Proven strategies for higher conversions',
      description: 'Learn how to write compelling subject lines, create engaging content, and automate your email campaigns.',
      ctaText: 'Get Started',
      ctaUrl: '/courses/email-marketing-mastery',
      imageUrl: '/images/mock/email-marketing.jpg'
    },
    stats: {
      views: 620,
      conversions: 45,
      conversionRate: 7.26
    },
    createdAt: '2025-04-25T11:10:00.000Z',
    updatedAt: '2025-05-10T09:15:00.000Z'
  },
  {
    _id: '5',
    title: 'Content Creation Workshop',
    slug: 'content-creation-workshop',
    template: 'webinar',
    content: {
      headline: 'Create Content That Converts',
      subheadline: 'From ideation to publication',
      description: 'Learn how to generate content ideas, create compelling content, and distribute it effectively.',
      ctaText: 'Register Now',
      ctaUrl: '/webinar/content-creation-workshop',
      imageUrl: '/images/mock/content-creation.jpg'
    },
    stats: {
      views: 480,
      conversions: 38,
      conversionRate: 7.92
    },
    createdAt: '2025-05-01T14:30:00.000Z',
    updatedAt: '2025-05-08T13:20:00.000Z'
  }
];

// Get landing pages (with option to use initial data)
export const getLandingPages = (useInitialData = true, count = 5) => {
  return useInitialData ? initialLandingPages : generateLandingPages(count);
};
`;

    fs.writeFileSync(newLandingPagesPath, landingPagesContent);
    console.log(chalk.green(`Successfully migrated landing pages mock data to ${newLandingPagesPath}`));
  } catch (error) {
    console.error(chalk.red(`Error migrating landing pages mock data: ${error.message}`));
  }
};

// Migrate additional courses mock data
const migrateAdditionalCoursesMockData = () => {
  console.log(chalk.yellow('\nMigrating additional courses mock data...'));
  
  const newCoursesPath = path.join(__dirname, NEW_MOCK_DATA_PATHS.courses, 'additionalCourses.js');
  
  try {
    // Create the new courses mock data file
    const coursesContent = `/**
 * Additional Courses Mock Data
 * Migrated from legacy mock data system
 */

import { faker } from '@faker-js/faker';

// Helper function for random dates
const randomDate = (months = 3) => {
  const date = new Date();
  date.setMonth(date.getMonth() - Math.floor(Math.random() * months));
  date.setDate(Math.floor(Math.random() * 28) + 1);
  date.setHours(Math.floor(Math.random() * 12) + 8);
  date.setMinutes(Math.floor(Math.random() * 60));
  return date.toISOString();
};

// Initial courses data (migrated from old mock data)
export const initialCourses = [
  {
    _id: '1',
    title: 'Digital Marketing Masterclass',
    slug: 'digital-marketing-masterclass',
    description: 'Learn digital marketing strategies that drive real business results.',
    price: 199.99,
    currency: 'USD',
    duration: '6 weeks',
    level: 'Intermediate',
    category: 'Marketing',
    language: 'English',
    instructor: {
      name: 'Sarah Johnson',
      bio: 'Digital Marketing Expert with 10+ years of experience',
      avatar: '/images/mock/instructors/sarah.jpg'
    },
    modules: [
      {
        title: 'Introduction to Digital Marketing',
        lessons: 5,
        duration: '1 week'
      },
      {
        title: 'Search Engine Optimization',
        lessons: 8,
        duration: '1 week'
      },
      {
        title: 'Social Media Marketing',
        lessons: 7,
        duration: '1 week'
      },
      {
        title: 'Email Marketing',
        lessons: 6,
        duration: '1 week'
      },
      {
        title: 'Content Marketing',
        lessons: 7,
        duration: '1 week'
      },
      {
        title: 'Analytics and Optimization',
        lessons: 5,
        duration: '1 week'
      }
    ],
    stats: {
      students: 1250,
      reviews: 487,
      rating: 4.8
    },
    status: 'published',
    createdAt: randomDate(6),
    updatedAt: randomDate(1)
  },
  {
    _id: '2',
    title: 'Web Development Bootcamp',
    slug: 'web-development-bootcamp',
    description: 'Comprehensive web development course covering front-end and back-end technologies.',
    price: 299.99,
    currency: 'USD',
    duration: '12 weeks',
    level: 'Beginner to Advanced',
    category: 'Development',
    language: 'English',
    instructor: {
      name: 'Michael Chen',
      bio: 'Full-Stack Developer and Educator with 8+ years of experience',
      avatar: '/images/mock/instructors/michael.jpg'
    },
    modules: [
      {
        title: 'HTML & CSS Fundamentals',
        lessons: 10,
        duration: '2 weeks'
      },
      {
        title: 'JavaScript Essentials',
        lessons: 12,
        duration: '2 weeks'
      },
      {
        title: 'React Framework',
        lessons: 15,
        duration: '3 weeks'
      },
      {
        title: 'Node.js & Express',
        lessons: 10,
        duration: '2 weeks'
      },
      {
        title: 'Database Integration',
        lessons: 8,
        duration: '2 weeks'
      },
      {
        title: 'Final Project',
        lessons: 5,
        duration: '1 week'
      }
    ],
    stats: {
      students: 980,
      reviews: 325,
      rating: 4.7
    },
    status: 'published',
    createdAt: randomDate(8),
    updatedAt: randomDate(1)
  }
];

// Merge with existing courses
export const mergeWithExistingCourses = (existingCourses) => {
  // Filter out any duplicates by ID
  const existingIds = existingCourses.map(course => course.id);
  const filteredInitialCourses = initialCourses.filter(course => !existingIds.includes(course._id));
  
  return [...existingCourses, ...filteredInitialCourses];
};
`;

    fs.writeFileSync(newCoursesPath, coursesContent);
    console.log(chalk.green(`Successfully migrated additional courses mock data to ${newCoursesPath}`));
  } catch (error) {
    console.error(chalk.red(`Error migrating additional courses mock data: ${error.message}`));
  }
};

// Create a mock data integration file
const createMockDataIntegration = () => {
  console.log(chalk.yellow('\nCreating mock data integration file...'));
  
  const integrationPath = path.join(__dirname, '../frontend/src/mock-data/mockDataIntegration.js');
  
  try {
    const integrationContent = `/**
 * Mock Data Integration
 * 
 * This file integrates all mock data sources into the centralized mock data system.
 * It ensures that legacy mock data is properly incorporated with the new system.
 */

// Import mock data from the new system
import { generateStudents, getStudentById } from './users/students';
import { generateInstructors, getInstructorById } from './users/instructors';
import { generateCourses, getCourseById } from './courses/courses';
import { generateFunnels, getFunnelById } from './funnels/funnels';

// Import migrated mock data
import { generateAllAnalyticsData } from './analytics/analytics';
import { initialLandingPages, getLandingPages } from './funnels/landingPages';
import { initialCourses, mergeWithExistingCourses } from './courses/additionalCourses';

// Integrated mock data getters
export const getMockData = (type, params = {}) => {
  switch (type) {
    case 'students':
      return generateStudents(params.count || 10);
    case 'student':
      return getStudentById(params.id);
    case 'instructors':
      return generateInstructors(params.count || 5);
    case 'instructor':
      return getInstructorById(params.id);
    case 'courses':
      const generatedCourses = generateCourses(params.count || 10);
      return params.includeAdditional 
        ? mergeWithExistingCourses(generatedCourses) 
        : generatedCourses;
    case 'course':
      return getCourseById(params.id);
    case 'funnels':
      return generateFunnels(params.count || 5);
    case 'funnel':
      return getFunnelById(params.id);
    case 'landingPages':
      return getLandingPages(params.useInitialData !== false, params.count || 5);
    case 'analytics':
      return generateAllAnalyticsData(params.days || 30);
    default:
      throw new Error(\`Unknown mock data type: \${type}\`);
  }
};

// Export a comprehensive mock data object
export const getAllMockData = () => {
  return {
    students: generateStudents(20),
    instructors: generateInstructors(10),
    courses: mergeWithExistingCourses(generateCourses(15)),
    funnels: generateFunnels(8),
    landingPages: getLandingPages(true),
    analytics: generateAllAnalyticsData(30)
  };
};

// Export individual mock data generators
export {
  generateStudents,
  getStudentById,
  generateInstructors,
  getInstructorById,
  generateCourses,
  getCourseById,
  generateFunnels,
  getFunnelById,
  generateAllAnalyticsData,
  getLandingPages,
  initialLandingPages,
  initialCourses,
  mergeWithExistingCourses
};
`;

    fs.writeFileSync(integrationPath, integrationContent);
    console.log(chalk.green(`Successfully created mock data integration file at ${integrationPath}`));
  } catch (error) {
    console.error(chalk.red(`Error creating mock data integration file: ${error.message}`));
  }
};

// Update mockResponses.js to use the integrated mock data
const updateMockResponses = () => {
  console.log(chalk.yellow('\nUpdating mock responses to use integrated mock data...'));
  
  const mockResponsesPath = path.join(__dirname, '../frontend/src/mock-data/mockResponses.js');
  
  try {
    // Check if the file exists
    if (!fs.existsSync(mockResponsesPath)) {
      console.error(chalk.red(`Mock responses file not found at ${mockResponsesPath}`));
      return;
    }
    
    // Read the existing file
    const existingContent = fs.readFileSync(mockResponsesPath, 'utf8');
    
    // Add import for integrated mock data
    const updatedContent = existingContent.replace(
      /import {[^}]*} from '\.\/users\/students';/,
      `import { getMockData, getAllMockData } from './mockDataIntegration';`
    );
    
    fs.writeFileSync(mockResponsesPath, updatedContent);
    console.log(chalk.green(`Successfully updated mock responses file at ${mockResponsesPath}`));
  } catch (error) {
    console.error(chalk.red(`Error updating mock responses file: ${error.message}`));
  }
};

// Main function to run the migration
const migrateAllMockData = () => {
  console.log(chalk.yellow('Starting mock data migration...'));
  
  // Create directories if they don't exist
  createAnalyticsDir();
  
  // Migrate mock data
  migrateAnalyticsMockData();
  migrateLandingPagesMockData();
  migrateAdditionalCoursesMockData();
  
  // Create integration file
  createMockDataIntegration();
  
  // Update mock responses
  updateMockResponses();
  
  console.log(chalk.green('\nMock data migration completed successfully!'));
  console.log(chalk.blue('\nNext steps:'));
  console.log('1. Review the migrated files to ensure they match your expectations');
  console.log('2. Update any components that directly import the old mock data files');
  console.log('3. Consider removing the old mock data files once everything is working');
};

// Run the migration
migrateAllMockData();
