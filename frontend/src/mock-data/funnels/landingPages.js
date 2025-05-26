/**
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
  const slug = title.toLowerCase().replace(/\s+/g, '-');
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
      ctaUrl: `/${faker.helpers.arrayElement(['courses', 'webinar', 'ebook'])}/${slug}`,
      imageUrl: `/images/mock/${faker.helpers.arrayElement(['digital-marketing', 'web-dev', 'social-media', 'email-marketing', 'content-creation'])}.jpg`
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
  return Array.from({ length: count }, (_, index) => generateLandingPage(`${index + 1}`));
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
