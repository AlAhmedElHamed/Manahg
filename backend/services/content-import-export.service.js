const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const archiver = require('archiver');
const extract = require('extract-zip');
const mongoose = require('mongoose');
const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');
const EnhancedLesson = require('../models/enhanced-lesson.model');
const Quiz = require('../models/quiz.model');
const ContentImportExport = require('../models/content-import-export.model');

/**
 * Service for handling bulk content import/export operations
 */
class ContentImportExportService {
  /**
   * Create a new import job
   * @param {Object} params - Import job parameters
   * @returns {Promise<Object>} Created import job
   */
  async createImportJob(params) {
    try {
      const importJob = new ContentImportExport({
        user: params.userId,
        jobType: 'import',
        contentType: params.contentType,
        format: params.format,
        originalFilename: params.originalFilename,
        filePath: params.filePath,
        targetCourseId: params.targetCourseId,
        importOptions: params.options || {}
      });

      await importJob.save();
      
      // Start processing the import asynchronously
      this.processImportJob(importJob._id).catch(err => {
        console.error(`Error processing import job ${importJob._id}:`, err);
      });

      return importJob;
    } catch (error) {
      console.error('Error creating import job:', error);
      throw error;
    }
  }

  /**
   * Create a new export job
   * @param {Object} params - Export job parameters
   * @returns {Promise<Object>} Created export job
   */
  async createExportJob(params) {
    try {
      const exportJob = new ContentImportExport({
        user: params.userId,
        jobType: 'export',
        contentType: params.contentType,
        format: params.format,
        courseId: params.courseId,
        exportOptions: params.options || {}
      });

      await exportJob.save();
      
      // Start processing the export asynchronously
      this.processExportJob(exportJob._id).catch(err => {
        console.error(`Error processing export job ${exportJob._id}:`, err);
      });

      return exportJob;
    } catch (error) {
      console.error('Error creating export job:', error);
      throw error;
    }
  }

  /**
   * Process an import job
   * @param {String} jobId - Import job ID
   * @returns {Promise<void>}
   */
  async processImportJob(jobId) {
    const job = await ContentImportExport.findById(jobId);
    if (!job) {
      throw new Error(`Import job ${jobId} not found`);
    }

    try {
      // Update job status to processing
      job.status = 'processing';
      job.progress = 5;
      await job.save();

      let importedData;
      
      // Parse the import file based on format
      switch (job.format) {
        case 'json':
          importedData = await this.parseJsonImport(job.filePath);
          break;
        case 'csv':
          importedData = await this.parseCsvImport(job.filePath, job.contentType);
          break;
        case 'zip':
          importedData = await this.parseZipImport(job.filePath);
          break;
        default:
          throw new Error(`Unsupported import format: ${job.format}`);
      }

      job.progress = 30;
      await job.save();

      // Process the imported data based on content type
      const result = await this.importContent(importedData, job);

      // Update job with results
      job.status = 'completed';
      job.progress = 100;
      job.results = result;
      job.completedAt = new Date();
      await job.save();

    } catch (error) {
      console.error(`Error processing import job ${jobId}:`, error);
      
      // Update job with error status
      job.status = 'failed';
      job.results.errors.push({
        item: 'job',
        message: error.message
      });
      await job.save();
    }
  }

  /**
   * Process an export job
   * @param {String} jobId - Export job ID
   * @returns {Promise<void>}
   */
  async processExportJob(jobId) {
    const job = await ContentImportExport.findById(jobId);
    if (!job) {
      throw new Error(`Export job ${jobId} not found`);
    }

    try {
      // Update job status to processing
      job.status = 'processing';
      job.progress = 5;
      await job.save();

      // Fetch content to export based on content type
      const contentData = await this.fetchContentForExport(job);
      
      job.progress = 30;
      await job.save();

      // Generate export file based on format
      const exportFilePath = await this.generateExportFile(contentData, job);
      
      // Update job with file path and completion status
      job.filePath = exportFilePath;
      job.status = 'completed';
      job.progress = 100;
      job.results.totalItems = contentData.totalItems || 0;
      job.results.successItems = contentData.totalItems || 0;
      job.completedAt = new Date();
      await job.save();

    } catch (error) {
      console.error(`Error processing export job ${jobId}:`, error);
      
      // Update job with error status
      job.status = 'failed';
      job.results.errors.push({
        item: 'job',
        message: error.message
      });
      await job.save();
    }
  }

