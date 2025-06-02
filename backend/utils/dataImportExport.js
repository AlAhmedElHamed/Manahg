/**
 * Data Import/Export Utilities
 * Provides functions for importing and exporting data
 */

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const mongoose = require('mongoose');
const School = require('../models/school.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const logger = require('./logger');

/**
 * Export data to CSV
 * @param {Object} options - Export options
 * @returns {Object} - Export results
 */
exports.exportDataToCsv = async (options = {}) => {
  const { 
    collection, 
    query = {}, 
    fields = [], 
    filePath,
    includeHeaders = true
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
    
    // Validate fields
    if (!fields || fields.length === 0) {
      throw new Error('Fields are required for export');
    }
    
    // Validate file path
    if (!filePath) {
      throw new Error('File path is required for export');
    }
    
    // Ensure directory exists
    const directory = path.dirname(filePath);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
    
    // Create CSV writer
    const csvWriter = createCsvWriter({
      path: filePath,
      header: includeHeaders ? fields.map(field => ({ id: field, title: field })) : undefined
    });
    
    // Query data
    const data = await model.find(query).lean();
    
    // Transform data for CSV export
    const transformedData = data.map(item => {
      const transformedItem = {};
      
      fields.forEach(field => {
        // Handle nested fields (e.g., 'user.name')
        if (field.includes('.')) {
          const parts = field.split('.');
          let value = item;
          
          for (const part of parts) {
            value = value && value[part];
          }
          
          transformedItem[field] = value;
        } else {
          // Handle ObjectId fields
          if (item[field] instanceof mongoose.Types.ObjectId) {
            transformedItem[field] = item[field].toString();
          } else if (item[field] instanceof Date) {
            transformedItem[field] = item[field].toISOString();
          } else {
            transformedItem[field] = item[field];
          }
        }
      });
      
      return transformedItem;
    });
    
    // Write data to CSV
    await csvWriter.writeRecords(transformedData);
    
    return {
      status: 'success',
      filePath,
      recordCount: transformedData.length
    };
  } catch (error) {
    logger.logError(error, null, {
      operation: 'exportDataToCsv',
      collection,
      query
    });
    
    throw error;
  }
};

/**
 * Import data from CSV
 * @param {Object} options - Import options
 * @returns {Object} - Import results
 */
exports.importDataFromCsv = async (options = {}) => {
  const { 
    collection, 
    filePath, 
    fieldMapping = {},
    updateExisting = false,
    identifierField = '_id',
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
    
    // Validate file path
    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    
    // Initialize results
    const results = {
      status: 'success',
      created: 0,
      updated: 0,
      failed: 0,
      errors: [],
      dryRun
    };
    
    // Read CSV file
    const records = [];
    
    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => records.push(data))
        .on('end', resolve)
        .on('error', reject);
    });
    
    // Process records
    for (const record of records) {
      try {
        // Transform record based on field mapping
        const transformedRecord = {};
        
        Object.keys(fieldMapping).forEach(csvField => {
          const modelField = fieldMapping[csvField];
          
          if (record[csvField] !== undefined) {
            // Handle nested fields (e.g., 'user.name')
            if (modelField.includes('.')) {
              const parts = modelField.split('.');
              let current = transformedRecord;
              
              for (let i = 0; i < parts.length - 1; i++) {
                if (!current[parts[i]]) {
                  current[parts[i]] = {};
                }
                
                current = current[parts[i]];
              }
              
              current[parts[parts.length - 1]] = record[csvField];
            } else {
              transformedRecord[modelField] = record[csvField];
            }
          }
        });
        
        // Check if record exists if updating
        if (updateExisting && record[identifierField]) {
          const query = {};
          query[identifierField] = record[identifierField];
          
          const existingRecord = await model.findOne(query);
          
          if (existingRecord) {
            // Update existing record
            if (!dryRun) {
              await model.updateOne(query, { $set: transformedRecord });
            }
            
            results.updated++;
            continue;
          }
        }
        
        // Create new record
        if (!dryRun) {
          await model.create(transformedRecord);
        }
        
        results.created++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          record,
          error: error.message
        });
        
        // Log error
        logger.logError(error, null, {
          operation: 'importDataFromCsv',
          collection,
          record
        });
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'importDataFromCsv',
      collection,
      filePath
    });
    
    throw error;
  }
};

/**
 * Export data to JSON
 * @param {Object} options - Export options
 * @returns {Object} - Export results
 */
