import { faker } from '@faker-js/faker';
import { mockCourses } from '../courses/courses';
import { mockInstructors } from '../users/instructors';

// Define funnel page types
const pageTypes = [
  'landing', 'optin', 'sales', 'checkout', 'upsell', 
  'downsell', 'thankyou', 'webinar', 'video', 'quiz'
];

// Define funnel templates
const funnelTemplates = [
  {
    name: 'Course Launch',
    description: 'Perfect for launching a new course with opt-in, sales page, and checkout',
    defaultPages: ['landing', 'optin', 'sales', 'checkout', 'thankyou']
  },
  {
    name: 'Webinar Funnel',
    description: 'Drive registrations to your webinar and convert attendees to customers',
    defaultPages: ['landing', 'webinar', 'sales', 'checkout', 'thankyou']
  },
  {
    name: 'Tripwire Funnel',
    description: 'Convert with a low-cost offer followed by upsells',
    defaultPages: ['landing', 'sales', 'checkout', 'upsell', 'thankyou']
  },
  {
    name: 'Lead Magnet',
    description: 'Capture leads with a free valuable resource',
    defaultPages: ['landing', 'optin', 'thankyou', 'sales']
  },
  {
    name: 'Video Series',
    description: 'Nurture leads with a series of valuable videos',
    defaultPages: ['landing', 'optin', 'video', 'video', 'sales', 'checkout', 'thankyou']
  },
  {
    name: 'Quiz Funnel',
    description: 'Engage visitors with an interactive quiz before offering solutions',
    defaultPages: ['landing', 'quiz', 'sales', 'checkout', 'thankyou']
  }
];

/**
 * Generate a mock funnel page
 * @param {string} type - The page type
 * @param {number} order - The page order in the funnel
 * @param {string} funnelId - The parent funnel ID
 * @returns {Object} A mock funnel page
 */
