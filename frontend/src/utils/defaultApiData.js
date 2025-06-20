/**
 * Default API data for the CourseFunnels application
 * This file provides minimal placeholder data for API responses without mock data dependencies
 */

// Default landing pages data
export const defaultLandingPages = [
  {
    _id: 'landing-1',
    title: 'Main Course Landing Page',
    slug: 'main-course-landing',
    template: 'sales',
    content: {
      headline: 'Learn New Skills Today',
      subheadline: 'Join our community of learners',
      description: 'Comprehensive courses taught by industry experts.',
      ctaText: 'Enroll Now',
      ctaUrl: '/courses/main-course',
      imageUrl: '/images/default/landing-hero.jpg'
    },
    stats: {
      views: 100,
      conversions: 10,
      conversionRate: 10
    },
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-06-01T00:00:00.000Z'
  },
  {
    _id: 'landing-2',
    title: 'Free Workshop Landing Page',
    slug: 'free-workshop',
    template: 'webinar',
    content: {
      headline: 'Free Workshop: Getting Started',
      subheadline: 'Learn the basics in this free session',
      description: 'Join our free workshop to get started with the fundamentals.',
      ctaText: 'Register Now',
      ctaUrl: '/workshops/free',
      imageUrl: '/images/default/workshop-banner.jpg'
    },
    stats: {
      views: 200,
      conversions: 30,
      conversionRate: 15
    },
    createdAt: '2025-02-01T00:00:00.000Z',
    updatedAt: '2025-06-02T00:00:00.000Z'
  }
];

// Default courses data
export const defaultCourses = [
  {
    _id: 'course-1',
    title: 'Introduction to Web Development',
    slug: 'intro-web-dev',
    description: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript.',
    price: 99.99,
    enrollmentCount: 120,
    rating: 4.7,
    imageUrl: '/images/default/web-dev-course.jpg',
    instructor: {
      _id: 'user-2',
      name: 'Teacher User',
      avatar: '/images/avatars/default-teacher.png'
    },
    modules: [
      { title: 'HTML Basics', lessons: 5 },
      { title: 'CSS Fundamentals', lessons: 4 },
      { title: 'JavaScript Introduction', lessons: 6 }
    ],
    createdAt: '2025-01-15T00:00:00.000Z',
    updatedAt: '2025-06-01T00:00:00.000Z'
  },
  {
    _id: 'course-2',
    title: 'Digital Marketing Essentials',
    slug: 'digital-marketing',
    description: 'Master the core concepts of digital marketing and grow your online presence.',
    price: 149.99,
    enrollmentCount: 85,
    rating: 4.5,
    imageUrl: '/images/default/marketing-course.jpg',
    instructor: {
      _id: 'user-2',
      name: 'Teacher User',
      avatar: '/images/avatars/default-teacher.png'
    },
    modules: [
      { title: 'Social Media Marketing', lessons: 4 },
      { title: 'SEO Fundamentals', lessons: 3 },
      { title: 'Email Marketing', lessons: 5 }
    ],
    createdAt: '2025-02-15T00:00:00.000Z',
    updatedAt: '2025-06-02T00:00:00.000Z'
  }
];

// Default funnels data
export const defaultFunnels = [
  {
    _id: 'funnel-1',
    name: 'Main Sales Funnel',
    steps: [
      { type: 'landing', title: 'Landing Page', pageId: 'landing-1' },
      { type: 'offer', title: 'Course Offer', productId: 'course-1' },
      { type: 'checkout', title: 'Checkout Page' },
      { type: 'thankyou', title: 'Thank You Page' }
    ],
    stats: {
      visitors: 500,
      conversions: 50,
      conversionRate: 10,
      revenue: 4999.50
    },
    createdAt: '2025-03-01T00:00:00.000Z',
    updatedAt: '2025-06-01T00:00:00.000Z'
  },
  {
    _id: 'funnel-2',
    name: 'Workshop Registration Funnel',
    steps: [
      { type: 'landing', title: 'Workshop Landing Page', pageId: 'landing-2' },
      { type: 'registration', title: 'Registration Form' },
      { type: 'confirmation', title: 'Registration Confirmation' }
    ],
    stats: {
      visitors: 300,
      conversions: 90,
      conversionRate: 30,
      revenue: 0
    },
    createdAt: '2025-04-01T00:00:00.000Z',
    updatedAt: '2025-06-02T00:00:00.000Z'
  }
];

// Default analytics data
export const defaultAnalytics = {
  revenue: {
    daily: [
      { date: '2025-06-01', amount: 599.94 },
      { date: '2025-06-02', amount: 749.93 },
      { date: '2025-06-03', amount: 499.95 },
      { date: '2025-06-04', amount: 899.91 },
      { date: '2025-06-05', amount: 1049.90 },
      { date: '2025-06-06', amount: 799.92 },
      { date: '2025-06-07', amount: 649.94 }
    ],
    monthly: [
      { month: '2025-01', amount: 12500 },
      { month: '2025-02', amount: 15000 },
      { month: '2025-03', amount: 18750 },
      { month: '2025-04', amount: 22500 },
      { month: '2025-05', amount: 25000 },
      { month: '2025-06', amount: 5250 }
    ]
  },
  enrollments: {
    daily: [
      { date: '2025-06-01', count: 6 },
      { date: '2025-06-02', count: 8 },
      { date: '2025-06-03', count: 5 },
      { date: '2025-06-04', count: 9 },
      { date: '2025-06-05', count: 11 },
      { date: '2025-06-06', count: 8 },
      { date: '2025-06-07', count: 7 }
    ],
    monthly: [
      { month: '2025-01', count: 125 },
      { month: '2025-02', count: 150 },
      { month: '2025-03', count: 188 },
      { month: '2025-04', count: 225 },
      { month: '2025-05', count: 250 },
      { month: '2025-06', count: 54 }
    ]
  },
  visitors: {
    daily: [
      { date: '2025-06-01', count: 120 },
      { date: '2025-06-02', count: 145 },
      { date: '2025-06-03', count: 110 },
      { date: '2025-06-04', count: 180 },
      { date: '2025-06-05', count: 210 },
      { date: '2025-06-06', count: 160 },
      { date: '2025-06-07', count: 130 }
    ],
    monthly: [
      { month: '2025-01', count: 2500 },
      { month: '2025-02', count: 3000 },
      { month: '2025-03', count: 3750 },
      { month: '2025-04', count: 4500 },
      { month: '2025-05', count: 5000 },
      { month: '2025-06', count: 1045 }
    ]
  }
};

// Default data service with reset capability
export const defaultDataService = {
  // Store original data
  _originalData: {
    landingPages: [...defaultLandingPages],
    courses: [...defaultCourses],
    funnels: [...defaultFunnels],
    analytics: JSON.parse(JSON.stringify(defaultAnalytics))
  },
  
  // Reset data to initial state
  resetData() {
    Object.assign(defaultLandingPages, [...this._originalData.landingPages]);
    Object.assign(defaultCourses, [...this._originalData.courses]);
    Object.assign(defaultFunnels, [...this._originalData.funnels]);
    Object.assign(defaultAnalytics, JSON.parse(JSON.stringify(this._originalData.analytics)));
    console.log('Default data reset to initial state');
  }
};
