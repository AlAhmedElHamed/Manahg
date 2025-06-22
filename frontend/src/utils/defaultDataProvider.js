/**
 * Default Data Provider
 * 
 * This file provides minimal placeholder data structures for testing and development.
 * It's designed to provide fallback data when API calls fail or during development.
 * 
 * DEPRECATED: New code should use real API calls instead of this data provider.
 */

// Helper functions for generating placeholder data
function getRandomName() {
  const firstNames = ['John', 'Jane', 'Michael', 'Emily', 'David'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'];
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function getRandomEmail() {
  const domains = ['gmail.com', 'outlook.com', 'example.com'];
  const name = getRandomName().toLowerCase().replace(' ', '.') + Math.floor(Math.random() * 100);
  return `${name}@${domains[Math.floor(Math.random() * domains.length)]}`;
}

function getRandomDate(isRecent = false) {
  const now = new Date();
  const start = isRecent ? new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) : new Date(2020, 0, 1);
  const end = now;
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getRandomReview() {
  const reviews = [
    'Excellent course! Very informative.',
    'Great content and well structured.',
    'Good course but could use more examples.',
    'Outstanding instructor and materials.',
    'Helpful course for beginners.'
  ];
  return reviews[Math.floor(Math.random() * reviews.length)];
}

function getRandomCourseTitle() {
  const prefixes = ['Complete', 'Advanced', 'Introduction to', 'Mastering', 'Ultimate'];
  const subjects = ['Web Development', 'Data Science', 'Machine Learning', 'Digital Marketing'];
  return `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${subjects[Math.floor(Math.random() * subjects.length)]}`;
}

// Generate minimal teachers data
export const generateMockTeachers = (count = 5) => {
  const departments = ['Computer Science', 'Business', 'Design', 'Marketing'];
  const statuses = ['active', 'pending', 'inactive'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: getRandomName(),
    email: getRandomEmail(),
    avatar: `https://picsum.photos/seed/teacher${i + 1}/100`,
    department: departments[Math.floor(Math.random() * departments.length)],
    courses: Math.floor(Math.random() * 5) + 1,
    students: Math.floor(Math.random() * 50) + 10,
    rating: (Math.random() * 2 + 3).toFixed(1),
    status: statuses[Math.floor(Math.random() * statuses.length)],
    joinDate: getRandomDate(new Date(2020, 0, 1), new Date()),
  }));
};

// Get a specific teacher by ID
export const getMockTeacherById = (id) => {
  const teachers = generateMockTeachers(10);
  return teachers.find(teacher => teacher.id === parseInt(id)) || null;
};

// Generate courses for a specific teacher
export const getMockCoursesByTeacherId = (teacherId) => {
  const courseCount = Math.floor(Math.random() * 3) + 1;
  const statuses = ['active', 'draft', 'archived'];
  
  return Array.from({ length: courseCount }, (_, i) => ({
    id: i + 1,
    title: getRandomCourseTitle(),
    description: "This course provides a comprehensive overview of the subject.",
    thumbnail: `https://picsum.photos/seed/course${teacherId}-${i + 1}/300/200`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    studentsCount: Math.floor(Math.random() * 50) + 5,
    rating: (Math.random() * 2 + 3).toFixed(1),
    teacherId: parseInt(teacherId),
    price: Math.floor(Math.random() * 10000) / 100 + 9.99,
  }));
};

// Generate minimal students data
export const generateMockStudents = (count = 5) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: getRandomName(),
    email: getRandomEmail(),
    avatar: `https://picsum.photos/seed/student${i + 1}/100`,
    enrollmentDate: getRandomDate(new Date(2020, 0, 1), new Date()),
    progress: Math.floor(Math.random() * 100),
    courseName: getRandomCourseTitle()
  }));
};

// Get a specific student by ID
export const getMockStudentById = (id) => {
  const students = generateMockStudents(10);
  return students.find(student => student.id === parseInt(id)) || null;
};

// Generate minimal courses data
export const generateMockCourses = (count = 5) => {
  const statuses = ['active', 'draft', 'archived'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: getRandomCourseTitle(),
    description: "This course provides a comprehensive overview of the subject.",
    thumbnail: `https://picsum.photos/seed/course${i + 1}/300/200`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    studentsCount: Math.floor(Math.random() * 50) + 5,
    rating: (Math.random() * 2 + 3).toFixed(1),
    teacherId: Math.floor(Math.random() * 5) + 1,
    price: Math.floor(Math.random() * 10000) / 100 + 9.99,
  }));
};

// Get a specific course by ID
export const getMockCourseById = (id) => {
  const courses = generateMockCourses(10);
  return courses.find(course => course.id === parseInt(id)) || null;
};

// Generate minimal funnels data
export const generateMockFunnels = (count = 5) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Funnel ${i + 1}`,
    description: `Description for Funnel ${i + 1}`,
    status: ['active', 'draft', 'archived'][Math.floor(Math.random() * 3)],
    conversions: Math.floor(Math.random() * 100),
    revenue: Math.floor(Math.random() * 1000)
  }));
};

// Get a specific funnel by ID
export const getMockFunnelById = (id) => {
  const funnels = generateMockFunnels(10);
  return funnels.find(funnel => funnel.id === parseInt(id)) || null;
};

// Export individual functions
export { getRandomName, getRandomEmail, getRandomDate, getRandomReview };

// Export default empty data for other entities
export default {
  generateMockTeachers,
  getMockTeacherById,
  getMockCoursesByTeacherId,
  generateMockStudents,
  getMockStudentById,
  generateMockCourses,
  getMockCourseById,
  generateMockFunnels,
  getMockFunnelById
};
