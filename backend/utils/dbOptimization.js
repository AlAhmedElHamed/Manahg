/**
 * Database Optimization Utilities
 * Provides functions for optimizing database performance
 */

const mongoose = require('mongoose');
const School = require('../models/school.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const SchoolSubscription = require('../models/schoolSubscription.model');

/**
 * Analyze query performance
 * @param {Object} model - Mongoose model
 * @param {Object} query - Query to analyze
 * @param {Object} options - Query options
 * @returns {Object} - Query execution plan
 */
exports.analyzeQuery = async (model, query, options = {}) => {
  try {
    // Execute explain on the query
    const explanation = await model.find(query, null, options).explain('executionStats');
    
    // Extract relevant performance metrics
    const executionStats = explanation.executionStats;
    const queryPlanner = explanation.queryPlanner;
    
    // Calculate index usage
    const indexesUsed = queryPlanner.winningPlan.inputStage.indexName ? 1 : 0;
    const totalIndexes = Object.keys(model.schema.indexes()).length;
    
    return {
      executionTimeMillis: executionStats.executionTimeMillis,
      totalDocsExamined: executionStats.totalDocsExamined,
      totalKeysExamined: executionStats.totalKeysExamined,
      indexesUsed,
      totalIndexes,
      isIndexUsed: indexesUsed > 0,
      winningPlan: queryPlanner.winningPlan,
      rejectedPlans: queryPlanner.rejectedPlans
    };
  } catch (error) {
    console.error('Error analyzing query:', error);
    throw error;
  }
};

/**
 * Analyze collection indexes
 * @param {Object} model - Mongoose model
 * @returns {Object} - Index analysis
 */
exports.analyzeIndexes = async (model) => {
  try {
    // Get collection name
    const collectionName = model.collection.name;
    
    // Get indexes
    const indexes = await model.collection.indexes();
    
    // Get collection stats
    const stats = await model.collection.stats();
    
    // Calculate index size ratio
    const indexSizeBytes = stats.totalIndexSize;
    const documentSizeBytes = stats.size;
    const indexToDocumentRatio = indexSizeBytes / documentSizeBytes;
    
    return {
      collectionName,
      documentCount: stats.count,
      documentSizeBytes,
      indexCount: indexes.length,
      indexSizeBytes,
      indexToDocumentRatio,
      indexes,
      recommendations: generateIndexRecommendations(indexes, stats)
    };
  } catch (error) {
    console.error('Error analyzing indexes:', error);
    throw error;
  }
};

/**
 * Generate index recommendations
 * @param {Array} indexes - Collection indexes
 * @param {Object} stats - Collection stats
 * @returns {Array} - Recommendations
 */
const generateIndexRecommendations = (indexes, stats) => {
  const recommendations = [];
  
  // Check for unused indexes
  if (indexes.length > 5 && stats.count < 1000) {
    recommendations.push({
      type: 'warning',
      message: 'Too many indexes for a small collection. Consider removing unused indexes.'
    });
  }
  
  // Check for large index size ratio
  if (stats.totalIndexSize / stats.size > 0.5) {
    recommendations.push({
      type: 'warning',
      message: 'Index size is more than 50% of document size. Consider optimizing indexes.'
    });
  }
  
  // Check for duplicate indexes
  const indexKeys = indexes.map(index => Object.keys(index.key).sort().join(','));
  const duplicateKeys = indexKeys.filter((key, index) => indexKeys.indexOf(key) !== index);
  
  if (duplicateKeys.length > 0) {
    recommendations.push({
      type: 'error',
      message: 'Duplicate indexes detected. Remove duplicate indexes to improve performance.',
      duplicateKeys
    });
  }
  
  return recommendations;
};

/**
 * Create optimized indexes for school queries
 * @returns {Object} - Index creation results
 */
exports.createOptimizedSchoolIndexes = async () => {
  try {
    const results = {
      created: [],
      existing: [],
      errors: []
    };
    
    // School model indexes
    try {
      // Compound index for school queries by name and status
      const schoolNameStatusIndex = await School.collection.createIndex(
        { name: 1, status: 1 },
        { background: true, name: 'name_status_idx' }
      );
      
      if (schoolNameStatusIndex) {
        results.created.push('School: name_status_idx');
      } else {
        results.existing.push('School: name_status_idx');
      }
      
      // Index for school admins
      const schoolAdminsIndex = await School.collection.createIndex(
        { admins: 1 },
        { background: true, name: 'admins_idx' }
      );
      
      if (schoolAdminsIndex) {
        results.created.push('School: admins_idx');
      } else {
        results.existing.push('School: admins_idx');
      }
    } catch (error) {
      results.errors.push(`School indexes: ${error.message}`);
    }
    
    // User model indexes
    try {
      // Compound index for user queries by school and role
      const userSchoolRoleIndex = await User.collection.createIndex(
        { school: 1, role: 1 },
        { background: true, name: 'school_role_idx' }
      );
      
      if (userSchoolRoleIndex) {
        results.created.push('User: school_role_idx');
      } else {
        results.existing.push('User: school_role_idx');
      }
      
      // Index for user email
      const userEmailIndex = await User.collection.createIndex(
        { email: 1 },
        { background: true, unique: true, name: 'email_idx' }
      );
      
      if (userEmailIndex) {
        results.created.push('User: email_idx');
      } else {
        results.existing.push('User: email_idx');
      }
    } catch (error) {
      results.errors.push(`User indexes: ${error.message}`);
    }
    
    // Course model indexes
    try {
      // Compound index for course queries by school and status
      const courseSchoolStatusIndex = await Course.collection.createIndex(
        { school: 1, status: 1 },
        { background: true, name: 'school_status_idx' }
      );
      
      if (courseSchoolStatusIndex) {
        results.created.push('Course: school_status_idx');
      } else {
        results.existing.push('Course: school_status_idx');
      }
      
      // Index for course instructors
      const courseInstructorsIndex = await Course.collection.createIndex(
        { instructors: 1 },
        { background: true, name: 'instructors_idx' }
      );
      
      if (courseInstructorsIndex) {
        results.created.push('Course: instructors_idx');
      } else {
        results.existing.push('Course: instructors_idx');
      }
    } catch (error) {
      results.errors.push(`Course indexes: ${error.message}`);
    }
    
    // Enrollment model indexes
    try {
      // Compound index for enrollment queries by course and status
      const enrollmentCourseStatusIndex = await Enrollment.collection.createIndex(
        { course: 1, status: 1 },
        { background: true, name: 'course_status_idx' }
      );
      
      if (enrollmentCourseStatusIndex) {
        results.created.push('Enrollment: course_status_idx');
      } else {
        results.existing.push('Enrollment: course_status_idx');
      }
      
      // Compound index for enrollment queries by student and status
      const enrollmentStudentStatusIndex = await Enrollment.collection.createIndex(
        { student: 1, status: 1 },
        { background: true, name: 'student_status_idx' }
      );
      
      if (enrollmentStudentStatusIndex) {
        results.created.push('Enrollment: student_status_idx');
      } else {
        results.existing.push('Enrollment: student_status_idx');
      }
    } catch (error) {
      results.errors.push(`Enrollment indexes: ${error.message}`);
    }
    
    // SchoolSubscription model indexes
    try {
      // Compound index for subscription queries by school and status
      const subscriptionSchoolStatusIndex = await SchoolSubscription.collection.createIndex(
        { school: 1, status: 1 },
        { background: true, name: 'school_status_idx' }
      );
      
      if (subscriptionSchoolStatusIndex) {
        results.created.push('SchoolSubscription: school_status_idx');
      } else {
        results.existing.push('SchoolSubscription: school_status_idx');
      }
      
      // Index for subscription expiration date
      const subscriptionExpirationIndex = await SchoolSubscription.collection.createIndex(
        { expiresAt: 1 },
        { background: true, name: 'expiration_idx' }
      );
      
      if (subscriptionExpirationIndex) {
        results.created.push('SchoolSubscription: expiration_idx');
      } else {
        results.existing.push('SchoolSubscription: expiration_idx');
      }
    } catch (error) {
      results.errors.push(`SchoolSubscription indexes: ${error.message}`);
    }
    
    return results;
  } catch (error) {
    console.error('Error creating optimized indexes:', error);
    throw error;
  }
};

/**
 * Analyze database for sharding potential
 * @returns {Object} - Sharding analysis
 */
exports.analyzeShardingPotential = async () => {
  try {
    // Get collection stats for all models
    const schoolStats = await School.collection.stats();
    const userStats = await User.collection.stats();
    const courseStats = await Course.collection.stats();
    const enrollmentStats = await Enrollment.collection.stats();
    
    // Calculate total size
    const totalSizeBytes = 
      schoolStats.size + 
      userStats.size + 
      courseStats.size + 
      enrollmentStats.size;
    
    // Calculate percentage of total size for each collection
    const schoolPercentage = (schoolStats.size / totalSizeBytes) * 100;
    const userPercentage = (userStats.size / totalSizeBytes) * 100;
    const coursePercentage = (courseStats.size / totalSizeBytes) * 100;
    const enrollmentPercentage = (enrollmentStats.size / totalSizeBytes) * 100;
    
    // Generate sharding recommendations
    const recommendations = [];
    
    if (totalSizeBytes > 10 * 1024 * 1024 * 1024) { // 10 GB
      recommendations.push({
        type: 'info',
        message: 'Database size exceeds 10 GB. Consider implementing sharding.'
      });
    }
    
    if (userPercentage > 40) {
      recommendations.push({
        type: 'info',
        message: 'User collection accounts for more than 40% of total database size. Consider sharding by user school.'
      });
    }
    
    if (coursePercentage > 40) {
      recommendations.push({
        type: 'info',
        message: 'Course collection accounts for more than 40% of total database size. Consider sharding by course school.'
      });
    }
    
    if (enrollmentPercentage > 40) {
      recommendations.push({
        type: 'info',
        message: 'Enrollment collection accounts for more than 40% of total database size. Consider sharding by enrollment course or student.'
      });
    }
    
    return {
      totalSizeBytes,
      collections: {
        school: {
          sizeBytes: schoolStats.size,
          percentage: schoolPercentage,
          documentCount: schoolStats.count
        },
        user: {
          sizeBytes: userStats.size,
          percentage: userPercentage,
          documentCount: userStats.count
        },
        course: {
          sizeBytes: courseStats.size,
          percentage: coursePercentage,
          documentCount: courseStats.count
        },
        enrollment: {
          sizeBytes: enrollmentStats.size,
          percentage: enrollmentPercentage,
          documentCount: enrollmentStats.count
        }
      },
      recommendations
    };
  } catch (error) {
    console.error('Error analyzing sharding potential:', error);
    throw error;
  }
};

// Export all utility functions
module.exports = exports;