exports.exportDataToJson = async (options = {}) => {
  const { 
    collection, 
    query = {}, 
    filePath,
    transform = null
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
    
    // Validate file path
    if (!filePath) {
      throw new Error('File path is required for export');
    }
    
    // Ensure directory exists
    const directory = path.dirname(filePath);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
    
    // Query data
    const data = await model.find(query).lean();
    
    // Transform data if needed
    let transformedData = data;
    
    if (transform && typeof transform === 'function') {
      transformedData = data.map(transform);
    } else {
      // Default transformation: convert ObjectIds to strings
      transformedData = data.map(item => {
        const transformed = { ...item };
        
        // Convert ObjectIds to strings
        Object.keys(transformed).forEach(key => {
          if (transformed[key] instanceof mongoose.Types.ObjectId) {
            transformed[key] = transformed[key].toString();
          }
        });
        
        return transformed;
      });
    }
    
    // Write data to JSON file
    fs.writeFileSync(filePath, JSON.stringify(transformedData, null, 2));
    
    return {
      status: 'success',
      filePath,
      recordCount: transformedData.length
    };
  } catch (error) {
    logger.logError(error, null, {
      operation: 'exportDataToJson',
      collection,
      query
    });
    
    throw error;
  }
};

/**
 * Import data from JSON
 * @param {Object} options - Import options
 * @returns {Object} - Import results
 */
exports.importDataFromJson = async (options = {}) => {
  const { 
    collection, 
    filePath, 
    updateExisting = false,
    identifierField = '_id',
    transform = null,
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
    
    // Validate file path
    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    
    // Initialize results
    const results = {
      status: 'success',
      created: 0,
      updated: 0,
      failed: 0,
      errors: [],
      dryRun
    };
    
    // Read JSON file
    const fileData = fs.readFileSync(filePath, 'utf8');
    const records = JSON.parse(fileData);
    
    if (!Array.isArray(records)) {
      throw new Error('JSON file must contain an array of records');
    }
    
    // Process records
    for (const record of records) {
      try {
        // Transform record if needed
        let transformedRecord = record;
        
        if (transform && typeof transform === 'function') {
          transformedRecord = transform(record);
        }
        
        // Check if record exists if updating
        if (updateExisting && record[identifierField]) {
          const query = {};
          query[identifierField] = record[identifierField];
          
          const existingRecord = await model.findOne(query);
          
          if (existingRecord) {
            // Update existing record
            if (!dryRun) {
              await model.updateOne(query, { $set: transformedRecord });
            }
            
            results.updated++;
            continue;
          }
        }
        
        // Create new record
        if (!dryRun) {
          await model.create(transformedRecord);
        }
        
        results.created++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          record,
          error: error.message
        });
        
        // Log error
        logger.logError(error, null, {
          operation: 'importDataFromJson',
          collection,
          record
        });
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'importDataFromJson',
      collection,
      filePath
    });
    
    throw error;
  }
};

/**
 * Generate data export for a school
 * @param {Object} options - Export options
 * @returns {Object} - Export results
 */
