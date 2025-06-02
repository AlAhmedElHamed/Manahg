/**
 * Data Import/Export Controller
 * Provides endpoints for data import/export operations
 */

const path = require('path');
const fs = require('fs');
const dataImportExport = require('../utils/dataImportExport');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');

// Define export directory
const exportDir = path.join(process.cwd(), 'exports');

// Ensure export directory exists
if (!fs.existsSync(exportDir)) {
  fs.mkdirSync(exportDir, { recursive: true });
}

/**
 * Export data to CSV
 * @route POST /api/data-import-export/export-csv
 * @access Private (Admin)
 */
exports.exportDataToCsv = async (req, res) => {
  try {
    const { 
      collection, 
      query = {}, 
      fields = [], 
      filename = `${collection}_${Date.now()}.csv`,
      includeHeaders = true
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    if (!fields || fields.length === 0) {
      return res.status(400).json({ message: 'Fields are required' });
    }
    
    // Generate file path
    const filePath = path.join(exportDir, filename);
    
    // Log export start
    logger.logger.info('Starting CSV export', {
      collection,
      query,
      fields,
      filePath,
      initiatedBy: req.user._id
    });
    
    // Perform export
    const results = await dataImportExport.exportDataToCsv({
      collection,
      query,
      fields,
      filePath,
      includeHeaders
    });
    
    // Log export completion
    logger.logger.info('CSV export completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Data exported to CSV successfully',
      results,
      downloadUrl: `/api/data-import-export/download/${filename}`
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Export data to JSON
 * @route POST /api/data-import-export/export-json
 * @access Private (Admin)
 */
exports.exportDataToJson = async (req, res) => {
  try {
    const { 
      collection, 
      query = {}, 
      filename = `${collection}_${Date.now()}.json`
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    // Generate file path
    const filePath = path.join(exportDir, filename);
    
    // Log export start
    logger.logger.info('Starting JSON export', {
      collection,
      query,
      filePath,
      initiatedBy: req.user._id
    });
    
    // Perform export
    const results = await dataImportExport.exportDataToJson({
      collection,
      query,
      filePath
    });
    
    // Log export completion
    logger.logger.info('JSON export completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Data exported to JSON successfully',
      results,
      downloadUrl: `/api/data-import-export/download/${filename}`
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Import data from CSV
 * @route POST /api/data-import-export/import-csv
 * @access Private (Admin)
 */
exports.importDataFromCsv = async (req, res) => {
  try {
    const { 
      collection, 
      fieldMapping = {},
      updateExisting = false,
      identifierField = '_id',
      dryRun = false
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'CSV file is required' });
    }
    
    // Get file path
    const filePath = req.file.path;
    
    // Log import start
    logger.logger.info('Starting CSV import', {
      collection,
      fieldMapping,
      updateExisting,
      identifierField,
      dryRun,
      filePath,
      initiatedBy: req.user._id
    });
    
    // Perform import
    const results = await dataImportExport.importDataFromCsv({
      collection,
      filePath,
      fieldMapping,
      updateExisting,
      identifierField,
      dryRun
    });
    
    // Log import completion
    logger.logger.info('CSV import completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Data imported from CSV successfully',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Import data from JSON
 * @route POST /api/data-import-export/import-json
 * @access Private (Admin)
 */
exports.importDataFromJson = async (req, res) => {
  try {
    const { 
      collection, 
      updateExisting = false,
      identifierField = '_id',
      dryRun = false
    } = req.body;
    
    // Validate required parameters
    if (!collection) {
      return res.status(400).json({ message: 'Collection is required' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'JSON file is required' });
    }
    
    // Get file path
    const filePath = req.file.path;
    
    // Log import start
    logger.logger.info('Starting JSON import', {
      collection,
      updateExisting,
      identifierField,
      dryRun,
      filePath,
      initiatedBy: req.user._id
    });
    
    // Perform import
    const results = await dataImportExport.importDataFromJson({
      collection,
      filePath,
      updateExisting,
      identifierField,
      dryRun
    });
    
    // Log import completion
    logger.logger.info('JSON import completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'Data imported from JSON successfully',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Generate school data export
 * @route POST /api/data-import-export/school-export/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.generateSchoolDataExport = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { 
      includeUsers = true,
      includeCourses = true,
      includeEnrollments = true,
      format = 'json'
    } = req.body;
    
    // Log export start
    logger.logger.info('Starting school data export', {
      schoolId,
      includeUsers,
      includeCourses,
      includeEnrollments,
      format,
      initiatedBy: req.user._id
    });
    
    // Perform export
    const results = await dataImportExport.generateSchoolDataExport({
      schoolId,
      includeUsers,
      includeCourses,
      includeEnrollments,
      exportDir,
      format
    });
    
    // Create a zip file of the export directory
    const archiver = require('archiver');
    const zipFilename = `school_${schoolId}_${Date.now()}.zip`;
    const zipFilePath = path.join(exportDir, zipFilename);
    const output = fs.createWriteStream(zipFilePath);
    const archive = archiver('zip', {
      zlib: { level: 9 }
    });
    
    // Listen for archive events
    output.on('close', () => {
      // Log export completion
      logger.logger.info('School data export completed', {
        results,
        zipFilePath,
        zipSize: archive.pointer(),
        initiatedBy: req.user._id
      });
      
      // Send response
      res.status(200).json({
        message: 'School data exported successfully',
        results,
        downloadUrl: `/api/data-import-export/download/${zipFilename}`
      });
    });
    
    archive.on('error', (err) => {
      throw err;
    });
    
    // Pipe archive data to the output file
    archive.pipe(output);
    
    // Add the export directory to the archive
    archive.directory(results.exportDir, false);
    
    // Finalize the archive
    archive.finalize();
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Import school data from export
 * @route POST /api/data-import-export/school-import
 * @access Private (Admin)
 */
exports.importSchoolDataFromExport = async (req, res) => {
  try {
    const { 
      targetSchoolId = null,
      updateExisting = false,
      dryRun = false
    } = req.body;
    
    // Validate required parameters
    if (!req.file) {
      return res.status(400).json({ message: 'Export ZIP file is required' });
    }
    
    // Get file path
    const zipFilePath = req.file.path;
    
    // Extract ZIP file
    const extract = require('extract-zip');
    const extractDir = path.join(exportDir, `import_${Date.now()}`);
    
    await extract(zipFilePath, { dir: extractDir });
    
    // Log import start
    logger.logger.info('Starting school data import', {
      targetSchoolId,
      updateExisting,
      dryRun,
      zipFilePath,
      extractDir,
      initiatedBy: req.user._id
    });
    
    // Perform import
    const results = await dataImportExport.importSchoolDataFromExport({
      exportDir: extractDir,
      targetSchoolId,
      updateExisting,
      dryRun
    });
    
    // Log import completion
    logger.logger.info('School data import completed', {
      results,
      initiatedBy: req.user._id
    });
    
    return res.status(200).json({
      message: 'School data imported successfully',
      results
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Download exported file
 * @route GET /api/data-import-export/download/:filename
 * @access Private (Admin)
 */
exports.downloadExportedFile = async (req, res) => {
  try {
    const { filename } = req.params;
    
    // Validate filename
    if (!filename) {
      return res.status(400).json({ message: 'Filename is required' });
    }
    
    // Generate file path
    const filePath = path.join(exportDir, filename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }
    
    // Log download
    logger.logger.info('Downloading exported file', {
      filename,
      filePath,
      initiatedBy: req.user ? req.user._id : 'anonymous'
    });
    
    // Send file
    return res.download(filePath);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * List available exports
 * @route GET /api/data-import-export/list-exports
 * @access Private (Admin)
 */
exports.listExports = async (req, res) => {
  try {
    // Read export directory
    const files = fs.readdirSync(exportDir);
    
    // Filter and format file information
    const exports = files.map(filename => {
      const filePath = path.join(exportDir, filename);
      const stats = fs.statSync(filePath);
      
      return {
        filename,
        size: stats.size,
        createdAt: stats.birthtime,
        downloadUrl: `/api/data-import-export/download/${filename}`
      };
    });
    
    // Sort by creation date (newest first)
    exports.sort((a, b) => b.createdAt - a.createdAt);
    
    return res.status(200).json({
      exports
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
