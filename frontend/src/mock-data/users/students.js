import { faker } from '@faker-js/faker';

/**
 * Generate a single mock student user
 * @param {Object} overrides - Properties to override in the generated student
 * @returns {Object} A mock student user object
 */
export const generateMockStudent = (overrides = {}) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const email = faker.internet.email({ firstName, lastName });
  
  return {
    id: faker.string.uuid(),
    firstName,
    lastName,
    email,
    avatar: faker.image.avatar(),
    role: 'student',
    createdAt: faker.date.past(),
    lastLogin: faker.date.recent(),
    enrolledCourses: Array.from({ length: faker.number.int({ min: 0, max: 5 }) }, () => faker.string.uuid()),
    completedCourses: Array.from({ length: faker.number.int({ min: 0, max: 3 }) }, () => faker.string.uuid()),
    progress: faker.number.int({ min: 0, max: 100 }),
    preferences: {
      emailNotifications: faker.datatype.boolean(),
      darkMode: faker.datatype.boolean(),
      language: faker.helpers.arrayElement(['en', 'es', 'fr', 'de']),
    },
    paymentMethods: Array.from({ length: faker.number.int({ min: 0, max: 2 }) }, () => ({
      id: faker.string.uuid(),
      type: faker.helpers.arrayElement(['credit_card', 'paypal']),
      last4: faker.finance.creditCardNumber('####'),
      expiryDate: faker.date.future(),
      isDefault: faker.datatype.boolean(),
    })),
    ...overrides
  };
};

/**
 * Generate a collection of mock student users
 * @param {number} count - Number of students to generate
 * @param {Object} overrides - Properties to override in all generated students
 * @returns {Array} An array of mock student user objects
 */
export const generateMockStudents = (count = 50, overrides = {}) => 
  Array.from({ length: count }, () => generateMockStudent(overrides));

// Export a pre-generated set for consistent data
export const mockStudents = generateMockStudents(50);

/**
 * Get a mock student by ID
 * @param {string} id - The student ID to look for
 * @returns {Object} The found student or a newly generated one with the given ID
 */
export const getMockStudentById = (id) => 
  mockStudents.find(student => student.id === id) || generateMockStudent({ id });

/**
 * Get a paginated list of mock students
 * @param {Object} options - Pagination and filtering options
 * @param {number} options.page - Page number (1-based)
 * @param {number} options.limit - Number of items per page
 * @param {Object} options.filters - Filter criteria
 * @returns {Object} Paginated result with students and metadata
 */
export const getPaginatedMockStudents = ({ page = 1, limit = 10, filters = {} }) => {
  let filteredStudents = [...mockStudents];
  
  // Apply filters
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filteredStudents = filteredStudents.filter(student => 
      student.firstName.toLowerCase().includes(searchLower) ||
      student.lastName.toLowerCase().includes(searchLower) ||
      student.email.toLowerCase().includes(searchLower)
    );
  }
  
  if (filters.enrolledCourseId) {
    filteredStudents = filteredStudents.filter(student => 
      student.enrolledCourses.includes(filters.enrolledCourseId)
    );
  }
  
  if (filters.progress) {
    if (filters.progress.min !== undefined) {
      filteredStudents = filteredStudents.filter(student => student.progress >= filters.progress.min);
    }
    if (filters.progress.max !== undefined) {
      filteredStudents = filteredStudents.filter(student => student.progress <= filters.progress.max);
    }
  }
  
  // Calculate pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = filteredStudents.slice(startIndex, endIndex);
  
  return {
    students: paginatedData,
    pagination: {
      total: filteredStudents.length,
      page,
      limit,
      pages: Math.ceil(filteredStudents.length / limit)
    }
  };
};