  /**
   * Parse JSON import file
   * @param {String} filePath - Path to JSON file
   * @returns {Promise<Object>} Parsed data
   */
  async parseJsonImport(filePath) {
    try {
      const fileContent = await fs.promises.readFile(filePath, 'utf8');
      return JSON.parse(fileContent);
    } catch (error) {
      throw new Error(`Error parsing JSON import: ${error.message}`);
    }
  }

  /**
   * Parse CSV import file
   * @param {String} filePath - Path to CSV file
   * @param {String} contentType - Type of content being imported
   * @returns {Promise<Object>} Parsed data
   */
  async parseCsvImport(filePath, contentType) {
    return new Promise((resolve, reject) => {
      const results = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
          // Transform CSV data into appropriate structure based on content type
          const transformedData = this.transformCsvData(results, contentType);
          resolve(transformedData);
        })
        .on('error', (error) => {
          reject(new Error(`Error parsing CSV import: ${error.message}`));
        });
    });
  }

  /**
   * Parse ZIP import file
   * @param {String} filePath - Path to ZIP file
   * @returns {Promise<Object>} Parsed data
   */
  async parseZipImport(filePath) {
    try {
      // Create a temporary directory to extract the ZIP file
      const extractDir = path.join(path.dirname(filePath), 'extract_' + Date.now());
      await fs.promises.mkdir(extractDir, { recursive: true });
      
      // Extract the ZIP file
      await extract(filePath, { dir: extractDir });
      
      // Look for the main content file (content.json)
      const contentFilePath = path.join(extractDir, 'content.json');
      if (!fs.existsSync(contentFilePath)) {
        throw new Error('Invalid ZIP package: content.json not found');
      }
      
      // Parse the content file
      const contentData = await this.parseJsonImport(contentFilePath);
      
      // Add the extract directory to the data for media file references
      contentData.extractDir = extractDir;
      
      return contentData;
    } catch (error) {
      throw new Error(`Error parsing ZIP import: ${error.message}`);
    }
  }

  /**
   * Transform CSV data into appropriate structure
   * @param {Array} csvData - Raw CSV data
   * @param {String} contentType - Type of content being imported
   * @returns {Object} Transformed data
   */
  transformCsvData(csvData, contentType) {
    switch (contentType) {
      case 'course':
        return {
          course: csvData[0], // Assume first row is course data
          modules: []
        };
      
      case 'module':
        return {
          modules: csvData
        };
      
      case 'lesson':
        return {
          lessons: csvData
        };
      
      case 'all':
        // More complex transformation for complete course structure
        const course = csvData.find(row => row.type === 'course');
        const modules = csvData.filter(row => row.type === 'module');
        const lessons = csvData.filter(row => row.type === 'lesson');
        
        return {
          course: course || {},
          modules: modules.map(module => ({
            ...module,
            lessons: lessons.filter(lesson => lesson.moduleId === module.id)
          }))
        };
      
      default:
        throw new Error(`Unsupported content type for CSV import: ${contentType}`);
    }
  }

  /**
   * Import content into the database
   * @param {Object} data - Imported data
   * @param {Object} job - Import job
   * @returns {Promise<Object>} Import results
   */
  async importContent(data, job) {
    const results = {
      totalItems: 0,
      successItems: 0,
      failedItems: 0,
      warnings: [],
      errors: []
    };

    try {
      switch (job.contentType) {
        case 'course':
          await this.importCourse(data, job, results);
          break;
        
        case 'module':
          await this.importModules(data.modules, job, results);
          break;
        
        case 'lesson':
          await this.importLessons(data.lessons, job, results);
          break;
        
        case 'all':
          await this.importFullCourse(data, job, results);
          break;
        
        default:
          throw new Error(`Unsupported content type for import: ${job.contentType}`);
      }
    } catch (error) {
      results.errors.push({
        item: 'import',
        message: error.message
      });
    }

    return results;
  }

  /**
   * Import a course
   * @param {Object} data - Course data
   * @param {Object} job - Import job
   * @param {Object} results - Import results
   */
  async importCourse(data, job, results) {
    results.totalItems++;
    
    try {
      let course;
      
      if (job.targetCourseId && job.importOptions.updateExisting) {
        // Update existing course
        course = await Course.findById(job.targetCourseId);
        if (!course) {
          throw new Error(`Target course ${job.targetCourseId} not found`);
        }
        
        // Update course properties
        Object.assign(course, data.course);
        await course.save();
        
        results.successItems++;
      } else {
        // Create new course
        course = new Course({
          ...data.course,
          instructor: job.user
        });
        
        await course.save();
        
        // Update job with the new course ID
        job.targetCourseId = course._id;
        await job.save();
        
        results.successItems++;
      }
    } catch (error) {
      results.failedItems++;
      results.errors.push({
        item: 'course',
        message: error.message
      });
    }
  }

  /**
   * Import modules
   * @param {Array} modules - Module data
   * @param {Object} job - Import job
   * @param {Object} results - Import results
   */
  async importModules(modules, job, results) {
    if (!job.targetCourseId) {
      throw new Error('Target course ID is required for module import');
    }
    
    results.totalItems += modules.length;
    
    for (const moduleData of modules) {
      try {
        const module = new Module({
          ...moduleData,
          course: job.targetCourseId,
          createdBy: job.user
        });
        
        await module.save();
        results.successItems++;
      } catch (error) {
        results.failedItems++;
        results.errors.push({
          item: `module: ${moduleData.title || 'unnamed'}`,
          message: error.message
        });
      }
    }
  }

  /**
   * Import lessons
   * @param {Array} lessons - Lesson data
   * @param {Object} job - Import job
   * @param {Object} results - Import results
   */
  async importLessons(lessons, job, results) {
    if (!job.targetCourseId) {
      throw new Error('Target course ID is required for lesson import');
    }
    
    results.totalItems += lessons.length;
    
    for (const lessonData of lessons) {
      try {
        // Check if the module exists
        const module = await Module.findOne({
          course: job.targetCourseId,
          _id: lessonData.module
        });
        
        if (!module) {
          throw new Error(`Module ${lessonData.module} not found`);
        }
        
        // Use EnhancedLesson model if available
        const LessonModel = mongoose.models.EnhancedLesson || Lesson;
        
        const lesson = new LessonModel({
          ...lessonData,
          module: module._id,
          course: job.targetCourseId,
          createdBy: job.user
        });
        
        await lesson.save();
        results.successItems++;
      } catch (error) {
        results.failedItems++;
        results.errors.push({
          item: `lesson: ${lessonData.title || 'unnamed'}`,
          message: error.message
        });
      }
    }
  }

  /**
   * Import a full course with modules and lessons
   * @param {Object} data - Full course data
   * @param {Object} job - Import job
   * @param {Object} results - Import results
   */
  async importFullCourse(data, job, results) {
    // First import the course
    await this.importCourse(data, job, results);
    
    if (job.targetCourseId) {
      // Then import modules
      for (const moduleData of data.modules) {
        try {
          results.totalItems++;
          
          const module = new Module({
            title: moduleData.title,
            description: moduleData.description,
            order: moduleData.order,
            course: job.targetCourseId,
            createdBy: job.user
          });
          
          await module.save();
          results.successItems++;
          
          // Import lessons for this module
          if (moduleData.lessons && moduleData.lessons.length > 0) {
            for (const lessonData of moduleData.lessons) {
              try {
                results.totalItems++;
                
                // Use EnhancedLesson model if available
                const LessonModel = mongoose.models.EnhancedLesson || Lesson;
                
                const lesson = new LessonModel({
                  ...lessonData,
                  module: module._id,
                  course: job.targetCourseId,
                  createdBy: job.user
                });
                
                await lesson.save();
                results.successItems++;
              } catch (error) {
                results.failedItems++;
                results.errors.push({
                  item: `lesson: ${lessonData.title || 'unnamed'}`,
                  message: error.message
                });
              }
            }
          }
        } catch (error) {
          results.failedItems++;
          results.errors.push({
            item: `module: ${moduleData.title || 'unnamed'}`,
            message: error.message
          });
        }
      }
    }
  }

  /**
   * Fetch content for export
   * @param {Object} job - Export job
   * @returns {Promise<Object>} Content data
   */
  async fetchContentForExport(job) {
    const result = {
      totalItems: 0
    };

    switch (job.contentType) {
      case 'course': {
        const course = await Course.findById(job.courseId);
        if (!course) {
          throw new Error(`Course ${job.courseId} not found`);
        }
        
        result.course = course.toObject();
        result.totalItems = 1;
        break;
      }
      
      case 'module': {
        const modules = await Module.find({ course: job.courseId });
        result.modules = modules.map(module => module.toObject());
        result.totalItems = modules.length;
        break;
      }
      
      case 'lesson': {
        // Try to use EnhancedLesson model if available
        const LessonModel = mongoose.models.EnhancedLesson || Lesson;
        const lessons = await LessonModel.find({ course: job.courseId });
        result.lessons = lessons.map(lesson => lesson.toObject());
        result.totalItems = lessons.length;
        break;
      }
      
      case 'all': {
        // Fetch course
        const course = await Course.findById(job.courseId);
        if (!course) {
          throw new Error(`Course ${job.courseId} not found`);
        }
        
        result.course = course.toObject();
        
        // Fetch modules
        const modules = await Module.find({ course: job.courseId });
        result.modules = [];
        
        // Fetch lessons for each module
        const LessonModel = mongoose.models.EnhancedLesson || Lesson;
        
        for (const module of modules) {
          const moduleObj = module.toObject();
          const lessons = await LessonModel.find({ module: module._id });
          
          moduleObj.lessons = lessons.map(lesson => lesson.toObject());
          result.modules.push(moduleObj);
        }
        
        // Fetch quizzes if included
        if (job.exportOptions.includeQuizzes) {
          const quizzes = await Quiz.find({ course: job.courseId });
          result.quizzes = quizzes.map(quiz => quiz.toObject());
        }
        
        result.totalItems = 1 + modules.length + 
          modules.reduce((sum, module) => sum + (module.lessons ? module.lessons.length : 0), 0) +
          (result.quizzes ? result.quizzes.length : 0);
        
        break;
      }
      
      default:
        throw new Error(`Unsupported content type for export: ${job.contentType}`);
    }

    return result;
  }

  /**
   * Generate export file
   * @param {Object} data - Content data
   * @param {Object} job - Export job
   * @returns {Promise<String>} Path to export file
   */
  async generateExportFile(data, job) {
    const exportDir = path.join(__dirname, '..', 'exports');
    await fs.promises.mkdir(exportDir, { recursive: true });
    
    const timestamp = Date.now();
    const filename = `export_${job.contentType}_${timestamp}`;
    
    switch (job.format) {
      case 'json': {
        const filePath = path.join(exportDir, `${filename}.json`);
        await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2));
        return filePath;
      }
      
      case 'csv': {
        const filePath = path.join(exportDir, `${filename}.csv`);
        await this.generateCsvExport(data, filePath, job.contentType);
        return filePath;
      }
      
      case 'zip': {
        const filePath = path.join(exportDir, `${filename}.zip`);
        await this.generateZipExport(data, filePath, job);
        return filePath;
      }
      
      default:
        throw new Error(`Unsupported export format: ${job.format}`);
    }
  }

  /**
   * Generate CSV export file
   * @param {Object} data - Content data
   * @param {String} filePath - Path to output file
   * @param {String} contentType - Type of content being exported
   * @returns {Promise<void>}
   */
  async generateCsvExport(data, filePath, contentType) {
    let records = [];
    let header = [];
    
    switch (contentType) {
      case 'course':
        header = [
          { id: 'title', title: 'Title' },
          { id: 'description', title: 'Description' },
          { id: 'price', title: 'Price' }
        ];
        records = [data.course];
        break;
      
      case 'module':
        header = [
          { id: 'title', title: 'Title' },
          { id: 'description', title: 'Description' },
          { id: 'order', title: 'Order' }
        ];
        records = data.modules;
        break;
      
      case 'lesson':
        header = [
          { id: 'title', title: 'Title' },
          { id: 'description', title: 'Description' },
          { id: 'content', title: 'Content' },
          { id: 'moduleId', title: 'Module ID' },
          { id: 'order', title: 'Order' }
        ];
        records = data.lessons.map(lesson => ({
          ...lesson,
          moduleId: lesson.module
        }));
        break;
      
      case 'all':
        header = [
          { id: 'type', title: 'Type' },
          { id: 'id', title: 'ID' },
          { id: 'title', title: 'Title' },
          { id: 'description', title: 'Description' },
          { id: 'parentId', title: 'Parent ID' },
          { id: 'order', title: 'Order' }
        ];
        
        // Add course
        records.push({
          type: 'course',
          id: data.course._id,
          title: data.course.title,
          description: data.course.description,
          parentId: '',
          order: 0
        });
        
        // Add modules
        data.modules.forEach(module => {
          records.push({
            type: 'module',
            id: module._id,
            title: module.title,
            description: module.description,
            parentId: data.course._id,
            order: module.order
          });
          
          // Add lessons
          if (module.lessons) {
            module.lessons.forEach(lesson => {
              records.push({
                type: 'lesson',
                id: lesson._id,
                title: lesson.title,
                description: lesson.description,
                parentId: module._id,
                order: lesson.order
              });
            });
          }
        });
        break;
      
      default:
        throw new Error(`Unsupported content type for CSV export: ${contentType}`);
    }
    
    const csvWriter = createCsvWriter({
      path: filePath,
      header
    });
    
    await csvWriter.writeRecords(records);
  }

  /**
   * Generate ZIP export file
   * @param {Object} data - Content data
   * @param {String} filePath - Path to output file
   * @param {Object} job - Export job
   * @returns {Promise<void>}
   */
  async generateZipExport(data, filePath, job) {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(filePath);
      const archive = archiver('zip', {
        zlib: { level: 9 } // Compression level
      });
      
      output.on('close', () => {
        resolve();
      });
      
      archive.on('error', (err) => {
        reject(err);
      });
      
      archive.pipe(output);
      
      // Add content.json with all data
      archive.append(JSON.stringify(data, null, 2), { name: 'content.json' });
      
      // If including media, add media files
      if (job.exportOptions.includeMedia) {
        // TODO: Add logic to include media files
        // This would involve finding all media references in the content
        // and adding them to the archive
      }
      
      archive.finalize();
    });
  }

  /**
   * Get job status
   * @param {String} jobId - Job ID
   * @returns {Promise<Object>} Job status
   */
  async getJobStatus(jobId) {
    const job = await ContentImportExport.findById(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }
    
    return {
      id: job._id,
      status: job.status,
      progress: job.progress,
      results: job.results,
      createdAt: job.createdAt,
      completedAt: job.completedAt
    };
  }

  /**
   * Get user's jobs
   * @param {String} userId - User ID
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>} List of jobs
   */
  async getUserJobs(userId, filters = {}) {
    const query = { user: userId };
    
    if (filters.jobType) {
      query.jobType = filters.jobType;
    }
    
    if (filters.status) {
      query.status = filters.status;
    }
    
    const jobs = await ContentImportExport.find(query)
      .sort({ createdAt: -1 })
      .limit(filters.limit || 20);
    
    return jobs.map(job => ({
      id: job._id,
      jobType: job.jobType,
      contentType: job.contentType,
      format: job.format,
      status: job.status,
      progress: job.progress,
      originalFilename: job.originalFilename,
      courseId: job.courseId,
      targetCourseId: job.targetCourseId,
      results: job.results,
      createdAt: job.createdAt,
      completedAt: job.completedAt
    }));
  }

  /**
   * Delete a job
   * @param {String} jobId - Job ID
   * @param {String} userId - User ID
   * @returns {Promise<Boolean>} Success status
   */
  async deleteJob(jobId, userId) {
    const job = await ContentImportExport.findOne({
      _id: jobId,
      user: userId
    });
    
    if (!job) {
      throw new Error(`Job ${jobId} not found or not owned by user`);
    }
    
    // Delete the job file if it exists
    if (job.filePath && fs.existsSync(job.filePath)) {
      await fs.promises.unlink(job.filePath);
    }
    
    await job.remove();
    return true;
  }
}

module.exports = new ContentImportExportService();