const generateMockFunnelPage = (type, order, funnelId) => {
  // Generate page title based on type
  let title;
  switch (type) {
    case 'landing':
      title = faker.helpers.arrayElement([
        'Discover the Secret to', 'The Ultimate Guide to', 'How to Master',
        'Transform Your', 'Unlock Your Potential in', 'The Complete System for'
      ]) + ' ' + faker.lorem.words(2);
      break;
    case 'optin':
      title = faker.helpers.arrayElement([
        'Get Your Free', 'Download Your', 'Access Your Exclusive',
        'Claim Your Complimentary', 'Sign Up for Your Free', 'Join Our'
      ]) + ' ' + faker.lorem.words(2);
      break;
    case 'sales':
      title = faker.helpers.arrayElement([
        'Introducing', 'Announcing', 'Presenting', 
        'Unveiling', 'Revealing', 'Discover'
      ]) + ' ' + faker.lorem.words(2);
      break;
    case 'checkout':
      title = faker.helpers.arrayElement([
        'Complete Your Order', 'Secure Your Spot', 'Finalize Your Purchase',
        'Checkout Now', 'Complete Registration', 'Confirm Your Order'
      ]);
      break;
    case 'upsell':
      title = faker.helpers.arrayElement([
        'Wait! Special Offer', 'Exclusive Opportunity', 'Limited Time Upgrade',
        'Enhance Your Experience', 'Special One-Time Offer', 'Upgrade Your Order'
      ]);
      break;
    case 'thankyou':
      title = faker.helpers.arrayElement([
        'Thank You for Your Purchase', 'Welcome Aboard', 'Order Confirmed',
        'Success! You\'re In', 'Thank You for Joining', 'Registration Complete'
      ]);
      break;
    default:
      title = faker.lorem.words(3);
  }
  
  // Generate page elements based on type
  const elements = [];
  
  // Common elements for most pages
  elements.push({
    id: faker.string.uuid(),
    type: 'header',
    content: {
      logo: faker.image.url(),
      navigation: faker.datatype.boolean(0.7) // 70% chance of having navigation
    }
  });
  
  if (type === 'landing' || type === 'sales') {
    elements.push({
      id: faker.string.uuid(),
      type: 'hero',
      content: {
        headline: title,
        subheadline: faker.lorem.sentence(),
        image: faker.image.url(),
        buttonText: faker.helpers.arrayElement(['Get Started', 'Learn More', 'Join Now', 'Discover']),
        buttonColor: faker.helpers.arrayElement(['#3498db', '#2ecc71', '#e74c3c', '#f39c12'])
      }
    });
    
    elements.push({
      id: faker.string.uuid(),
      type: 'features',
      content: {
        headline: 'What You\'ll Get',
        features: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () => ({
          title: faker.lorem.words(3),
          description: faker.lorem.sentence(),
          icon: faker.helpers.arrayElement(['star', 'check', 'thumbs-up', 'award', 'certificate'])
        }))
      }
    });
    
    elements.push({
      id: faker.string.uuid(),
      type: 'testimonials',
      content: {
        headline: 'What Our Students Say',
        testimonials: Array.from({ length: faker.number.int({ min: 2, max: 4 }) }, () => ({
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
          text: faker.lorem.paragraph(),
          rating: faker.number.int({ min: 4, max: 5 })
        }))
      }
    });
  }
  
  if (type === 'optin') {
    elements.push({
      id: faker.string.uuid(),
      type: 'optin-form',
      content: {
        headline: title,
        subheadline: faker.lorem.sentence(),
        image: faker.image.url(),
        fields: ['name', 'email'],
        buttonText: faker.helpers.arrayElement(['Get Access', 'Download Now', 'Send Me the Guide', 'Subscribe']),
        buttonColor: faker.helpers.arrayElement(['#3498db', '#2ecc71', '#e74c3c', '#f39c12'])
      }
    });
  }
  
  if (type === 'checkout') {
    elements.push({
      id: faker.string.uuid(),
      type: 'checkout-form',
      content: {
        headline: 'Complete Your Order',
        productSummary: {
          title: faker.commerce.productName(),
          price: faker.commerce.price(),
          image: faker.image.url()
        },
        paymentOptions: ['credit-card', 'paypal'],
        guaranteeText: faker.datatype.boolean(0.8) ? `${faker.number.int({ min: 14, max: 60 })}-Day Money-Back Guarantee` : null
      }
    });
  }
  
  if (type === 'upsell' || type === 'downsell') {
    elements.push({
      id: faker.string.uuid(),
      type: 'offer',
      content: {
        headline: title,
        subheadline: faker.lorem.sentence(),
        image: faker.image.url(),
        price: faker.commerce.price(),
        originalPrice: faker.commerce.price({ min: 100 }),
        buttonText: faker.helpers.arrayElement(['Yes, Upgrade My Order', 'Add to My Order', 'I Want This Too']),
        buttonColor: faker.helpers.arrayElement(['#3498db', '#2ecc71', '#e74c3c', '#f39c12']),
        noThanksText: 'No thanks, continue to my order'
      }
    });
  }
  
  if (type === 'thankyou') {
    elements.push({
      id: faker.string.uuid(),
      type: 'confirmation',
      content: {
        headline: title,
        message: faker.lorem.paragraph(),
        nextSteps: Array.from({ length: faker.number.int({ min: 2, max: 4 }) }, () => faker.lorem.sentence()),
        socialSharing: faker.datatype.boolean(0.6) // 60% chance of having social sharing
      }
    });
  }
  
  if (type === 'webinar' || type === 'video') {
    elements.push({
      id: faker.string.uuid(),
      type: 'video-player',
      content: {
        headline: title,
        videoUrl: faker.image.url(),
        thumbnail: faker.image.url(),
        duration: `${faker.number.int({ min: 20, max: 90 })}:${faker.number.int({ min: 10, max: 59 })}`,
        downloadable: faker.datatype.boolean(0.3) // 30% chance of being downloadable
      }
    });
  }
  
  if (type === 'quiz') {
    elements.push({
      id: faker.string.uuid(),
      type: 'quiz-form',
      content: {
        headline: title,
        description: faker.lorem.paragraph(),
        questions: Array.from({ length: faker.number.int({ min: 3, max: 7 }) }, () => ({
          question: faker.lorem.sentence() + '?',
          options: Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () => faker.lorem.words(3)),
          correctOption: faker.number.int({ min: 0, max: 1 })
        })),
        buttonText: 'Get My Results'
      }
    });
  }
  
  // Common footer for all pages
  elements.push({
    id: faker.string.uuid(),
    type: 'footer',
    content: {
      copyright: `© ${new Date().getFullYear()} ${faker.company.name()}`,
      links: ['Privacy Policy', 'Terms of Service', 'Contact Us'],
      socialMedia: faker.datatype.boolean(0.8) // 80% chance of having social media
    }
  });
  
  return {
    id: faker.string.uuid(),
    funnelId,
    type,
    order,
    title,
    slug: faker.helpers.slugify(title).toLowerCase(),
    elements,
    settings: {
      metaTitle: title,
      metaDescription: faker.lorem.sentence(),
      ogImage: faker.image.url(),
      customScripts: faker.datatype.boolean(0.3), // 30% chance of having custom scripts
      customCss: faker.datatype.boolean(0.2), // 20% chance of having custom CSS
      backgroundColor: faker.color.rgb(),
      fontFamily: faker.helpers.arrayElement(['Arial', 'Roboto', 'Open Sans', 'Montserrat', 'Lato']),
      trackingEnabled: faker.datatype.boolean(0.9) // 90% chance of having tracking enabled
    },
    stats: {
      views: faker.number.int({ min: 0, max: 10000 }),
      conversions: faker.number.int({ min: 0, max: 2000 }),
      conversionRate: faker.number.float({ min: 0.01, max: 0.5, precision: 0.01 })
    },
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    publishedAt: faker.datatype.boolean(0.8) ? faker.date.past() : null, // 80% chance of being published
    isPublished: faker.datatype.boolean(0.8) // 80% chance of being published
  };
};