exports.generateSchoolDataExport = async (options = {}) => {
  const { 
    schoolId, 
    includeUsers = true,
    includeCourses = true,
    includeEnrollments = true,
    exportDir = path.join(process.cwd(), 'exports'),
    format = 'json'
  } = options;
  
  try {
    // Validate school ID
    const school = await School.findById(schoolId);
    if (!school) {
      throw new Error(`School with ID ${schoolId} not found`);
    }
    
    // Create export directory
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    const schoolExportDir = path.join(exportDir, `school_${schoolId}_${timestamp}`);
    
    if (!fs.existsSync(schoolExportDir)) {
      fs.mkdirSync(schoolExportDir, { recursive: true });
    }
    
    // Initialize results
    const results = {
      status: 'success',
      exportDir: schoolExportDir,
      files: []
    };
    
    // Export school data
    const schoolFilePath = path.join(schoolExportDir, `school.${format}`);
    
    if (format === 'json') {
      const schoolExport = await exports.exportDataToJson({
        collection: 'schools',
        query: { _id: schoolId },
        filePath: schoolFilePath
      });
      
      results.files.push({
        type: 'school',
        path: schoolFilePath,
        count: schoolExport.recordCount
      });
    } else if (format === 'csv') {
      const schoolExport = await exports.exportDataToCsv({
        collection: 'schools',
        query: { _id: schoolId },
        fields: ['_id', 'name', 'status', 'createdAt', 'updatedAt'],
        filePath: schoolFilePath
      });
      
      results.files.push({
        type: 'school',
        path: schoolFilePath,
        count: schoolExport.recordCount
      });
    }
    
    // Export users
    if (includeUsers) {
      const usersFilePath = path.join(schoolExportDir, `users.${format}`);
      
      if (format === 'json') {
        const usersExport = await exports.exportDataToJson({
          collection: 'users',
          query: { school: schoolId },
          filePath: usersFilePath
        });
        
        results.files.push({
          type: 'users',
          path: usersFilePath,
          count: usersExport.recordCount
        });
      } else if (format === 'csv') {
        const usersExport = await exports.exportDataToCsv({
          collection: 'users',
          query: { school: schoolId },
          fields: ['_id', 'email', 'firstName', 'lastName', 'role', 'status', 'createdAt', 'updatedAt'],
          filePath: usersFilePath
        });
        
        results.files.push({
          type: 'users',
          path: usersFilePath,
          count: usersExport.recordCount
        });
      }
    }
    
    // Export courses
    if (includeCourses) {
      const coursesFilePath = path.join(schoolExportDir, `courses.${format}`);
      
      if (format === 'json') {
        const coursesExport = await exports.exportDataToJson({
          collection: 'courses',
          query: { school: schoolId },
          filePath: coursesFilePath
        });
        
        results.files.push({
          type: 'courses',
          path: coursesFilePath,
          count: coursesExport.recordCount
        });
      } else if (format === 'csv') {
        const coursesExport = await exports.exportDataToCsv({
          collection: 'courses',
          query: { school: schoolId },
          fields: ['_id', 'title', 'description', 'status', 'createdAt', 'updatedAt'],
          filePath: coursesFilePath
        });
        
        results.files.push({
          type: 'courses',
          path: coursesFilePath,
          count: coursesExport.recordCount
        });
      }
    }
    
    // Export enrollments
    if (includeEnrollments) {
      // Get course IDs for the school
      const courses = await Course.find({ school: schoolId }, '_id');
      const courseIds = courses.map(course => course._id);
      
      const enrollmentsFilePath = path.join(schoolExportDir, `enrollments.${format}`);
      
      if (format === 'json') {
        const enrollmentsExport = await exports.exportDataToJson({
          collection: 'enrollments',
          query: { course: { $in: courseIds } },
          filePath: enrollmentsFilePath
        });
        
        results.files.push({
          type: 'enrollments',
          path: enrollmentsFilePath,
          count: enrollmentsExport.recordCount
        });
      } else if (format === 'csv') {
        const enrollmentsExport = await exports.exportDataToCsv({
          collection: 'enrollments',
          query: { course: { $in: courseIds } },
          fields: ['_id', 'student', 'course', 'status', 'progress', 'createdAt', 'updatedAt'],
          filePath: enrollmentsFilePath
        });
        
        results.files.push({
          type: 'enrollments',
          path: enrollmentsFilePath,
          count: enrollmentsExport.recordCount
        });
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'generateSchoolDataExport',
      schoolId
    });
    
    throw error;
  }
};

/**
 * Import data from a school export
 * @param {Object} options - Import options
 * @returns {Object} - Import results
 */
