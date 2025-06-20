/**
 * Default user accounts for the CourseFunnels application
 * This file provides minimal placeholder user data without mock data dependencies
 */

// Default user accounts for development and testing
export const defaultUserAccounts = [
  {
    _id: 'user-1',
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
    avatar: '/images/avatars/default-admin.png',
    createdAt: '2025-01-01T00:00:00.000Z',
    lastLogin: '2025-06-01T10:00:00.000Z'
  },
  {
    _id: 'user-2',
    name: 'Teacher User',
    email: 'teacher@example.com',
    password: 'password123',
    role: 'teacher',
    avatar: '/images/avatars/default-teacher.png',
    createdAt: '2025-01-02T00:00:00.000Z',
    lastLogin: '2025-06-02T10:00:00.000Z'
  },
  {
    _id: 'user-3',
    name: 'Student User',
    email: 'student@example.com',
    password: 'password123',
    role: 'student',
    avatar: '/images/avatars/default-student.png',
    createdAt: '2025-01-03T00:00:00.000Z',
    lastLogin: '2025-06-03T10:00:00.000Z'
  }
];

// Function to generate a new user with default values
export const generateNewUser = (userData) => {
  const { name, email, password, role = 'student' } = userData;
  
  return {
    _id: `user-${Date.now()}`,
    name,
    email,
    password,
    role,
    avatar: `/images/avatars/default-${role}.png`,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  };
};
