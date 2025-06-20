/**
 * Course Seed Script for CourseFunnels
 * 
 * Creates test courses, modules, and lessons for development testing.
 */

const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');

/**
 * Seeds the database with test courses, modules, and lessons
 * @param {Array} users - Array of user documents
 * @param {Array} schools - Array of school documents
 * @returns {Promise<Object>} Object containing created courses, modules, and lessons
 */
async function seedCourses(users, schools) {
  try {
    console.log('Seeding courses, modules, and lessons...');
    
    // Check if we already have courses
    const existingCount = await Course.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing courses, skipping course seeding`);
      const courses = await Course.find();
      const modules = await Module.find();
      const lessons = await Lesson.find();
      return { courses, modules, lessons };
    }
    
    // Get instructor users
    const instructors = users.filter(user => user.role === 'instructor');
    
    if (instructors.length === 0 || schools.length === 0) {
      console.log('No instructors or schools found, cannot create courses');
      return { courses: [], modules: [], lessons: [] };
    }
    
    // Create test courses
    const courses = [];
    const categories = ['Marketing', 'Development', 'Design', 'Business', 'Photography'];
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    
    for (let i = 1; i <= 10; i++) {
      const schoolIndex = i % schools.length;
      const instructorIndex = i % instructors.length;
      
      courses.push({
        title: `Test Course ${i}`,
        description: `This is a test course ${i} for development`,
        instructor: instructors[instructorIndex]._id,
        school: schools[schoolIndex]._id,
        category: categories[i % categories.length],
        level: levels[i % levels.length],
        price: (i % 3 === 0) ? 0 : (49 + i * 10),
        isPublished: true,
        thumbnail: `https://picsum.photos/seed/course${i}/300/200`,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    const createdCourses = await Course.insertMany(courses);
    console.log(`Created ${createdCourses.length} test courses`);
    
    // Create modules for each course
    const modules = [];
    
    for (const course of createdCourses) {
      // Create 2-4 modules per course
      const moduleCount = 2 + Math.floor(Math.random() * 3);
      
      for (let i = 1; i <= moduleCount; i++) {
        const module = {
          title: `Module ${i}: Introduction to Topic ${i}`,
          description: `This is module ${i} for course ${course.title}`,
          course: course._id,
          order: i,
          isPublished: true
        };
        
        modules.push(module);
      }
    }
    
    const createdModules = await Module.insertMany(modules);
    console.log(`Created ${createdModules.length} test modules`);
    
    // Create lessons for each module
    const lessons = [];
    
    for (const module of createdModules) {
      // Create 3-6 lessons per module
      const lessonCount = 3 + Math.floor(Math.random() * 4);
      
      for (let i = 1; i <= lessonCount; i++) {
        const lesson = {
          title: `Lesson ${i}: Understanding Concept ${i}`,
          description: `This is lesson ${i} for module ${module.title}`,
          module: module._id,
          course: module.course,
          content: `<h1>Lesson ${i}</h1><p>This is the content for lesson ${i}. It includes detailed explanations and examples.</p>`,
          order: i,
          duration: 10 + Math.floor(Math.random() * 20),
          isPublished: true
        };
        
        lessons.push(lesson);
      }
    }
    
    const createdLessons = await Lesson.insertMany(lessons);
    console.log(`Created ${createdLessons.length} test lessons`);
    
    return { 
      courses: createdCourses, 
      modules: createdModules, 
      lessons: createdLessons 
    };
  } catch (error) {
    console.error('Error seeding courses:', error);
    throw error;
  }
}

module.exports = seedCourses;