exports.importSchoolDataFromExport = async (options = {}) => {
  const { 
    exportDir, 
    targetSchoolId = null,
    updateExisting = false,
    dryRun = false
  } = options;
  
  try {
    // Validate export directory
    if (!exportDir || !fs.existsSync(exportDir)) {
      throw new Error(`Export directory not found: ${exportDir}`);
    }
    
    // Initialize results
    const results = {
      status: 'success',
      imported: {
        school: 0,
        users: 0,
        courses: 0,
        enrollments: 0
      },
      updated: {
        school: 0,
        users: 0,
        courses: 0,
        enrollments: 0
      },
      failed: {
        school: 0,
        users: 0,
        courses: 0,
        enrollments: 0
      },
      errors: [],
      dryRun
    };
    
    // Determine file format
    let format = 'json';
    if (fs.existsSync(path.join(exportDir, 'school.csv'))) {
      format = 'csv';
    }
    
    // Import school data
    const schoolFilePath = path.join(exportDir, `school.${format}`);
    
    if (fs.existsSync(schoolFilePath)) {
      let schoolImportResult;
      
      if (format === 'json') {
        schoolImportResult = await exports.importDataFromJson({
          collection: 'schools',
          filePath: schoolFilePath,
          updateExisting,
          dryRun
        });
      } else if (format === 'csv') {
        schoolImportResult = await exports.importDataFromCsv({
          collection: 'schools',
          filePath: schoolFilePath,
          fieldMapping: {
            '_id': '_id',
            'name': 'name',
            'status': 'status',
            'createdAt': 'createdAt',
            'updatedAt': 'updatedAt'
          },
          updateExisting,
          dryRun
        });
      }
      
      results.imported.school = schoolImportResult.created;
      results.updated.school = schoolImportResult.updated;
      results.failed.school = schoolImportResult.failed;
      
      if (schoolImportResult.errors.length > 0) {
        results.errors = results.errors.concat(schoolImportResult.errors);
      }
    }
    
    // Import users
    const usersFilePath = path.join(exportDir, `users.${format}`);
    
    if (fs.existsSync(usersFilePath)) {
      let usersImportResult;
      
      if (format === 'json') {
        usersImportResult = await exports.importDataFromJson({
          collection: 'users',
          filePath: usersFilePath,
          updateExisting,
          transform: targetSchoolId ? (user) => {
            user.school = targetSchoolId;
            return user;
          } : null,
          dryRun
        });
      } else if (format === 'csv') {
        usersImportResult = await exports.importDataFromCsv({
          collection: 'users',
          filePath: usersFilePath,
          fieldMapping: {
            '_id': '_id',
            'email': 'email',
            'firstName': 'firstName',
            'lastName': 'lastName',
            'role': 'role',
            'status': 'status',
            'createdAt': 'createdAt',
            'updatedAt': 'updatedAt'
          },
          updateExisting,
          dryRun
        });
        
        // Update school ID if needed
        if (targetSchoolId && !dryRun) {
          await User.updateMany(
            { _id: { $in: usersImportResult.created.map(user => user._id) } },
            { $set: { school: targetSchoolId } }
          );
        }
      }
      
      results.imported.users = usersImportResult.created;
      results.updated.users = usersImportResult.updated;
      results.failed.users = usersImportResult.failed;
      
      if (usersImportResult.errors.length > 0) {
        results.errors = results.errors.concat(usersImportResult.errors);
      }
    }
    
    // Import courses
    const coursesFilePath = path.join(exportDir, `courses.${format}`);
    
    if (fs.existsSync(coursesFilePath)) {
      let coursesImportResult;
      
      if (format === 'json') {
        coursesImportResult = await exports.importDataFromJson({
          collection: 'courses',
          filePath: coursesFilePath,
          updateExisting,
          transform: targetSchoolId ? (course) => {
            course.school = targetSchoolId;
            return course;
          } : null,
          dryRun
        });
      } else if (format === 'csv') {
        coursesImportResult = await exports.importDataFromCsv({
          collection: 'courses',
          filePath: coursesFilePath,
          fieldMapping: {
            '_id': '_id',
            'title': 'title',
            'description': 'description',
            'status': 'status',
            'createdAt': 'createdAt',
            'updatedAt': 'updatedAt'
          },
          updateExisting,
          dryRun
        });
        
        // Update school ID if needed
        if (targetSchoolId && !dryRun) {
          await Course.updateMany(
            { _id: { $in: coursesImportResult.created.map(course => course._id) } },
            { $set: { school: targetSchoolId } }
          );
        }
      }
      
      results.imported.courses = coursesImportResult.created;
      results.updated.courses = coursesImportResult.updated;
      results.failed.courses = coursesImportResult.failed;
      
      if (coursesImportResult.errors.length > 0) {
        results.errors = results.errors.concat(coursesImportResult.errors);
      }
    }
    
    // Import enrollments
    const enrollmentsFilePath = path.join(exportDir, `enrollments.${format}`);
    
    if (fs.existsSync(enrollmentsFilePath)) {
      let enrollmentsImportResult;
      
      if (format === 'json') {
        enrollmentsImportResult = await exports.importDataFromJson({
          collection: 'enrollments',
          filePath: enrollmentsFilePath,
          updateExisting,
          dryRun
        });
      } else if (format === 'csv') {
        enrollmentsImportResult = await exports.importDataFromCsv({
          collection: 'enrollments',
          filePath: enrollmentsFilePath,
          fieldMapping: {
            '_id': '_id',
            'student': 'student',
            'course': 'course',
            'status': 'status',
            'progress': 'progress',
            'createdAt': 'createdAt',
            'updatedAt': 'updatedAt'
          },
          updateExisting,
          dryRun
        });
      }
      
      results.imported.enrollments = enrollmentsImportResult.created;
      results.updated.enrollments = enrollmentsImportResult.updated;
      results.failed.enrollments = enrollmentsImportResult.failed;
      
      if (enrollmentsImportResult.errors.length > 0) {
        results.errors = results.errors.concat(enrollmentsImportResult.errors);
      }
    }
    
    return results;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'importSchoolDataFromExport',
      exportDir,
      targetSchoolId
    });
    
    throw error;
  }
};

// Export all utility functions
module.exports = exports;
