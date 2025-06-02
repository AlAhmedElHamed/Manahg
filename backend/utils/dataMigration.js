/**
 * Data Migration Utilities
 * Provides functions for migrating data between different structures
 */

const mongoose = require('mongoose');
const School = require('../models/school.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const logger = require('./logger');

/**
 * Migrate users to school structure
 * @param {Object} options - Migration options
 * @returns {Object} - Migration results
 */
exports.migrateUsersToSchoolStructure = async (options = {}) => {
  const { 
    defaultSchoolId = null, 
    batchSize = 100, 
    dryRun = false,
    roleMapping = {} 
  } = options;
  
  try {
    // Validate defaultSchoolId if provided
    if (defaultSchoolId) {
      const school = await School.findById(defaultSchoolId);
      if (!school) {
        throw new Error(`Default school with ID ${defaultSchoolId} not found`);
      }
    }
    
    // Find users without a school
    const totalUsers = await User.countDocuments({ school: { $exists: false } });
    
    if (totalUsers === 0) {
      return {
        status: 'success',
        message: 'No users found that need migration',
        migrated: 0,
        total: 0
      };
    }
    
    // Calculate number of batches
    const batches = Math.ceil(totalUsers / batchSize);
    
    // Initialize results
    const results = {
      status: 'success',
      migrated: 0,
      failed: 0,
      total: totalUsers,
      errors: [],
      dryRun
    };
    
    // Process users in batches
    for (let batch = 0; batch < batches; batch++) {
      // Get users for this batch
      const users = await User.find({ school: { $exists: false } })
        .limit(batchSize)
        .skip(batch * batchSize);
      
      // Process each user
      for (const user of users) {
        try {
          // Determine school for user
          let schoolId = defaultSchoolId;
          
          // If no default school, create a new school for the user
          if (!schoolId && !dryRun) {
            const newSchool = await School.create({
              name: `${user.firstName}'s School`,
              status: 'active',
              admins: [user._id]
            });
            
            schoolId = newSchool._id;
          }
          
          // Map role if needed
          if (roleMapping[user.role]) {
            user.role = roleMapping[user.role];
          }
          
          // Update user with school
          if (!dryRun) {
            user.school = schoolId;
            await user.save();
          }
          
          results.migrated++;
          
          // Log migration
          logger.logger.info(`User migrated to school structure: ${user._id}`, {
            userId: user._id,
            schoolId,
            dryRun
          });
        } catch (error) {
          results.failed++;
          results.errors.push({
            userId: user._id,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'migrateUsersToSchoolStructure',
            userId: user._id
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'migrateUsersToSchoolStructure'
    });
    
    throw error;
  }
};

/**
 * Migrate courses to school structure
 * @param {Object} options - Migration options
 * @returns {Object} - Migration results
 */
exports.migrateCoursesToSchoolStructure = async (options = {}) => {
  const { 
    defaultSchoolId = null, 
    batchSize = 50, 
    dryRun = false,
    userSchoolMap = {}
  } = options;
  
  try {
    // Validate defaultSchoolId if provided
    if (defaultSchoolId) {
      const school = await School.findById(defaultSchoolId);
      if (!school) {
        throw new Error(`Default school with ID ${defaultSchoolId} not found`);
      }
    }
    
    // Find courses without a school
    const totalCourses = await Course.countDocuments({ school: { $exists: false } });
    
    if (totalCourses === 0) {
      return {
        status: 'success',
        message: 'No courses found that need migration',
        migrated: 0,
        total: 0
      };
    }
    
    // Calculate number of batches
    const batches = Math.ceil(totalCourses / batchSize);
    
    // Initialize results
    const results = {
      status: 'success',
      migrated: 0,
      failed: 0,
      total: totalCourses,
      errors: [],
      dryRun
    };
    
    // Process courses in batches
    for (let batch = 0; batch < batches; batch++) {
      // Get courses for this batch
      const courses = await Course.find({ school: { $exists: false } })
        .limit(batchSize)
        .skip(batch * batchSize);
      
      // Process each course
      for (const course of courses) {
        try {
          // Determine school for course based on instructor
          let schoolId = defaultSchoolId;
          
          if (course.instructors && course.instructors.length > 0) {
            const instructorId = course.instructors[0];
            
            // Check if we have a cached school for this instructor
            if (userSchoolMap[instructorId]) {
              schoolId = userSchoolMap[instructorId];
            } else {
              // Look up instructor's school
              const instructor = await User.findById(instructorId);
              if (instructor && instructor.school) {
                schoolId = instructor.school;
                userSchoolMap[instructorId] = schoolId;
              }
            }
          }
          
          // Update course with school
          if (!dryRun) {
            course.school = schoolId;
            await course.save();
          }
          
          results.migrated++;
          
          // Log migration
          logger.logger.info(`Course migrated to school structure: ${course._id}`, {
            courseId: course._id,
            schoolId,
            dryRun
          });
        } catch (error) {
          results.failed++;
          results.errors.push({
            courseId: course._id,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'migrateCoursesToSchoolStructure',
            courseId: course._id
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'migrateCoursesToSchoolStructure'
    });
    
    throw error;
  }
};

/**
 * Batch update school data
 * @param {Object} options - Batch update options
 * @returns {Object} - Update results
 */
exports.batchUpdateSchoolData = async (options = {}) => {
  const { 
    schoolId, 
    updates = {}, 
    batchSize = 100, 
    dryRun = false,
    collections = ['users', 'courses', 'enrollments']
  } = options;
  
  try {
    // Validate schoolId
    const school = await School.findById(schoolId);
    if (!school) {
      throw new Error(`School with ID ${schoolId} not found`);
    }
    
    // Initialize results
    const results = {
      status: 'success',
      updated: {
        users: 0,
        courses: 0,
        enrollments: 0
      },
      failed: {
        users: 0,
        courses: 0,
        enrollments: 0
      },
      errors: [],
      dryRun
    };
    
    // Process each collection
    for (const collection of collections) {
      let model;
      let query = { school: schoolId };
      let updateData = {};
      
      // Determine model and update data based on collection
      switch (collection) {
        case 'users':
          model = User;
          updateData = updates.users || {};
          break;
        case 'courses':
          model = Course;
          updateData = updates.courses || {};
          break;
        case 'enrollments':
          model = Enrollment;
          // For enrollments, we need to find enrollments for courses in the school
          if (collection === 'enrollments') {
            const schoolCourses = await Course.find({ school: schoolId }, '_id');
            const courseIds = schoolCourses.map(course => course._id);
            query = { course: { $in: courseIds } };
          }
          updateData = updates.enrollments || {};
          break;
        default:
          continue;
      }
      
      // Skip if no updates for this collection
      if (Object.keys(updateData).length === 0) {
        continue;
      }
      
      // Count total documents
      const totalDocuments = await model.countDocuments(query);
      
      // Calculate number of batches
      const batches = Math.ceil(totalDocuments / batchSize);
      
      // Process documents in batches
      for (let batch = 0; batch < batches; batch++) {
        try {
          // Update documents in this batch
          if (!dryRun) {
            const updateResult = await model.updateMany(
              query,
              { $set: updateData },
              { 
                multi: true,
                skip: batch * batchSize,
                limit: batchSize
              }
            );
            
            results.updated[collection] += updateResult.nModified;
          } else {
            // For dry run, just count the documents
            const documentsInBatch = await model.countDocuments(query)
              .skip(batch * batchSize)
              .limit(batchSize);
            
            results.updated[collection] += documentsInBatch;
          }
          
          // Log batch update
          logger.logger.info(`Batch update for ${collection} in school ${schoolId}`, {
            schoolId,
            collection,
            batch,
            updateData,
            dryRun
          });
        } catch (error) {
          results.failed[collection] += batchSize;
          results.errors.push({
            collection,
            batch,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'batchUpdateSchoolData',
            schoolId,
            collection,
            batch
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'batchUpdateSchoolData',
      schoolId
    });
    
    throw error;
  }
};

/**
 * Migrate enrollments to new structure
 * @param {Object} options - Migration options
 * @returns {Object} - Migration results
 */
exports.migrateEnrollments = async (options = {}) => {
  const { 
    batchSize = 100, 
    dryRun = false,
    updateSchema = false
  } = options;
  
  try {
    // Find enrollments to migrate
    const query = updateSchema 
      ? { newSchema: { $ne: true } } 
      : { school: { $exists: false } };
    
    const totalEnrollments = await Enrollment.countDocuments(query);
    
    if (totalEnrollments === 0) {
      return {
        status: 'success',
        message: 'No enrollments found that need migration',
        migrated: 0,
        total: 0
      };
    }
    
    // Calculate number of batches
    const batches = Math.ceil(totalEnrollments / batchSize);
    
    // Initialize results
    const results = {
      status: 'success',
      migrated: 0,
      failed: 0,
      total: totalEnrollments,
      errors: [],
      dryRun
    };
    
    // Process enrollments in batches
    for (let batch = 0; batch < batches; batch++) {
      // Get enrollments for this batch
      const enrollments = await Enrollment.find(query)
        .limit(batchSize)
        .skip(batch * batchSize)
        .populate('course', 'school');
      
      // Process each enrollment
      for (const enrollment of enrollments) {
        try {
          // Skip if course doesn't have a school
          if (!enrollment.course || !enrollment.course.school) {
            results.failed++;
            results.errors.push({
              enrollmentId: enrollment._id,
              error: 'Course does not have a school'
            });
            continue;
          }
          
          // Update enrollment
          if (!dryRun) {
            if (updateSchema) {
              // Update to new schema
              enrollment.newSchema = true;
              
              // Add any new fields required by the new schema
              // ...
            } else {
              // Add school reference
              enrollment.school = enrollment.course.school;
            }
            
            await enrollment.save();
          }
          
          results.migrated++;
          
          // Log migration
          logger.logger.info(`Enrollment migrated: ${enrollment._id}`, {
            enrollmentId: enrollment._id,
            courseId: enrollment.course._id,
            schoolId: enrollment.course.school,
            dryRun
          });
        } catch (error) {
          results.failed++;
          results.errors.push({
            enrollmentId: enrollment._id,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'migrateEnrollments',
            enrollmentId: enrollment._id
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'migrateEnrollments'
    });
    
    throw error;
  }
};

/**
 * Validate data integrity across collections
 * @param {Object} options - Validation options
 * @returns {Object} - Validation results
 */
exports.validateDataIntegrity = async (options = {}) => {
  const { 
    schoolId = null,
    validateAll = true,
    collections = ['users', 'courses', 'enrollments']
  } = options;
  
  try {
    // Initialize results
    const results = {
      status: 'success',
      valid: true,
      issues: {
        users: [],
        courses: [],
        enrollments: []
      },
      counts: {
        users: 0,
        courses: 0,
        enrollments: 0
      }
    };
    
    // Build query based on schoolId
    const query = schoolId ? { school: schoolId } : {};
    
    // Validate users
    if (collections.includes('users')) {
      const users = await User.find(schoolId ? query : {});
      results.counts.users = users.length;
      
      for (const user of users) {
        // Check if user has a school
        if (!user.school && validateAll) {
          results.valid = false;
          results.issues.users.push({
            userId: user._id,
            issue: 'Missing school reference'
          });
        }
        
        // Check if user's school exists
        if (user.school) {
          const school = await School.findById(user.school);
          if (!school) {
            results.valid = false;
            results.issues.users.push({
              userId: user._id,
              issue: `Referenced school ${user.school} does not exist`
            });
          }
        }
      }
    }
    
    // Validate courses
    if (collections.includes('courses')) {
      const courses = await Course.find(schoolId ? query : {});
      results.counts.courses = courses.length;
      
      for (const course of courses) {
        // Check if course has a school
        if (!course.school && validateAll) {
          results.valid = false;
          results.issues.courses.push({
            courseId: course._id,
            issue: 'Missing school reference'
          });
        }
        
        // Check if course's school exists
        if (course.school) {
          const school = await School.findById(course.school);
          if (!school) {
            results.valid = false;
            results.issues.courses.push({
              courseId: course._id,
              issue: `Referenced school ${course.school} does not exist`
            });
          }
        }
        
        // Check if instructors exist
        if (course.instructors && course.instructors.length > 0) {
          for (const instructorId of course.instructors) {
            const instructor = await User.findById(instructorId);
            if (!instructor) {
              results.valid = false;
              results.issues.courses.push({
                courseId: course._id,
                issue: `Referenced instructor ${instructorId} does not exist`
              });
            }
          }
        }
      }
    }
    
    // Validate enrollments
    if (collections.includes('enrollments')) {
      // For enrollments, we need to find enrollments for courses in the school
      let enrollmentQuery = {};
      
      if (schoolId) {
        const schoolCourses = await Course.find({ school: schoolId }, '_id');
        const courseIds = schoolCourses.map(course => course._id);
        enrollmentQuery = { course: { $in: courseIds } };
      }
      
      const enrollments = await Enrollment.find(enrollmentQuery);
      results.counts.enrollments = enrollments.length;
      
      for (const enrollment of enrollments) {
        // Check if enrollment has a course
        if (!enrollment.course) {
          results.valid = false;
          results.issues.enrollments.push({
            enrollmentId: enrollment._id,
            issue: 'Missing course reference'
          });
          continue;
        }
        
        // Check if enrollment's course exists
        const course = await Course.findById(enrollment.course);
        if (!course) {
          results.valid = false;
          results.issues.enrollments.push({
            enrollmentId: enrollment._id,
            issue: `Referenced course ${enrollment.course} does not exist`
          });
        }
        
        // Check if enrollment has a student
        if (!enrollment.student) {
          results.valid = false;
          results.issues.enrollments.push({
            enrollmentId: enrollment._id,
            issue: 'Missing student reference'
          });
          continue;
        }
        
        // Check if enrollment's student exists
        const student = await User.findById(enrollment.student);
        if (!student) {
          results.valid = false;
          results.issues.enrollments.push({
            enrollmentId: enrollment._id,
            issue: `Referenced student ${enrollment.student} does not exist`
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'validateDataIntegrity',
      schoolId
    });
    
    throw error;
  }
};

// Export all utility functions
module.exports = exports;
