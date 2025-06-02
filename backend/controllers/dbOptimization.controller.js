/**
 * Database Optimization Controller
 * Provides endpoints for database performance management
 */

const dbOptimization = require('../utils/dbOptimization');
const { errorHandler } = require('../utils/errorHandler');
const School = require('../models/school.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const SchoolSubscription = require('../models/schoolSubscription.model');

/**
 * Create optimized indexes for school queries
 * @route POST /api/db-optimization/indexes
 * @access Private (Admin)
 */
exports.createOptimizedIndexes = async (req, res) => {
  try {
    // Create optimized indexes
    const results = await dbOptimization.createOptimizedSchoolIndexes();
    
    return res.status(200).json({
      message: 'Optimized indexes created successfully',
      results,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Analyze query performance
 * @route POST /api/db-optimization/analyze-query
 * @access Private (Admin)
 */
exports.analyzeQueryPerformance = async (req, res) => {
  try {
    const { modelName, query, options } = req.body;
    
    // Validate model name
    let model;
    switch (modelName.toLowerCase()) {
      case 'school':
        model = School;
        break;
      case 'user':
        model = User;
        break;
      case 'course':
        model = Course;
        break;
      case 'enrollment':
        model = Enrollment;
        break;
      case 'schoolsubscription':
        model = SchoolSubscription;
        break;
      default:
        return res.status(400).json({ message: 'Invalid model name' });
    }
    
    // Analyze query performance
    const analysis = await dbOptimization.analyzeQuery(model, query, options);
    
    return res.status(200).json({
      message: 'Query performance analyzed successfully',
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Analyze collection indexes
 * @route GET /api/db-optimization/analyze-indexes/:modelName
 * @access Private (Admin)
 */
exports.analyzeCollectionIndexes = async (req, res) => {
  try {
    const { modelName } = req.params;
    
    // Validate model name
    let model;
    switch (modelName.toLowerCase()) {
      case 'school':
        model = School;
        break;
      case 'user':
        model = User;
        break;
      case 'course':
        model = Course;
        break;
      case 'enrollment':
        model = Enrollment;
        break;
      case 'schoolsubscription':
        model = SchoolSubscription;
        break;
      default:
        return res.status(400).json({ message: 'Invalid model name' });
    }
    
    // Analyze collection indexes
    const analysis = await dbOptimization.analyzeIndexes(model);
    
    return res.status(200).json({
      message: 'Collection indexes analyzed successfully',
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Analyze sharding potential
 * @route GET /api/db-optimization/analyze-sharding
 * @access Private (Admin)
 */
exports.analyzeShardingPotential = async (req, res) => {
  try {
    // Analyze sharding potential
    const analysis = await dbOptimization.analyzeShardingPotential();
    
    return res.status(200).json({
      message: 'Sharding potential analyzed successfully',
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Run common queries with explain plan
 * @route GET /api/db-optimization/common-queries
 * @access Private (Admin)
 */
exports.analyzeCommonQueries = async (req, res) => {
  try {
    const results = [];
    
    // Analyze common school queries
    const schoolQuery = { status: 'active' };
    const schoolAnalysis = await dbOptimization.analyzeQuery(School, schoolQuery);
    results.push({
      model: 'School',
      query: schoolQuery,
      analysis: schoolAnalysis
    });
    
    // Analyze common user queries
    const userQuery = { role: 'teacher' };
    const userAnalysis = await dbOptimization.analyzeQuery(User, userQuery);
    results.push({
      model: 'User',
      query: userQuery,
      analysis: userAnalysis
    });
    
    // Analyze common course queries
    const courseQuery = { status: 'published' };
    const courseAnalysis = await dbOptimization.analyzeQuery(Course, courseQuery);
    results.push({
      model: 'Course',
      query: courseQuery,
      analysis: courseAnalysis
    });
    
    // Analyze common enrollment queries
    const enrollmentQuery = { status: 'active' };
    const enrollmentAnalysis = await dbOptimization.analyzeQuery(Enrollment, enrollmentQuery);
    results.push({
      model: 'Enrollment',
      query: enrollmentQuery,
      analysis: enrollmentAnalysis
    });
    
    return res.status(200).json({
      message: 'Common queries analyzed successfully',
      results,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