/**
 * Generate a single mock funnel
 * @param {Object} overrides - Properties to override in the generated funnel
 * @returns {Object} A mock funnel object
 */
export const generateMockFunnel = (overrides = {}) => {
  // First find instructors who have courses
  const instructorsWithCourses = mockInstructors.filter(instructor => 
    mockCourses.some(course => course.instructorId === instructor.id)
  );
  
  // Select a random instructor who has courses
  const instructor = instructorsWithCourses.length > 0 
    ? faker.helpers.arrayElement(instructorsWithCourses)
    : faker.helpers.arrayElement(mockInstructors); // Fallback
  
  // Get courses for this instructor
  const instructorCourses = mockCourses.filter(c => c.instructorId === instructor.id);
  
  // Select a random course or create a fallback if none exist
  const course = instructorCourses.length > 0 
    ? faker.helpers.arrayElement(instructorCourses)
    : {
        id: faker.string.uuid(),
        title: faker.lorem.words(3),
        instructorId: instructor.id
      };
  
  // Select a random template
  const template = faker.helpers.arrayElement(funnelTemplates);
  
  // Generate funnel pages based on template
  const pages = template.defaultPages.map((pageType, index) => 
    generateMockFunnelPage(pageType, index + 1, faker.string.uuid())
  );
  
  // Generate funnel stats
  const totalViews = faker.number.int({ min: 100, max: 50000 });
  const visitors = faker.number.int({ min: 50, max: totalViews });
  const leads = faker.number.int({ min: 10, max: visitors * 0.5 });
  const customers = faker.number.int({ min: 1, max: leads * 0.3 });
  const revenue = customers * faker.number.float({ min: 20, max: 500, precision: 0.01 });
  
  return {
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement([
      `${course.title} Launch Funnel`,
      `${faker.commerce.productName()} Funnel`,
      `${faker.word.adjective()} ${faker.word.noun()} Funnel`,
      template.name + ' Funnel'
    ]),
    description: faker.lorem.sentence(),
    template: template.name,
    instructorId: instructor.id,
    courseId: course.id,
    pages,
    status: faker.helpers.arrayElement(['draft', 'published', 'archived']),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    publishedAt: faker.helpers.arrayElement(['draft', 'archived']).includes(overrides.status || 'published') 
      ? null 
      : faker.date.past(),
    stats: {
      totalViews,
      visitors,
      leads,
      customers,
      revenue,
      conversionRate: {
        visitorToLead: parseFloat((leads / visitors).toFixed(4)),
        leadToCustomer: parseFloat((customers / leads).toFixed(4)),
        overallConversion: parseFloat((customers / visitors).toFixed(4))
      },
      averageOrderValue: parseFloat((revenue / customers).toFixed(2))
    },
    settings: {
      domain: faker.datatype.boolean(0.3) ? faker.internet.domainName() : null, // 30% chance of custom domain
      favicon: faker.image.url(),
      trackingCodes: {
        googleAnalytics: faker.datatype.boolean(0.7) ? 'UA-' + faker.string.numeric(8) : null,
        facebookPixel: faker.datatype.boolean(0.6) ? faker.string.numeric(16) : null
      },
      emailIntegration: faker.datatype.boolean(0.8), // 80% chance of email integration
      paymentIntegration: faker.datatype.boolean(0.9) // 90% chance of payment integration
    },
    ...overrides
  };
};

