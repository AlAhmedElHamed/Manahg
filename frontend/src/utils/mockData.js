// Mock data for development and testing purposes

/**
 * Generate a random number between min and max (inclusive)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} - Random number
 */
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Generate a random date within the last n months
 * @param {number} months - Number of months back
 * @returns {string} - ISO date string
 */
const randomDate = (months = 3) => {
  const date = new Date();
  date.setMonth(date.getMonth() - randomBetween(0, months));
  date.setDate(randomBetween(1, 28));
  date.setHours(randomBetween(8, 20));
  date.setMinutes(randomBetween(0, 59));
  return date.toISOString();
};

// Storage for editable mock data (allows for CRUD operations)
let mockDataStore = {
  landingPages: [],
  courses: [],
  funnels: [],
  analytics: {}
};

// Mock landing pages data
const initialLandingPages = [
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

// Mock courses data
const initialCourses = [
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
    description: 'Comprehensive web development course covering frontend and backend technologies.',
    price: 299.99,
    currency: 'USD',
    duration: '12 weeks',
    level: 'Beginner to Advanced',
    category: 'Development',
    language: 'English',
    instructor: {
      name: 'Michael Chen',
      bio: 'Full-Stack Developer and Coding Instructor',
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
        title: 'Frontend Frameworks (React)',
        lessons: 15,
        duration: '3 weeks'
      },
      {
        title: 'Backend Development (Node.js)',
        lessons: 12,
        duration: '2 weeks'
      },
      {
        title: 'Database Design & Implementation',
        lessons: 8,
        duration: '2 weeks'
      },
      {
        title: 'Final Project & Deployment',
        lessons: 5,
        duration: '1 week'
      }
    ],
    stats: {
      students: 980,
      reviews: 342,
      rating: 4.7
    },
    status: 'published',
    createdAt: randomDate(8),
    updatedAt: randomDate(2)
  },
  {
    _id: '3',
    title: 'Social Media Strategy Course',
    slug: 'social-media-strategy',
    description: 'Master social media marketing for business growth and engagement.',
    price: 149.99,
    currency: 'USD',
    duration: '4 weeks',
    level: 'Beginner',
    category: 'Marketing',
    language: 'English',
    instructor: {
      name: 'Emma Rodriguez',
      bio: 'Social Media Strategist for Fortune 500 companies',
      avatar: '/images/mock/instructors/emma.jpg'
    },
    modules: [
      {
        title: 'Social Media Fundamentals',
        lessons: 6,
        duration: '1 week'
      },
      {
        title: 'Content Creation & Curation',
        lessons: 8,
        duration: '1 week'
      },
      {
        title: 'Platform-Specific Strategies',
        lessons: 10,
        duration: '1 week'
      },
      {
        title: 'Analytics & Growth Tactics',
        lessons: 7,
        duration: '1 week'
      }
    ],
    stats: {
      students: 750,
      reviews: 215,
      rating: 4.9
    },
    status: 'published',
    createdAt: randomDate(5),
    updatedAt: randomDate(1)
  }
];

