/**
 * Historical Data Migration Utilities
 * Provides functions for migrating historical data
 */

const mongoose = require('mongoose');
const School = require('../models/school.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const logger = require('./logger');

/**
 * Migrate legacy data to new schema
 * @param {Object} options - Migration options
 * @returns {Object} - Migration results
 */
exports.migrateLegacyData = async (options = {}) => {
  const { 
    collection, 
    batchSize = 100, 
    dryRun = false,
    transformFunction = null
  } = options;
  
  try {
    // Validate collection
    let model;
    let query = { migrated: { $ne: true } };
    
    switch (collection.toLowerCase()) {
      case 'schools':
        model = School;
        break;
      case 'users':
        model = User;
        break;
      case 'courses':
        model = Course;
        break;
      case 'enrollments':
        model = Enrollment;
        break;
      default:
        throw new Error(`Invalid collection: ${collection}`);
    }
    
    // Count total documents to migrate
    const totalDocuments = await model.countDocuments(query);
    
    if (totalDocuments === 0) {
      return {
        status: 'success',
        message: `No ${collection} found that need migration`,
        migrated: 0,
        total: 0
      };
    }
    
    // Calculate number of batches
    const batches = Math.ceil(totalDocuments / batchSize);
    
    // Initialize results
    const results = {
      status: 'success',
      migrated: 0,
      failed: 0,
      total: totalDocuments,
      errors: [],
      dryRun
    };
    
    // Process documents in batches
    for (let batch = 0; batch < batches; batch++) {
      // Get documents for this batch
      const documents = await model.find(query)
        .limit(batchSize)
        .skip(batch * batchSize);
      
      // Process each document
      for (const document of documents) {
        try {
          // Transform document if transform function provided
          if (transformFunction && typeof transformFunction === 'function') {
            const transformedData = transformFunction(document);
            
            // Update document with transformed data
            if (!dryRun) {
              Object.keys(transformedData).forEach(key => {
                document[key] = transformedData[key];
              });
              
              // Mark as migrated
              document.migrated = true;
              
              // Save document
              await document.save();
            }
          } else {
            // Mark as migrated
            if (!dryRun) {
              document.migrated = true;
              await document.save();
            }
          }
          
          results.migrated++;
          
          // Log migration
          logger.logger.info(`${collection} document migrated: ${document._id}`, {
            documentId: document._id,
            collection,
            dryRun
          });
        } catch (error) {
          results.failed++;
          results.errors.push({
            documentId: document._id,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'migrateLegacyData',
            collection,
            documentId: document._id
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'migrateLegacyData',
      collection
    });
    
    throw error;
  }
};

/**
 * Archive historical data
 * @param {Object} options - Archive options
 * @returns {Object} - Archive results
 */
exports.archiveHistoricalData = async (options = {}) => {
  const { 
    collection, 
    query = {}, 
    batchSize = 100, 
    dryRun = false,
    archiveCollection = null
  } = options;
  
  try {
    // Validate collection
    let model;
    let archiveModel;
    
    switch (collection.toLowerCase()) {
      case 'schools':
        model = School;
        archiveModel = archiveCollection ? mongoose.model(archiveCollection) : mongoose.model('ArchivedSchool', School.schema);
        break;
      case 'users':
        model = User;
        archiveModel = archiveCollection ? mongoose.model(archiveCollection) : mongoose.model('ArchivedUser', User.schema);
        break;
      case 'courses':
        model = Course;
        archiveModel = archiveCollection ? mongoose.model(archiveCollection) : mongoose.model('ArchivedCourse', Course.schema);
        break;
      case 'enrollments':
        model = Enrollment;
        archiveModel = archiveCollection ? mongoose.model(archiveCollection) : mongoose.model('ArchivedEnrollment', Enrollment.schema);
        break;
      default:
        throw new Error(`Invalid collection: ${collection}`);
    }
    
    // Count total documents to archive
    const totalDocuments = await model.countDocuments(query);
    
    if (totalDocuments === 0) {
      return {
        status: 'success',
        message: `No ${collection} found that match the query for archiving`,
        archived: 0,
        total: 0
      };
    }
    
    // Calculate number of batches
    const batches = Math.ceil(totalDocuments / batchSize);
    
    // Initialize results
    const results = {
      status: 'success',
      archived: 0,
      failed: 0,
      total: totalDocuments,
      errors: [],
      dryRun
    };
    
    // Process documents in batches
    for (let batch = 0; batch < batches; batch++) {
      // Get documents for this batch
      const documents = await model.find(query)
        .limit(batchSize)
        .skip(batch * batchSize);
      
      // Process each document
      for (const document of documents) {
        try {
          // Create archive document
          if (!dryRun) {
            const archiveDocument = new archiveModel(document.toObject());
            
            // Add archive metadata
            archiveDocument.archivedAt = new Date();
            archiveDocument.archivedBy = options.userId || 'system';
            
            // Save archive document
            await archiveDocument.save();
            
            // Delete original document
            await model.deleteOne({ _id: document._id });
          }
          
          results.archived++;
          
          // Log archiving
          logger.logger.info(`${collection} document archived: ${document._id}`, {
            documentId: document._id,
            collection,
            archiveCollection: archiveModel.collection.name,
            dryRun
          });
        } catch (error) {
          results.failed++;
          results.errors.push({
            documentId: document._id,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'archiveHistoricalData',
            collection,
            documentId: document._id
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'archiveHistoricalData',
      collection
    });
    
    throw error;
  }
};

/**
 * Migrate data to new collection
 * @param {Object} options - Migration options
 * @returns {Object} - Migration results
 */
exports.migrateToNewCollection = async (options = {}) => {
  const { 
    sourceCollection, 
    targetCollection, 
    query = {}, 
    batchSize = 100, 
    dryRun = false,
    transformFunction = null
  } = options;
  
  try {
    // Validate source collection
    let sourceModel;
    
    switch (sourceCollection.toLowerCase()) {
      case 'schools':
        sourceModel = School;
        break;
      case 'users':
        sourceModel = User;
        break;
      case 'courses':
        sourceModel = Course;
        break;
      case 'enrollments':
        sourceModel = Enrollment;
        break;
      default:
        throw new Error(`Invalid source collection: ${sourceCollection}`);
    }
    
    // Validate target collection
    if (!targetCollection) {
      throw new Error('Target collection is required');
    }
    
    // Get target model
    const targetModel = mongoose.model(targetCollection);
    
    // Count total documents to migrate
    const totalDocuments = await sourceModel.countDocuments(query);
    
    if (totalDocuments === 0) {
      return {
        status: 'success',
        message: `No ${sourceCollection} found that match the query for migration`,
        migrated: 0,
        total: 0
      };
    }
    
    // Calculate number of batches
    const batches = Math.ceil(totalDocuments / batchSize);
    
    // Initialize results
    const results = {
      status: 'success',
      migrated: 0,
      failed: 0,
      total: totalDocuments,
      errors: [],
      dryRun
    };
    
    // Process documents in batches
    for (let batch = 0; batch < batches; batch++) {
      // Get documents for this batch
      const documents = await sourceModel.find(query)
        .limit(batchSize)
        .skip(batch * batchSize);
      
      // Process each document
      for (const document of documents) {
        try {
          // Transform document if transform function provided
          let targetData = document.toObject();
          
          if (transformFunction && typeof transformFunction === 'function') {
            targetData = transformFunction(targetData);
          }
          
          // Create target document
          if (!dryRun) {
            const targetDocument = new targetModel(targetData);
            
            // Save target document
            await targetDocument.save();
          }
          
          results.migrated++;
          
          // Log migration
          logger.logger.info(`Document migrated from ${sourceCollection} to ${targetCollection}: ${document._id}`, {
            documentId: document._id,
            sourceCollection,
            targetCollection,
            dryRun
          });
        } catch (error) {
          results.failed++;
          results.errors.push({
            documentId: document._id,
            error: error.message
          });
          
          // Log error
          logger.logError(error, null, {
            operation: 'migrateToNewCollection',
            sourceCollection,
            targetCollection,
            documentId: document._id
          });
        }
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'migrateToNewCollection',
      sourceCollection,
      targetCollection
    });
    
    throw error;
  }
};

/**
 * Consolidate historical data
 * @param {Object} options - Consolidation options
 * @returns {Object} - Consolidation results
 */
exports.consolidateHistoricalData = async (options = {}) => {
  const { 
    collection, 
    aggregationPipeline = [], 
    targetCollection, 
    dryRun = false
  } = options;
  
  try {
    // Validate collection
    let model;
    
    switch (collection.toLowerCase()) {
      case 'schools':
        model = School;
        break;
      case 'users':
        model = User;
        break;
      case 'courses':
        model = Course;
        break;
      case 'enrollments':
        model = Enrollment;
        break;
      default:
        throw new Error(`Invalid collection: ${collection}`);
    }
    
    // Validate target collection
    if (!targetCollection) {
      throw new Error('Target collection is required');
    }
    
    // Validate aggregation pipeline
    if (!aggregationPipeline || !Array.isArray(aggregationPipeline) || aggregationPipeline.length === 0) {
      throw new Error('Aggregation pipeline is required');
    }
    
    // Get target model
    const targetModel = mongoose.model(targetCollection);
    
    // Execute aggregation pipeline
    const aggregationResults = await model.aggregate(aggregationPipeline);
    
    if (aggregationResults.length === 0) {
      return {
        status: 'success',
        message: 'No data to consolidate',
        consolidated: 0
      };
    }
    
    // Initialize results
    const results = {
      status: 'success',
      consolidated: 0,
      failed: 0,
      total: aggregationResults.length,
      errors: [],
      dryRun
    };
    
    // Process aggregation results
    for (const result of aggregationResults) {
      try {
        // Create target document
        if (!dryRun) {
          const targetDocument = new targetModel(result);
          
          // Add consolidation metadata
          targetDocument.consolidatedAt = new Date();
          
          // Save target document
          await targetDocument.save();
        }
        
        results.consolidated++;
        
        // Log consolidation
        logger.logger.info(`Data consolidated from ${collection} to ${targetCollection}`, {
          collection,
          targetCollection,
          result,
          dryRun
        });
      } catch (error) {
        results.failed++;
        results.errors.push({
          result,
          error: error.message
        });
        
        // Log error
        logger.logError(error, null, {
          operation: 'consolidateHistoricalData',
          collection,
          targetCollection,
          result
        });
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'consolidateHistoricalData',
      collection,
      targetCollection
    });
    
    throw error;
  }
};

// Export all utility functions
module.exports = exports;
