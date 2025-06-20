/**
 * Enrollment Seed Script for CourseFunnels
 * 
 * Creates test enrollments for development testing.
 */

const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');

/**
 * Seeds the database with test enrollments and progress records
 * @param {Array} users - Array of user documents
 * @param {Object} courseData - Object containing courses, modules, and lessons
 * @returns {Promise<Object>} Object containing created enrollments and progress records
 */
async function seedEnrollments(users, courseData) {
  try {
    console.log('Seeding enrollments and progress...');
    
    // Check if we already have enrollments
    const existingCount = await Enrollment.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing enrollments, skipping enrollment seeding`);
      const enrollments = await Enrollment.find();
      const progresses = await Progress.find();
      return { enrollments, progresses };
    }
    
    // Get student users
    const students = users.filter(user => user.role === 'student');
    const courses = courseData.courses || [];
    
    if (students.length === 0 || courses.length === 0) {
      console.log('No students or courses found, cannot create enrollments');
      return { enrollments: [], progresses: [] };
    }
    
    const enrollments = [];
    const progresses = [];
    
    for (const student of students) {
      // Enroll each student in 1-3 random courses
      const enrollmentCount = 1 + Math.floor(Math.random() * 3);
      const shuffledCourses = [...courses].sort(() => 0.5 - Math.random());
      
      for (let i = 0; i < enrollmentCount; i++) {
        if (i < shuffledCourses.length) {
          const enrollmentDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
          const progressValue = Math.floor(Math.random() * 100);
          
          const enrollment = {
            student: student._id,
            course: shuffledCourses[i]._id,
            enrolledAt: enrollmentDate,
            progress: progressValue,
            isActive: true
          };
          
          enrollments.push(enrollment);
          
          // Create progress record
          progresses.push({
            user: student._id,
            course: shuffledCourses[i]._id,
            progress: progressValue,
            lastAccessed: new Date(),
            completedLessons: []
          });
        }
      }
    }
    
    const createdEnrollments = await Enrollment.insertMany(enrollments);
    console.log(`Created ${createdEnrollments.length} test enrollments`);
    
    const createdProgresses = await Progress.insertMany(progresses);
    console.log(`Created ${createdProgresses.length} test progress records`);
    
    return { 
      enrollments: createdEnrollments, 
      progresses: createdProgresses 
    };
  } catch (error) {
    console.error('Error seeding enrollments:', error);
    throw error;
  }
}

module.exports = seedEnrollments;
