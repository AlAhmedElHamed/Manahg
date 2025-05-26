/**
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