// Mock funnels data
const initialFunnels = [
  {
    _id: '1',
    name: 'Digital Marketing Masterclass Funnel',
    slug: 'digital-marketing-masterclass-funnel',
    description: 'Sales funnel for the Digital Marketing Masterclass course',
    type: 'sales',
    status: 'active',
    steps: [
      {
        _id: 's1',
        name: 'Landing Page',
        type: 'landing',
        content: {
          headline: 'Master Digital Marketing in 30 Days',
          subheadline: 'Learn from industry experts and transform your business',
          ctaText: 'Learn More'
        },
        stats: {
          views: 5240,
          conversions: 1572,
          conversionRate: 30.0
        }
      },
      {
        _id: 's2',
        name: 'Sales Page',
        type: 'sales',
        content: {
          headline: 'Digital Marketing Masterclass',
          price: 199.99,
          features: [
            'Comprehensive 6-week program',
            'Real-world case studies',
            'Personalized feedback',
            'Certificate of completion'
          ],
          ctaText: 'Enroll Now'
        },
        stats: {
          views: 1572,
          conversions: 315,
          conversionRate: 20.0
        }
      },
      {
        _id: 's3',
        name: 'Checkout',
        type: 'checkout',
        content: {
          headline: 'Complete Your Purchase',
          price: 199.99,
          ctaText: 'Pay Now'
        },
        stats: {
          views: 315,
          conversions: 189,
          conversionRate: 60.0
        }
      },
      {
        _id: 's4',
        name: 'Upsell',
        type: 'upsell',
        content: {
          headline: 'Upgrade to Premium',
          subheadline: 'Get 1-on-1 coaching sessions',
          price: 99.99,
          ctaText: 'Add to Order'
        },
        stats: {
          views: 189,
          conversions: 75,
          conversionRate: 39.7
        }
      },
      {
        _id: 's5',
        name: 'Thank You',
        type: 'thankyou',
        content: {
          headline: 'Thank You for Your Purchase!',
          subheadline: 'Your journey begins now',
          nextSteps: 'Check your email for login instructions'
        },
        stats: {
          views: 189,
          conversions: 189,
          conversionRate: 100.0
        }
      }
    ],
    stats: {
      totalViews: 5240,
      totalConversions: 189,
      overallConversionRate: 3.61,
      revenue: 37621.11
    },
    createdAt: randomDate(6),
    updatedAt: randomDate(1)
  },
  {
    _id: '2',
    name: 'Web Development Bootcamp Funnel',
    slug: 'web-development-bootcamp-funnel',
    description: 'Sales funnel for the Web Development Bootcamp course',
    type: 'webinar',
    status: 'active',
    steps: [
      {
        _id: 's1',
        name: 'Webinar Registration',
        type: 'landing',
        content: {
          headline: 'Free Webinar: Become a Web Developer in 2025',
          subheadline: 'Learn the roadmap to becoming a professional developer',
          ctaText: 'Register Now'
        },
        stats: {
          views: 4120,
          conversions: 1648,
          conversionRate: 40.0
        }
      },
      {
        _id: 's2',
        name: 'Webinar Confirmation',
        type: 'confirmation',
        content: {
          headline: 'You\'re Registered!',
          subheadline: 'Mark your calendar for our upcoming webinar',
          details: 'Wednesday, June 15th at 2:00 PM EST'
        },
        stats: {
          views: 1648,
          conversions: 1648,
          conversionRate: 100.0
        }
      },
      {
        _id: 's3',
        name: 'Webinar Replay',
        type: 'content',
        content: {
          headline: 'Webinar Replay: Become a Web Developer in 2025',
          videoUrl: 'https://example.com/webinar-replay',
          ctaText: 'Get the Full Course'
        },
        stats: {
          views: 1236,
          conversions: 371,
          conversionRate: 30.0
        }
      },
      {
        _id: 's4',
        name: 'Course Offer',
        type: 'sales',
        content: {
          headline: 'Web Development Bootcamp',
          price: 299.99,
          features: [
            'Comprehensive 12-week program',
            'Project-based learning',
            'Career support',
            'Certificate of completion'
          ],
          ctaText: 'Enroll Now'
        },
        stats: {
          views: 371,
          conversions: 111,
          conversionRate: 29.9
        }
      },
      {
        _id: 's5',
        name: 'Checkout',
        type: 'checkout',
        content: {
          headline: 'Complete Your Purchase',
          price: 299.99,
          ctaText: 'Pay Now'
        },
        stats: {
          views: 111,
          conversions: 89,
          conversionRate: 80.2
        }
      }
    ],
    stats: {
      totalViews: 4120,
      totalConversions: 89,
      overallConversionRate: 2.16,
      revenue: 26699.11
    },
    createdAt: randomDate(4),
    updatedAt: randomDate(1)
  }
];

// Mock analytics data
const initialAnalytics = {
  dashboard: {
    summary: {
      totalStudents: 2980,
      totalRevenue: 64320.22,
      totalCourses: 3,
      totalFunnels: 2,
      conversionRate: 3.2
    },
    revenueByMonth: [
      { month: 'Jan', revenue: 5240.50 },
      { month: 'Feb', revenue: 6120.75 },
      { month: 'Mar', revenue: 7840.25 },
      { month: 'Apr', revenue: 8950.40 },
      { month: 'May', revenue: 10240.80 },
      { month: 'Jun', revenue: 12450.30 },
      { month: 'Jul', revenue: 13478.22 }
    ],
    topCourses: [
      { id: '1', title: 'Digital Marketing Masterclass', students: 1250, revenue: 37621.11 },
      { id: '2', title: 'Web Development Bootcamp', students: 980, revenue: 26699.11 },
      { id: '3', title: 'Social Media Strategy Course', students: 750, revenue: 0 }
    ],
    topFunnels: [
      { id: '1', name: 'Digital Marketing Masterclass Funnel', conversionRate: 3.61, revenue: 37621.11 },
      { id: '2', name: 'Web Development Bootcamp Funnel', conversionRate: 2.16, revenue: 26699.11 }
    ],
    trafficSources: [
      { source: 'Google', visits: 3240, conversions: 97 },
      { source: 'Facebook', visits: 2150, conversions: 64 },
      { source: 'Instagram', visits: 1840, conversions: 55 },
      { source: 'YouTube', visits: 1420, conversions: 43 },
      { source: 'Direct', visits: 980, conversions: 29 }
    ]
  }
};

