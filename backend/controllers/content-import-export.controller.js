const multer = require('multer');
const path = require('path');
const fs = require('fs');
const contentImportExportService = require('../services/content-import-export.service');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'imports');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'import-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only specific file types
  const allowedTypes = mockData.content_import_export_controller_allowedTypes;
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JSON, CSV, XML, and ZIP files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

/**
 * Content Import/Export Controller
 */
class ContentImportExportController {
  /**
   * Upload a file for import
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  uploadImportFile(req, res) {
    // Use multer to handle the file upload
    const uploadMiddleware = upload.single('file');
    
    uploadMiddleware(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }
      
      try {
        // Get format from file extension
        const ext = path.extname(req.file.originalname).toLowerCase();
        let format;
        
        switch (ext) {
          case '.json':
            format = 'json';
            break;
          case '.csv':
            format = 'csv';
            break;
          case '.xml':
            format = 'xml';
            break;
          case '.zip':
            format = 'zip';
            break;
          default:
            format = 'unknown';
        }
        
        // Create import job
        const importJob = await contentImportExportService.createImportJob({
          userId: req.user._id,
          contentType: req.body.contentType,
          format,
          originalFilename: req.file.originalname,
          filePath: req.file.path,
          targetCourseId: req.body.targetCourseId,
          options: {
            updateExisting: req.body.updateExisting === 'true',
            skipValidation: req.body.skipValidation === 'true',
            includeMedia: req.body.includeMedia !== 'false',
            includeQuizzes: req.body.includeQuizzes !== 'false'
          }
        });
        
        res.status(200).json({
          success: true,
          jobId: importJob._id,
          message: 'Import job created successfully'
        });
      } catch (error) {
        console.error('Error creating import job:', error);
        res.status(500).json({
          success: false,
          message: 'Failed to create import job',
 

          error: error.message
        });
      }
    });
  }

  /**
   * Create an export job
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async createExportJob(req, res) {
    try {
      const exportJob = await contentImportExportService.createExportJob({
        userId: req.user._id,
        contentType: req.body.contentType,
        format: req.body.format,
        courseId: req.body.courseId,
        options: {
          includeMedia: req.body.includeMedia !== 'false',
          includeQuizzes: req.body.includeQuizzes !== 'false',
          includeStudentData: req.body.includeStudentData === 'true',
          includeAnalytics: req.body.includeAnalytics === 'true'
        }
      });
      
      res.status(200).json({
        success: true,
        jobId: exportJob._id,
        message: 'Export job created successfully'
      });
    } catch (error) {
      console.error('Error creating export job:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create export job',
        error: error.message
      });
    }
  }

  /**
   * Get job status
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getJobStatus(req, res) {
    try {
      const jobStatus = await contentImportExportService.getJobStatus(req.params.jobId);
      
      res.status(200).json({
        success: true,
        job: jobStatus
      });
    } catch (error) {
      console.error('Error getting job status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get job status',
        error: error.message
      });
    }
  }

  /**
   * Get user's jobs
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getUserJobs(req, res) {
    try {
      const filters = {
        jobType: req.query.jobType,
        status: req.query.status,
        limit: parseInt(req.query.limit) || 20
      };
      
      const jobs = await contentImportExportService.getUserJobs(req.user._id, filters);
      
      res.status(200).json({
        success: true,
        jobs
      });
    } catch (error) {
      console.error('Error getting user jobs:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user jobs',
        error: error.message
      });
    }
  }

  /**
   * Download export file
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async downloadExportFile(req, res) {
    try {
      const job = await contentImportExportService.getJobStatus(req.params.jobId);
      
      if (job.status !== 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Export job is not completed yet'
        });
      }
      
      // Check if file exists
      if (!job.filePath || !fs.existsSync(job.filePath)) {
        return res.status(404).json({
          success: false,
          message: 'Export file not found'
        });
      }
      
      // Get filename from path
      const filename = path.basename(job.filePath);
      
      // Set headers for file download
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'application/octet-stream');
      
      // Stream the file
      const fileStream = fs.createReadStream(job.filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error downloading export file:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to download export file',
        error: error.message
      });
    }
  }

  /**
   * Delete a job
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async deleteJob(req, res) {
    try {
      await contentImportExportService.deleteJob(req.params.jobId, req.user._id);
      
      res.status(200).json({
        success: true,
        message: 'Job deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting job:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete job',
        error: error.message
      });
    }
  }
}

module.exports = new ContentImportExportController();
