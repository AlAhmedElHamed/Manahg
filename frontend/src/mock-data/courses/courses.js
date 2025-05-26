import { faker } from '@faker-js/faker';
import { mockInstructors } from '../users/instructors';

// Create a mapping of course categories with subcategories
const courseCategories = {
  'Web Development': [
    'JavaScript', 'React', 'Angular', 'Vue', 'Node.js', 
    'HTML/CSS', 'Full Stack', 'Frontend', 'Backend'
  ],
  'Data Science': [
    'Python', 'R', 'Machine Learning', 'Deep Learning', 
    'Data Visualization', 'Statistics', 'Big Data'
  ],
  'Business': [
    'Marketing', 'Entrepreneurship', 'Sales', 'Management',
    'Finance', 'Accounting', 'Strategy'
  ],
  'Design': [
    'UI/UX', 'Graphic Design', 'Web Design', 'Illustration',
    'Animation', '3D Modeling', 'Typography'
  ],
  'Personal Development': [
    'Productivity', 'Leadership', 'Communication', 'Public Speaking',
    'Time Management', 'Career Development', 'Mindfulness'
  ]
};

// Helper to get random items from an array
const getRandomItems = (array, min, max) => {
  const count = faker.number.int({ min, max });
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Generate a single mock course
 * @param {Object} overrides - Properties to override in the generated course
 * @returns {Object} A mock course object
 */
export const generateMockCourse = (overrides = {}) => {
  // Select a random instructor
  const instructor = faker.helpers.arrayElement(mockInstructors);
  
  // Select a random category and subcategory
  const category = faker.helpers.objectKey(courseCategories);
  const subcategory = faker.helpers.arrayElement(courseCategories[category]);
  
  // Generate course difficulty
  const difficulty = faker.helpers.arrayElement(['Beginner', 'Intermediate', 'Advanced', 'All Levels']);
  
  // Generate price (some courses are free)
  const isFree = faker.datatype.boolean(0.15); // 15% chance of being free
  const price = isFree ? 0 : faker.number.float({ min: 19.99, max: 199.99, precision: 0.01 });
  
  // Generate discount if not free
  const hasDiscount = !isFree && faker.datatype.boolean(0.3); // 30% chance of discount if not free
  const discountPercentage = hasDiscount ? faker.number.int({ min: 10, max: 75 }) : 0;
  const discountedPrice = hasDiscount 
    ? Number((price * (1 - discountPercentage / 100)).toFixed(2)) 
    : price;
  
  // Generate course content
  const sectionsCount = faker.number.int({ min: 4, max: 12 });
  const sections = Array.from({ length: sectionsCount }, (_, sectionIndex) => {
    const lecturesCount = faker.number.int({ min: 3, max: 8 });
    return {
      id: faker.string.uuid(),
      title: faker.lorem.sentence(3, 6),
      order: sectionIndex + 1,
      lectures: Array.from({ length: lecturesCount }, (_, lectureIndex) => {
        const contentTypes = ['video', 'quiz', 'assignment', 'text'];
        const contentWeights = [0.7, 0.1, 0.1, 0.1]; // 70% chance of video
        const contentType = faker.helpers.weightedArrayElement(
          contentTypes.map((type, i) => ({ value: type, weight: contentWeights[i] }))
        );
        
        const duration = contentType === 'video' 
          ? faker.number.int({ min: 3, max: 25 }) * 60 // 3-25 minutes in seconds
          : null;
        
        return {
          id: faker.string.uuid(),
          title: faker.lorem.sentence(3, 8),
          order: lectureIndex + 1,
          contentType,
          duration,
          preview: faker.datatype.boolean(0.2) // 20% chance of being preview
        };
      })
    };
  });
  
  // Calculate total course duration and lecture count
  const totalLectures = sections.reduce((sum, section) => sum + section.lectures.length, 0);
  const totalDuration = sections.reduce((sum, section) => {
    return sum + section.lectures.reduce((lectureSum, lecture) => {
      return lectureSum + (lecture.duration || 0);
    }, 0);
  }, 0);
  
  // Generate course requirements and what you'll learn
  const requirements = Array.from(
    { length: faker.number.int({ min: 2, max: 5 }) },
    () => faker.lorem.sentence()
  );
  
  const whatYoullLearn = Array.from(
    { length: faker.number.int({ min: 4, max: 8 }) },
    () => faker.lorem.sentence()
  );
  
  // Generate enrollment stats
  const enrollmentCount = faker.number.int({ min: 0, max: 15000 });
  const reviewCount = faker.number.int({ min: 0, max: Math.floor(enrollmentCount * 0.2) });
  const rating = reviewCount > 0 
    ? faker.number.float({ min: 3.5, max: 5.0, precision: 0.1 })
    : null;
  
  return {
    id: faker.string.uuid(),
    title: faker.lorem.sentence(4, 8),
    subtitle: faker.lorem.sentence(5, 10),
    description: faker.lorem.paragraphs(3),
    shortDescription: faker.lorem.paragraph(),
    category,
    subcategory,
    difficulty,
    language: faker.helpers.arrayElement(['English', 'Spanish', 'French', 'German', 'Chinese']),
    instructorId: instructor.id,
    instructorName: `${instructor.firstName} ${instructor.lastName}`,
    instructorAvatar: instructor.avatar,
    thumbnail: faker.image.url({ width: 1280, height: 720 }),
    previewVideo: faker.datatype.boolean(0.7) ? faker.image.url() : null, // 70% chance of having preview
    price,
    discountPercentage,
    discountedPrice,
    isFeatured: faker.datatype.boolean(0.1), // 10% chance of being featured
    isPublished: faker.datatype.boolean(0.9), // 90% chance of being published
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent(),
    publishedAt: faker.datatype.boolean(0.9) ? faker.date.past() : null,
    enrollmentCount,
    reviewCount,
    rating,
    totalLectures,
    totalDuration,
    sections,
    requirements,
    whatYoullLearn,
    tags: getRandomItems(
      ['bestseller', 'new', 'hot', 'trending', 'popular', 'top-rated'],
      0, 2
    ),
    ...overrides
  };
};

/**
 * Generate a collection of mock courses
 * @param {number} count - Number of courses to generate
 * @param {Object} overrides - Properties to override in all generated courses
 * @returns {Array} An array of mock course objects
 */
export const generateMockCourses = (count = 50, overrides = {}) => 
  Array.from({ length: count }, () => generateMockCourse(overrides));

// Export a pre-generated set for consistent data
export const mockCourses = generateMockCourses(50);

/**
 * Get a mock course by ID
 * @param {string} id - The course ID to look for
 * @returns {Object} The found course or a newly generated one with the given ID
 */
export const getMockCourseById = (id) => 
  mockCourses.find(course => course.id === id) || generateMockCourse({ id });

/**
 * Get a paginated list of mock courses
 * @param {Object} options - Pagination and filtering options
 * @param {number} options.page - Page number (1-based)
 * @param {number} options.limit - Number of items per page
 * @param {Object} options.filters - Filter criteria
 * @returns {Object} Paginated result with courses and metadata
 */
export const getPaginatedMockCourses = ({ page = 1, limit = 10, filters = {} }) => {
  let filteredCourses = [...mockCourses];
  
  // Apply filters
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filteredCourses = filteredCourses.filter(course => 
      course.title.toLowerCase().includes(searchLower) ||
      course.subtitle.toLowerCase().includes(searchLower) ||
      course.description.toLowerCase().includes(searchLower) ||
      course.instructorName.toLowerCase().includes(searchLower)
    );
  }
  
  if (filters.category) {
    filteredCourses = filteredCourses.filter(course => 
      course.category === filters.category
    );
  }
  
  if (filters.subcategory) {
    filteredCourses = filteredCourses.filter(course => 
      course.subcategory === filters.subcategory
    );
  }
  
  if (filters.instructorId) {
    filteredCourses = filteredCourses.filter(course => 
      course.instructorId === filters.instructorId
    );
  }
  
  if (filters.difficulty) {
    filteredCourses = filteredCourses.filter(course => 
      course.difficulty === filters.difficulty
    );
  }
  
  if (filters.priceRange) {
    if (filters.priceRange.min !== undefined) {
      filteredCourses = filteredCourses.filter(course => 
        course.discountedPrice >= filters.priceRange.min
      );
    }
    if (filters.priceRange.max !== undefined) {
      filteredCourses = filteredCourses.filter(course => 
        course.discountedPrice <= filters.priceRange.max
      );
    }
  }
  
  if (filters.isFree !== undefined) {
    filteredCourses = filteredCourses.filter(course => 
      course.price === 0 === filters.isFree
    );
  }
  
  if (filters.isPublished !== undefined) {
    filteredCourses = filteredCourses.filter(course => 
      course.isPublished === filters.isPublished
    );
  }
  
  if (filters.rating) {
    filteredCourses = filteredCourses.filter(course => 
      course.rating && course.rating >= filters.rating
    );
  }
  
  // Sort courses
  if (filters.sort) {
    switch (filters.sort) {
      case 'newest':
        filteredCourses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popular':
        filteredCourses.sort((a, b) => b.enrollmentCount - a.enrollmentCount);
        break;
      case 'rating':
        filteredCourses.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'price_low':
        filteredCourses.sort((a, b) => a.discountedPrice - b.discountedPrice);
        break;
      case 'price_high':
        filteredCourses.sort((a, b) => b.discountedPrice - a.discountedPrice);
        break;
      default:
        // Default sort by featured and then newest
        filteredCourses.sort((a, b) => {
          if (a.isFeatured !== b.isFeatured) return b.isFeatured ? 1 : -1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }
  }
  
  // Calculate pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = filteredCourses.slice(startIndex, endIndex);
  
  return {
    courses: paginatedData,
    pagination: {
      total: filteredCourses.length,
      page,
      limit,
      pages: Math.ceil(filteredCourses.length / limit)
    }
  };
};
