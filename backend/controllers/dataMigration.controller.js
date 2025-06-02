/**
 * Data Migration Controller
 * Provides endpoints for data migration operations
 */

const dataMigration = require('../utils/dataMigration');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');

/**
 * Migrate users to school structure
 * @route POST /api/data-migration/users-to-school
 * @access Private (Admin)
 */
exports.migrateUsersToSchool = async (req, res) => {
  try {
    const { 
      defaultSchoolId, 
      batchSize, 
      dryRun = false,
      roleMapping = {} 
    } = req.body;
    
    // Log migration start
    logger.logger.info('Starting user migration to school structure', {
      defaultSchoolId,
      batchSize,
      dryRun,
      roleMapping,
      initiatedBy: req.user._id
    });
    
    // Perform migration
    const results = await dataMigration.migrateUsersToSchoolStructure({
      defaultSchoolId,
      batchSize,
      dryRun,
      roleMapping
    });
    
    // Log migration completion
    logger.logger.info('User migration to school structure completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'User migration to school structure completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Migrate courses to school structure
 * @route POST /api/data-migration/courses-to-school
 * @access Private (Admin)
 */
exports.migrateCoursesToSchool = async (req, res) => {
  try {
    const { 
      defaultSchoolId, 
      batchSize, 
      dryRun = false
    } = req.body;
    
    // Log migration start
    logger.logger.info('Starting course migration to school structure', {
      defaultSchoolId,
      batchSize,
      dryRun,
      initiatedBy: req.user._id
    });
    
    // Perform migration
    const results = await dataMigration.migrateCoursesToSchoolStructure({
      defaultSchoolId,
      batchSize,
      dryRun
    });
    
    // Log migration completion
    logger.logger.info('Course migration to school structure completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Course migration to school structure completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Batch update school data
 * @route POST /api/data-migration/batch-update-school
 * @access Private (Admin)
 */
exports.batchUpdateSchool = async (req, res) => {
  try {
    const { 
      schoolId, 
      updates, 
      batchSize, 
      dryRun = false,
      collections = ['users', 'courses', 'enrollments']
    } = req.body;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    if (!updates || Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Updates are required' });
    }
    
    // Log batch update start
    logger.logger.info('Starting batch update for school', {
      schoolId,
      updates,
      collections,
      batchSize,
      dryRun,
      initiatedBy: req.user._id
    });
    
    // Perform batch update
    const results = await dataMigration.batchUpdateSchoolData({
      schoolId,
      updates,
      batchSize,
      dryRun,
      collections
    });
    
    // Log batch update completion
    logger.logger.info('Batch update for school completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Batch update for school completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Migrate enrollments
 * @route POST /api/data-migration/enrollments
 * @access Private (Admin)
 */
exports.migrateEnrollments = async (req, res) => {
  try {
    const { 
      batchSize, 
      dryRun = false,
      updateSchema = false
    } = req.body;
    
    // Log migration start
    logger.logger.info('Starting enrollment migration', {
      batchSize,
      dryRun,
      updateSchema,
      initiatedBy: req.user._id
    });
    
    // Perform migration
    const results = await dataMigration.migrateEnrollments({
      batchSize,
      dryRun,
      updateSchema
    });
    
    // Log migration completion
    logger.logger.info('Enrollment migration completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Enrollment migration completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Validate data integrity
 * @route POST /api/data-migration/validate-integrity
 * @access Private (Admin)
 */
exports.validateDataIntegrity = async (req, res) => {
  try {
    const { 
      schoolId, 
      validateAll = true,
      collections = ['users', 'courses', 'enrollments']
    } = req.body;
    
    // Log validation start
    logger.logger.info('Starting data integrity validation', {
      schoolId,
      validateAll,
      collections,
      initiatedBy: req.user._id
    });
    
    // Perform validation
    const results = await dataMigration.validateDataIntegrity({
      schoolId,
      validateAll,
      collections
    });
    
    // Log validation completion
    logger.logger.info('Data integrity validation completed', {
      valid: results.valid,
      issueCount: {
        users: results.issues.users.length,
        courses: results.issues.courses.length,
        enrollments: results.issues.enrollments.length
      },
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Data integrity validation completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