/**
 * Generate a collection of mock funnels
 * @param {number} count - Number of funnels to generate
 * @param {Object} overrides - Properties to override in all generated funnels
 * @returns {Array} An array of mock funnel objects
 */
export const generateMockFunnels = (count = 20, overrides = {}) => 
  Array.from({ length: count }, () => generateMockFunnel(overrides));

// Export a pre-generated set for consistent data
export const mockFunnels = generateMockFunnels(20);

/**
 * Get a mock funnel by ID
 * @param {string} id - The funnel ID to look for
 * @returns {Object} The found funnel or a newly generated one with the given ID
 */
export const getMockFunnelById = (id) => 
  mockFunnels.find(funnel => funnel.id === id) || generateMockFunnel({ id });

/**
 * Get a paginated list of mock funnels
 * @param {Object} options - Pagination and filtering options
 * @param {number} options.page - Page number (1-based)
 * @param {number} options.limit - Number of items per page
 * @param {Object} options.filters - Filter criteria
 * @returns {Object} Paginated result with funnels and metadata
 */
export const getPaginatedMockFunnels = ({ page = 1, limit = 10, filters = {} }) => {
  let filteredFunnels = [...mockFunnels];
  
  // Apply filters
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filteredFunnels = filteredFunnels.filter(funnel => 
      funnel.name.toLowerCase().includes(searchLower) ||
      funnel.description.toLowerCase().includes(searchLower)
    );
  }
  
  if (filters.instructorId) {
    filteredFunnels = filteredFunnels.filter(funnel => 
      funnel.instructorId === filters.instructorId
    );
  }
  
  if (filters.courseId) {
    filteredFunnels = filteredFunnels.filter(funnel => 
      funnel.courseId === filters.courseId
    );
  }
  
  if (filters.status) {
    filteredFunnels = filteredFunnels.filter(funnel => 
      funnel.status === filters.status
    );
  }
  
  if (filters.template) {
    filteredFunnels = filteredFunnels.filter(funnel => 
      funnel.template === filters.template
    );
  }
  
  // Sort funnels
  if (filters.sort) {
    switch (filters.sort) {
      case 'newest':
        filteredFunnels.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filteredFunnels.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'name_asc':
        filteredFunnels.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name_desc':
        filteredFunnels.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'performance':
        filteredFunnels.sort((a, b) => 
          b.stats.conversionRate.overallConversion - a.stats.conversionRate.overallConversion
        );
        break;
      case 'revenue':
        filteredFunnels.sort((a, b) => b.stats.revenue - a.stats.revenue);
        break;
      default:
        // Default sort by updated date
        filteredFunnels.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }
  }
  
  // Calculate pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = filteredFunnels.slice(startIndex, endIndex);
  
  return {
    funnels: paginatedData,
    pagination: {
      total: filteredFunnels.length,
      page,
      limit,
      pages: Math.ceil(filteredFunnels.length / limit)
    }
  };
};
