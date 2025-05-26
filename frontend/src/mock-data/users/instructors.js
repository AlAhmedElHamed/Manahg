import { faker } from '@faker-js/faker';

/**
 * Generate a single mock instructor user
 * @param {Object} overrides - Properties to override in the generated instructor
 * @returns {Object} A mock instructor user object
 */
export const generateMockInstructor = (overrides = {}) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const email = faker.internet.email({ firstName, lastName });
  
  return {
    id: faker.string.uuid(),
    firstName,
    lastName,
    email,
    avatar: faker.image.avatar(),
    role: 'instructor',
    createdAt: faker.date.past(),
    lastLogin: faker.date.recent(),
    bio: faker.lorem.paragraph(),
    expertise: Array.from(
      { length: faker.number.int({ min: 1, max: 4 }) }, 
      () => faker.helpers.arrayElement([
        'Web Development', 'Data Science', 'Digital Marketing', 
        'Graphic Design', 'Business', 'Photography', 'Music',
        'Health & Fitness', 'Personal Development', 'Language Learning'
      ])
    ),
    courses: Array.from({ length: faker.number.int({ min: 1, max: 8 }) }, () => faker.string.uuid()),
    totalStudents: faker.number.int({ min: 0, max: 10000 }),
    totalRevenue: faker.number.float({ min: 0, max: 100000, precision: 0.01 }),
    rating: faker.number.float({ min: 3.0, max: 5.0, precision: 0.1 }),
    socialMedia: {
      twitter: faker.internet.username(),
      linkedin: `${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      website: faker.internet.url()
    },
    bankInfo: {
      accountName: `${firstName} ${lastName}`,
      accountType: faker.helpers.arrayElement(['checking', 'savings']),
      lastFour: faker.finance.accountNumber(4)
    },
    preferences: {
      emailNotifications: faker.datatype.boolean(),
      marketingEmails: faker.datatype.boolean(),
      darkMode: faker.datatype.boolean(),
      language: faker.helpers.arrayElement(['en', 'es', 'fr', 'de']),
    },
    ...overrides
  };
};

/**
 * Generate a collection of mock instructor users
 * @param {number} count - Number of instructors to generate
 * @param {Object} overrides - Properties to override in all generated instructors
 * @returns {Array} An array of mock instructor user objects
 */
export const generateMockInstructors = (count = 20, overrides = {}) => 
  Array.from({ length: count }, () => generateMockInstructor(overrides));

// Export a pre-generated set for consistent data
export const mockInstructors = generateMockInstructors(20);

/**
 * Get a mock instructor by ID
 * @param {string} id - The instructor ID to look for
 * @returns {Object} The found instructor or a newly generated one with the given ID
 */
export const getMockInstructorById = (id) => 
  mockInstructors.find(instructor => instructor.id === id) || generateMockInstructor({ id });

/**
 * Get a paginated list of mock instructors
 * @param {Object} options - Pagination and filtering options
 * @param {number} options.page - Page number (1-based)
 * @param {number} options.limit - Number of items per page
 * @param {Object} options.filters - Filter criteria
 * @returns {Object} Paginated result with instructors and metadata
 */
export const getPaginatedMockInstructors = ({ page = 1, limit = 10, filters = {} }) => {
  let filteredInstructors = [...mockInstructors];
  
  // Apply filters
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filteredInstructors = filteredInstructors.filter(instructor => 
      instructor.firstName.toLowerCase().includes(searchLower) ||
      instructor.lastName.toLowerCase().includes(searchLower) ||
      instructor.email.toLowerCase().includes(searchLower) ||
      instructor.expertise.some(exp => exp.toLowerCase().includes(searchLower))
    );
  }
  
  if (filters.expertise) {
    filteredInstructors = filteredInstructors.filter(instructor => 
      instructor.expertise.includes(filters.expertise)
    );
  }
  
  if (filters.minRating) {
    filteredInstructors = filteredInstructors.filter(instructor => 
      instructor.rating >= filters.minRating
    );
  }
  
  // Calculate pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = filteredInstructors.slice(startIndex, endIndex);
  
  return {
    instructors: paginatedData,
    pagination: {
      total: filteredInstructors.length,
      page,
      limit,
      pages: Math.ceil(filteredInstructors.length / limit)
    }
  };
};
