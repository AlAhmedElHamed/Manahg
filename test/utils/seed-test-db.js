/**
 * CourseFunnels Test Database Seeder
 * 
 * Creates consistent test data for all test environments.
 * This utility ensures that all tests run against the same baseline data,
 * preventing test flakiness and ensuring reproducible results.
 */

const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Config will be loaded from test-config.js
const config = require('../test-config');

// Import models
const User = require('../../backend/models/user.model');
const School = require('../../backend/models/school.model');
const Course = require('../../backend/models/course.model');
const Enrollment = require('../../backend/models/enrollment.model');
const Notification = require('../../backend/models/notification.model');

// Logger setup
const logger = {
  info: (message) => console.log(`[INFO] ${message}`),
  error: (message) => console.error(`[ERROR] ${message}`),
  success: (message) => console.log(`[SUCCESS] ${message}`),
  warning: (message) => console.warn(`[WARNING] ${message}`)
};

// Seed data storage
const seedData = {
  users: {
    admin: null,
    schoolAdmins: [],
    teachers: [],
    students: []
  },
  schools: [],
  courses: [],
  enrollments: [],
  notifications: []
};

/**
 * Connect to the test database
 */
const connectToDatabase = async () => {
  try {
    const env = process.env.NODE_ENV || 'development';
    const dbUri = config.environments[env].dbUri;
    
    logger.info(`Connecting to database: ${dbUri}`);
    
    await mongoose.connect(dbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    logger.success('Connected to database successfully');
  } catch (error) {
    logger.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Clear all existing data from the database
 */
const clearDatabase = async () => {
  try {
    logger.info('Clearing existing data from database...');
    
    await Promise.all([
      User.deleteMany({}),
      School.deleteMany({}),
      Course.deleteMany({}),
      Enrollment.deleteMany({}),
      Notification.deleteMany({})
    ]);
    
    logger.success('Database cleared successfully');
  } catch (error) {
    logger.error(`Failed to clear database: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create admin user
 */
const createAdminUser = async () => {
  try {
    logger.info('Creating admin user...');
    
    const hashedPassword = await bcrypt.hash(config.testUsers.admin.password, 10);
    
    const admin = new User({
      email: config.testUsers.admin.email,
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await admin.save();
    seedData.users.admin = admin;
    
    logger.success(`Admin user created: ${admin.email}`);
  } catch (error) {
    logger.error(`Failed to create admin user: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create schools
 */
const createSchools = async () => {
  try {
    logger.info(`Creating ${config.seedData.schoolCount} schools...`);
    
    for (let i = 0; i < config.seedData.schoolCount; i++) {
      const school = new School({
        name: `Test School ${i + 1}`,
        description: faker.lorem.paragraph(),
        contactEmail: faker.internet.email(),
        website: faker.internet.url(),
        createdBy: seedData.users.admin._id,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await school.save();
      seedData.schools.push(school);
      
      logger.info(`Created school: ${school.name}`);
    }
    
    logger.success(`Created ${seedData.schools.length} schools`);
  } catch (error) {
    logger.error(`Failed to create schools: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create school admin users
 */
const createSchoolAdmins = async () => {
  try {
    logger.info('Creating school admin users...');
    
    for (const school of seedData.schools) {
      const hashedPassword = await bcrypt.hash(config.testUsers.schoolAdmin.password, 10);
      
      const schoolAdmin = new User({
        email: `school-admin-${school._id}@test.com`,
        password: hashedPassword,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        role: 'schoolAdmin',
        school: school._id,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await schoolAdmin.save();
      seedData.users.schoolAdmins.push(schoolAdmin);
      
      logger.info(`Created school admin: ${schoolAdmin.email} for school: ${school.name}`);
    }
    
    logger.success(`Created ${seedData.users.schoolAdmins.length} school admins`);
  } catch (error) {
    logger.error(`Failed to create school admins: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create teacher users
 */
const createTeachers = async () => {
  try {
    logger.info('Creating teacher users...');
    
    for (const school of seedData.schools) {
      for (let i = 0; i < config.seedData.teachersPerSchool; i++) {
        const hashedPassword = await bcrypt.hash(config.testUsers.teacher.password, 10);
        
        const teacher = new User({
          email: `teacher-${school._id}-${i}@test.com`,
          password: hashedPassword,
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          role: 'teacher',
          school: school._id,
          isEmailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        await teacher.save();
        seedData.users.teachers.push(teacher);
        
        logger.info(`Created teacher: ${teacher.email} for school: ${school.name}`);
      }
    }
    
    logger.success(`Created ${seedData.users.teachers.length} teachers`);
  } catch (error) {
    logger.error(`Failed to create teachers: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create student users
 */
const createStudents = async () => {
  try {
    logger.info('Creating student users...');
    
    for (const school of seedData.schools) {
      for (let i = 0; i < config.seedData.studentsPerSchool; i++) {
        const hashedPassword = await bcrypt.hash(config.testUsers.student.password, 10);
        
        const student = new User({
          email: `student-${school._id}-${i}@test.com`,
          password: hashedPassword,
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          role: 'student',
          school: school._id,
          isEmailVerified: true,
          deviceSettings: {
            pushNotificationsEnabled: true,
            deviceToken: faker.string.alphanumeric(64)
          },
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        await student.save();
        seedData.users.students.push(student);
        
        logger.info(`Created student: ${student.email} for school: ${school.name}`);
      }
    }
    
    logger.success(`Created ${seedData.users.students.length} students`);
  } catch (error) {
    logger.error(`Failed to create students: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create courses
 */
const createCourses = async () => {
  try {
    logger.info('Creating courses...');
    
    for (const school of seedData.schools) {
      const schoolTeachers = seedData.users.teachers.filter(teacher => 
        teacher.school.toString() === school._id.toString()
      );
      
      for (let i = 0; i < config.seedData.coursesPerSchool; i++) {
        const teacher = schoolTeachers[i % schoolTeachers.length];
        
        const course = new Course({
          title: `Test Course ${i + 1} - ${school.name}`,
          description: faker.lorem.paragraph(),
          school: school._id,
          teacher: teacher._id,
          price: faker.commerce.price({ min: 0, max: 100 }),
          duration: faker.number.int({ min: 1, max: 12 }) + ' weeks',
          isPublished: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        await course.save();
        seedData.courses.push(course);
        
        logger.info(`Created course: ${course.title} for school: ${school.name}`);
      }
    }
    
    logger.success(`Created ${seedData.courses.length} courses`);
  } catch (error) {
    logger.error(`Failed to create courses: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create enrollments
 */
const createEnrollments = async () => {
  try {
    logger.info('Creating enrollments...');
    
    for (const student of seedData.users.students) {
      // Get courses for the student's school
      const schoolCourses = seedData.courses.filter(course => 
        course.school.toString() === student.school.toString()
      );
      
      // Enroll student in random courses
      const coursesToEnroll = faker.helpers.arrayElements(
        schoolCourses, 
        Math.min(config.seedData.enrollmentsPerStudent, schoolCourses.length)
      );
      
      for (const course of coursesToEnroll) {
        const enrollment = new Enrollment({
          student: student._id,
          course: course._id,
          enrollmentDate: faker.date.past(),
          status: faker.helpers.arrayElement(['active', 'completed', 'paused']),
          progress: faker.number.float({ min: 0, max: 100, precision: 2 }),
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        await enrollment.save();
        seedData.enrollments.push(enrollment);
        
        logger.info(`Created enrollment for student: ${student.email} in course: ${course.title}`);
      }
    }
    
    logger.success(`Created ${seedData.enrollments.length} enrollments`);
  } catch (error) {
    logger.error(`Failed to create enrollments: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Create notifications
 */
const createNotifications = async () => {
  try {
    logger.info('Creating notifications...');
    
    // Create notifications for each student
    for (const student of seedData.users.students) {
      // Create 5 notifications per student
      for (let i = 0; i < 5; i++) {
        const notification = new Notification({
          recipient: student._id,
          title: faker.helpers.arrayElement([
            'New course available',
            'Assignment reminder',
            'Course update',
            'New message',
            'Upcoming deadline'
          ]),
          message: faker.lorem.sentence(),
          isRead: faker.datatype.boolean(),
          type: faker.helpers.arrayElement(['info', 'warning', 'success', 'error']),
          createdAt: faker.date.recent(),
          updatedAt: new Date()
        });
        
        await notification.save();
        seedData.notifications.push(notification);
      }
      
      logger.info(`Created notifications for student: ${student.email}`);
    }
    
    logger.success(`Created ${seedData.notifications.length} notifications`);
  } catch (error) {
    logger.error(`Failed to create notifications: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Save seed data to a JSON file for reference
 */
const saveSeedDataToFile = async () => {
  try {
    // Create directory if it doesn't exist
    const seedDataDir = path.join(config.logsDir, 'seed-data');
    if (!fs.existsSync(seedDataDir)) {
      fs.mkdirSync(seedDataDir, { recursive: true });
    }
    
    // Simplify the data to avoid circular references
    const simplifiedData = {
      adminId: seedData.users.admin._id.toString(),
      schoolAdminIds: seedData.users.schoolAdmins.map(admin => admin._id.toString()),
      teacherIds: seedData.users.teachers.map(teacher => teacher._id.toString()),
      studentIds: seedData.users.students.map(student => student._id.toString()),
      schoolIds: seedData.schools.map(school => school._id.toString()),
      courseIds: seedData.courses.map(course => course._id.toString()),
      enrollmentIds: seedData.enrollments.map(enrollment => enrollment._id.toString()),
      notificationIds: seedData.notifications.map(notification => notification._id.toString()),
      testCredentials: {
        admin: config.testUsers.admin,
        schoolAdmin: {
          email: seedData.users.schoolAdmins[0].email,
          password: config.testUsers.schoolAdmin.password
        },
        teacher: {
          email: seedData.users.teachers[0].email,
          password: config.testUsers.teacher.password
        },
        student: {
          email: seedData.users.students[0].email,
          password: config.testUsers.student.password
        }
      },
      schoolMapping: seedData.schools.map(school => ({
        id: school._id.toString(),
        name: school.name,
        admins: seedData.users.schoolAdmins
          .filter(admin => admin.school.toString() === school._id.toString())
          .map(admin => ({ id: admin._id.toString(), email: admin.email })),
        teachers: seedData.users.teachers
          .filter(teacher => teacher.school.toString() === school._id.toString())
          .map(teacher => ({ id: teacher._id.toString(), email: teacher.email })),
        students: seedData.users.students
          .filter(student => student.school.toString() === school._id.toString())
          .map(student => ({ id: student._id.toString(), email: student.email })),
        courses: seedData.courses
          .filter(course => course.school.toString() === school._id.toString())
          .map(course => ({ id: course._id.toString(), title: course.title }))
      }))
    };
    
    // Write to file
    const filePath = path.join(seedDataDir, `seed-data-${Date.now()}.json`);
    fs.writeFileSync(filePath, JSON.stringify(simplifiedData, null, 2));
    
    logger.success(`Seed data saved to: ${filePath}`);
  } catch (error) {
    logger.error(`Failed to save seed data: ${error.message}`);
  }
};

/**
 * Main function to seed the database
 */
const seedDatabase = async () => {
  try {
    logger.info('Starting database seeding...');
    
    // Connect to database
    await connectToDatabase();
    
    // Clear existing data
    await clearDatabase();
    
    // Create users and data
    await createAdminUser();
    await createSchools();
    await createSchoolAdmins();
    await createTeachers();
    await createStudents();
    await createCourses();
    await createEnrollments();
    await createNotifications();
    
    // Save seed data to file
    await saveSeedDataToFile();
    
    logger.success('Database seeding completed successfully');
    
    // Disconnect from database
    await mongoose.disconnect();
    logger.info('Disconnected from database');
    
    return seedData;
  } catch (error) {
    logger.error(`Database seeding failed: ${error.message}`);
    
    // Disconnect from database
    try {
      await mongoose.disconnect();
      logger.info('Disconnected from database');
    } catch (err) {
      logger.error(`Failed to disconnect from database: ${err.message}`);
    }
    
    process.exit(1);
  }
};

// Export functions for use in tests
module.exports = {
  seedDatabase,
  connectToDatabase,
  clearDatabase,
  disconnectDatabase: async () => {
    await mongoose.disconnect();
    logger.info('Disconnected from database');
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedDatabase();
}