// Initialize the mock data store
mockDataStore.landingPages = [...initialLandingPages];
mockDataStore.courses = [...initialCourses];
mockDataStore.funnels = [...initialFunnels];
mockDataStore.analytics = {...initialAnalytics};

// Mock users for testing
const mockUsers = [
  {
    _id: 'user0',
    name: 'Super Admin',
    email: 'superadmin@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'superadmin',
    permissions: [
      'admin:access', 'admin:manage_users', 'admin:manage_roles', 'admin:view_analytics',
      'superadmin:access', 'superadmin:manage_tenants', 'superadmin:manage_platform', 
      'superadmin:billing_access', 'superadmin:system_settings'
    ],
    createdAt: '2023-01-01T00:00:00.000Z',
    updatedAt: '2023-01-01T00:00:00.000Z'
  },
  {
    _id: 'user1',
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'admin',
    permissions: ['admin:access', 'admin:manage_users', 'admin:manage_roles', 'admin:view_analytics'],
    createdAt: '2023-01-01T00:00:00.000Z',
    updatedAt: '2023-01-01T00:00:00.000Z'
  },
  {
    _id: 'user2',
    name: 'Instructor User',
    email: 'instructor@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'instructor',
    permissions: ['instructor:create_courses', 'instructor:manage_content', 'instructor:view_analytics'],
    createdAt: '2023-01-02T00:00:00.000Z',
    updatedAt: '2023-01-02T00:00:00.000Z'
  },
  {
    _id: 'user3',
    name: 'Student User',
    email: 'student@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'student',
    permissions: ['student:access_courses', 'student:take_quizzes', 'student:view_progress'],
    createdAt: '2023-01-03T00:00:00.000Z',
    updatedAt: '2023-01-03T00:00:00.000Z'
  },
  {
    _id: 'user4',
    name: 'Affiliate User',
    email: 'affiliate@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'affiliate',
    permissions: ['affiliate:generate_links', 'affiliate:view_earnings', 'affiliate:access_materials'],
    createdAt: '2023-01-04T00:00:00.000Z',
    updatedAt: '2023-01-04T00:00:00.000Z'
  },
  {
    _id: 'user5',
    name: 'Regular User',
    email: 'user@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'user',
    permissions: ['student:access_courses', 'student:take_quizzes', 'student:view_progress'],
    createdAt: '2023-01-05T00:00:00.000Z',
    updatedAt: '2023-01-05T00:00:00.000Z'
  },
  {
    _id: 'user6',
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'password123', // In a real app, this would be hashed
    role: 'demo',
    permissions: ['student:access_courses', 'student:take_quizzes', 'student:view_progress'],
    createdAt: '2023-01-06T00:00:00.000Z',
    updatedAt: '2023-01-06T00:00:00.000Z'
  }
];

mockDataStore.users = [...mockUsers];

// Export the mock data
export const mockLandingPages = mockDataStore.landingPages;
export const mockCourses = mockDataStore.courses;
export const mockFunnels = mockDataStore.funnels;
export const mockAnalytics = mockDataStore.analytics;
export const mockUserAccounts = mockDataStore.users;

// Export CRUD functions for mock data
export const mockDataService = {
  // Generic CRUD operations
  getAll: (collection) => [...mockDataStore[collection]],
  
  getById: (collection, id) => {
    const item = mockDataStore[collection].find(item => item._id === id);
    return item ? {...item} : null;
  },
  
  create: (collection, data) => {
    const newItem = {
      ...data,
      _id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    mockDataStore[collection].push(newItem);
    return {...newItem};
  },
  
  update: (collection, id, data) => {
    const index = mockDataStore[collection].findIndex(item => item._id === id);
    if (index === -1) return null;
    
    const updatedItem = {
      ...mockDataStore[collection][index],
      ...data,
      updatedAt: new Date().toISOString()
    };
    
    mockDataStore[collection][index] = updatedItem;
    return {...updatedItem};
  },
  
  delete: (collection, id) => {
    const index = mockDataStore[collection].findIndex(item => item._id === id);
    if (index === -1) return false;
    
    mockDataStore[collection].splice(index, 1);
    return true;
  },
  
  // Reset mock data to initial state
  resetData: () => {
    mockDataStore.landingPages = [...initialLandingPages];
    mockDataStore.courses = [...initialCourses];
    mockDataStore.funnels = [...initialFunnels];
    mockDataStore.analytics = {...initialAnalytics};
    return true;
  }
};
