/**
 * Historical Data Migration Controller
 * Provides endpoints for historical data migration operations
 */

const historicalDataMigration = require('../utils/historicalDataMigration');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');

/**
 * Migrate legacy data to new schema
 * @route POST /api/historical-migration/legacy-data
 * @access Private (Admin)
 */
exports.migrateLegacyData = async (req, res) => {
  try {
    const { 
      collection, 
      batchSize, 
      dryRun = false,
      transformFunction = null
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    // Log migration start
    logger.logger.info('Starting legacy data migration', {
      collection,
      batchSize,
      dryRun,
      initiatedBy: req.user._id
    });
    
    // Perform migration
    const results = await historicalDataMigration.migrateLegacyData({
      collection,
      batchSize,
      dryRun,
      transformFunction
    });
    
    // Log migration completion
    logger.logger.info('Legacy data migration completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Legacy data migration completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Archive historical data
 * @route POST /api/historical-migration/archive
 * @access Private (Admin)
 */
exports.archiveHistoricalData = async (req, res) => {
  try {
    const { 
      collection, 
      query = {}, 
      batchSize, 
      dryRun = false,
      archiveCollection = null
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    // Log archive start
    logger.logger.info('Starting historical data archiving', {
      collection,
      query,
      batchSize,
      dryRun,
      archiveCollection,
      initiatedBy: req.user._id
    });
    
    // Perform archiving
    const results = await historicalDataMigration.archiveHistoricalData({
      collection,
      query,
      batchSize,
      dryRun,
      archiveCollection,
      userId: req.user._id
    });
    
    // Log archive completion
    logger.logger.info('Historical data archiving completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Historical data archiving completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Migrate data to new collection
 * @route POST /api/historical-migration/new-collection
 * @access Private (Admin)
 */
exports.migrateToNewCollection = async (req, res) => {
  try {
    const { 
      sourceCollection, 
      targetCollection, 
      query = {}, 
      batchSize, 
      dryRun = false,
      transformFunction = null
    } = req.body;
    
    // Validate required parameters
    if (!sourceCollection) {
      return res.status(400).json({ message: 'Source collection is required' });
    }
    
    if (!targetCollection) {
      return res.status(400).json({ message: 'Target collection is required' });
    }
    
    // Log migration start
    logger.logger.info('Starting migration to new collection', {
      sourceCollection,
      targetCollection,
      query,
      batchSize,
      dryRun,
      initiatedBy: req.user._id
    });
    
    // Perform migration
    const results = await historicalDataMigration.migrateToNewCollection({
      sourceCollection,
      targetCollection,
      query,
      batchSize,
      dryRun,
      transformFunction
    });
    
    // Log migration completion
    logger.logger.info('Migration to new collection completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Migration to new collection completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Consolidate historical data
 * @route POST /api/historical-migration/consolidate
 * @access Private (Admin)
 */
exports.consolidateHistoricalData = async (req, res) => {
  try {
    const { 
      collection, 
      aggregationPipeline = [], 
      targetCollection, 
      dryRun = false
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    if (!targetCollection) {
      return res.status(400).json({ message: 'Target collection is required' });
    }
    
    if (!aggregationPipeline || !Array.isArray(aggregationPipeline) || aggregationPipeline.length === 0) {
      return res.status(400).json({ message: 'Aggregation pipeline is required' });
    }
    
    // Log consolidation start
    logger.logger.info('Starting historical data consolidation', {
      collection,
      targetCollection,
      aggregationPipeline,
      dryRun,
      initiatedBy: req.user._id
    });
    
    // Perform consolidation
    const results = await historicalDataMigration.consolidateHistoricalData({
      collection,
      aggregationPipeline,
      targetCollection,
      dryRun
    });
    
    // Log consolidation completion
    logger.logger.info('Historical data consolidation completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Historical data consolidation completed',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
