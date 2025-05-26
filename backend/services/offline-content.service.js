const OfflineContent = require('../models/offline-content.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const crypto = require('crypto');
const { promisify } = require('util');
const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);

/**
 * Service for managing offline content access and synchronization
 */
class OfflineContentService {
  constructor() {
    this.basePackagePath = process.env.OFFLINE_CONTENT_PATH || path.join(__dirname, '../../storage/offline-packages');
    this.ensureDirectoryExists(this.basePackagePath);
  }

  /**
   * Ensure the storage directory exists
   */
  async ensureDirectoryExists(dirPath) {
    try {
      if (!fs.existsSync(dirPath)) {
        await mkdir(dirPath, { recursive: true });
      }
    } catch (error) {
      console.error('Error creating directory:', error);
      throw error;
    }
  }

  /**
   * Generate a unique encryption key for content
   */
  generateEncryptionKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Request content to be packaged for offline access
   * @param {Object} params - Parameters for the request
   * @param {String} params.userId - User ID
   * @param {String} params.courseId - Course ID
   * @param {String} params.contentType - Type of content (course, module, lesson)
   * @param {String} params.contentId - ID of the specific content
   * @param {Number} params.expirationDays - Number of days until content expires
   */
  async requestOfflineContent(params) {
    try {
      // Check if user has access to the content
      const user = await User.findById(params.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if course exists
      const course = await Course.findById(params.courseId);
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if user is enrolled in the course
      const isEnrolled = await this.checkUserEnrollment(params.userId, params.courseId);
      if (!isEnrolled) {
        throw new Error('User is not enrolled in this course');
      }

      // Check storage quota
      const userStorageUsed = await this.getUserStorageUsed(params.userId);
      const userStorageQuota = await this.getUserStorageQuota(params.userId);
      
      // Estimate package size (this would be more accurate in a real implementation)
      const estimatedPackageSize = await this.estimatePackageSize(params);
      
      if (userStorageUsed + estimatedPackageSize > userStorageQuota) {
        throw new Error('Storage quota exceeded');
      }

      // Calculate expiration date
      const expiresAt = params.expirationDays 
        ? new Date(Date.now() + params.expirationDays * 24 * 60 * 60 * 1000)
        : null;

      // Generate a content version (in a real implementation, this would be based on content updates)
      const contentVersion = new Date().toISOString().split('T')[0];

      // Create offline content record
      const offlineContent = new OfflineContent({
        user: params.userId,
        course: params.courseId,
        contentType: params.contentType,
        contentId: params.contentId,
        contentVersion,
        packageSize: estimatedPackageSize,
        expiresAt,
        encryptionKey: this.generateEncryptionKey()
      });

      await offlineContent.save();

      // Start packaging process asynchronously
      this.packageContentAsync(offlineContent._id);

      return {
        offlineContentId: offlineContent._id,
        status: 'pending',
        estimatedSize: estimatedPackageSize
      };
    } catch (error) {
      console.error('Error requesting offline content:', error);
      throw error;
    }
  }

  /**
   * Package content for offline access (async process)
   * @param {String} offlineContentId - ID of the offline content record
   */
  async packageContentAsync(offlineContentId) {
    try {
      // Get offline content record
      const offlineContent = await OfflineContent.findById(offlineContentId);
      if (!offlineContent) {
        throw new Error('Offline content record not found');
      }

      // Update status to downloading
      offlineContent.downloadStatus = 'downloading';
      await offlineContent.save();

      // Create package directory
      const packageDir = path.join(this.basePackagePath, offlineContent._id.toString());
      await this.ensureDirectoryExists(packageDir);

      // Gather content based on type
      let contentManifest;
      switch (offlineContent.contentType) {
        case 'course':
          contentManifest = await this.gatherCourseContent(offlineContent.course, packageDir, offlineContent.encryptionKey);
          break;
        case 'module':
          contentManifest = await this.gatherModuleContent(offlineContent.contentId, packageDir, offlineContent.encryptionKey);
          break;
        case 'lesson':
          contentManifest = await this.gatherLessonContent(offlineContent.contentId, packageDir, offlineContent.encryptionKey);
          break;
        default:
          throw new Error('Invalid content type');
      }

      // Create package zip file
      const packagePath = path.join(this.basePackagePath, `${offlineContent._id.toString()}.zip`);
      await this.createPackageZip(packageDir, packagePath, (progress) => {
        // Update progress
        offlineContent.downloadProgress = progress;
        offlineContent.save();
      });

      // Get actual package size
      const stats = fs.statSync(packagePath);
      const actualSize = stats.size;

      // Update offline content record
      offlineContent.downloadStatus = 'completed';
      offlineContent.downloadProgress = 100;
      offlineContent.downloadedAt = new Date();
      offlineContent.packageSize = actualSize;
      offlineContent.packagePath = packagePath;
      offlineContent.contentManifest = contentManifest;
      await offlineContent.save();

      // Clean up temporary directory
      fs.rmdirSync(packageDir, { recursive: true });

      return {
        offlineContentId: offlineContent._id,
        status: 'completed',
        packagePath
      };
    } catch (error) {
      console.error('Error packaging content:', error);
      
      // Update offline content record with error
      const offlineContent = await OfflineContent.findById(offlineContentId);
      if (offlineContent) {
        offlineContent.downloadStatus = 'failed';
        await offlineContent.save();
      }
      
      throw error;
    }
  }

  /**
   * Gather course content for packaging
   * @param {String} courseId - Course ID
   * @param {String} packageDir - Directory to store package files
   * @param {String} encryptionKey - Encryption key for content
   */
  async gatherCourseContent(courseId, packageDir, encryptionKey) {
    // This would be implemented to gather all course content
    // Including modules, lessons, attachments, videos, etc.
    // For now, we'll return a placeholder manifest
    return {
      type: 'course',
      id: courseId,
      modules: [],
      lessons: [],
      resources: []
    };
  }

  /**
   * Gather module content for packaging
   * @param {String} moduleId - Module ID
   * @param {String} packageDir - Directory to store package files
   * @param {String} encryptionKey - Encryption key for content
   */
  async gatherModuleContent(moduleId, packageDir, encryptionKey) {
    // This would be implemented to gather all module content
    // Including lessons, attachments, etc.
    // For now, we'll return a placeholder manifest
    return {
      type: 'module',
      id: moduleId,
      lessons: [],
      resources: []
    };
  }

  /**
   * Gather lesson content for packaging
   * @param {String} lessonId - Lesson ID
   * @param {String} packageDir - Directory to store package files
   * @param {String} encryptionKey - Encryption key for content
   */
  async gatherLessonContent(lessonId, packageDir, encryptionKey) {
    // This would be implemented to gather all lesson content
    // Including video, attachments, etc.
    // For now, we'll return a placeholder manifest
    return {
      type: 'lesson',
      id: lessonId,
      resources: []
    };
  }

  /**
   * Create a zip package of the content
   * @param {String} sourceDir - Source directory
   * @param {String} outputPath - Output path for the zip file
   * @param {Function} progressCallback - Callback for progress updates
   */
  async createPackageZip(sourceDir, outputPath, progressCallback) {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', {
        zlib: { level: 9 } // Compression level
      });

      output.on('close', () => {
        resolve();
      });

      archive.on('error', (err) => {
        reject(err);
      });

      archive.on('progress', (progress) => {
        const percent = Math.round((progress.fs.processedBytes / progress.fs.totalBytes) * 100);
        progressCallback(percent);
      });

      archive.pipe(output);
      archive.directory(sourceDir, false);
      archive.finalize();
    });
  }

  /**
   * Get user's current storage usage
   * @param {String} userId - User ID
   */
  async getUserStorageUsed(userId) {
    const offlineContents = await OfflineContent.find({ 
      user: userId,
      downloadStatus: 'completed'
    });
    
    return offlineContents.reduce((total, content) => total + content.packageSize, 0);
  }

  /**
   * Get user's storage quota based on subscription
   * @param {String} userId - User ID
   */
  async getUserStorageQuota(userId) {
    const user = await User.findById(userId).populate('subscription');
    
    // Default quota (100MB)
    let quotaBytes = 100 * 1024 * 1024;
    
    if (user.subscription) {
      // Adjust quota based on subscription tier
      switch (user.subscription.tier) {
        case 'basic':
          quotaBytes = 500 * 1024 * 1024; // 500MB
          break;
        case 'premium':
          quotaBytes = 2 * 1024 * 1024 * 1024; // 2GB
          break;
        case 'enterprise':
          quotaBytes = 10 * 1024 * 1024 * 1024; // 10GB
          break;
      }
    }
    
    return quotaBytes;
  }

  /**
   * Estimate package size for content
   * @param {Object} params - Content parameters
   */
  async estimatePackageSize(params) {
    // This would be implemented to estimate the size of the package
    // Based on the content type and specific content
    // For now, we'll return placeholder values
    switch (params.contentType) {
      case 'course':
        return 50 * 1024 * 1024; // 50MB
      case 'module':
        return 20 * 1024 * 1024; // 20MB
      case 'lesson':
        return 5 * 1024 * 1024; // 5MB
      default:
        return 1 * 1024 * 1024; // 1MB
    }
  }

  /**
   * Check if user is enrolled in course
   * @param {String} userId - User ID
   * @param {String} courseId - Course ID
   */
  async checkUserEnrollment(userId, courseId) {
    // This would be implemented to check if user is enrolled in course
    // For now, we'll return true
    return true;
  }

  /**
   * Get offline content by ID
   * @param {String} offlineContentId - Offline content ID
   */
  async getOfflineContent(offlineContentId) {
    return OfflineContent.findById(offlineContentId);
  }

  /**
   * Get all offline content for a user
   * @param {String} userId - User ID
   */
  async getUserOfflineContent(userId) {
    return OfflineContent.find({ user: userId }).sort({ createdAt: -1 });
  }

  /**
   * Get offline content for a specific course and user
   * @param {String} userId - User ID
   * @param {String} courseId - Course ID
   */
  async getCourseOfflineContent(userId, courseId) {
    return OfflineContent.find({ 
      user: userId,
      course: courseId
    }).sort({ createdAt: -1 });
  }

  /**
   * Delete offline content
   * @param {String} offlineContentId - Offline content ID
   */
  async deleteOfflineContent(offlineContentId) {
    const offlineContent = await OfflineContent.findById(offlineContentId);
    if (!offlineContent) {
      throw new Error('Offline content not found');
    }

    // Delete package file if it exists
    if (offlineContent.packagePath && fs.existsSync(offlineContent.packagePath)) {
      await unlink(offlineContent.packagePath);
    }

    // Delete record
    await OfflineContent.findByIdAndDelete(offlineContentId);

    return { success: true };
  }

  /**
   * Sync offline progress
   * @param {String} userId - User ID
   * @param {Object} syncData - Data to sync
   */
  async syncOfflineProgress(userId, syncData) {
    try {
      // Process each item in the sync data
      const results = await Promise.all(syncData.items.map(async (item) => {
        switch (item.type) {
          case 'lesson-progress':
            return this.syncLessonProgress(userId, item);
          case 'quiz-attempt':
            return this.syncQuizAttempt(userId, item);
          case 'note':
            return this.syncNote(userId, item);
          default:
            return { success: false, error: 'Unknown sync type', item };
        }
      }));

      return {
        success: true,
        results
      };
    } catch (error) {
      console.error('Error syncing offline progress:', error);
      throw error;
    }
  }

  /**
   * Sync lesson progress
   * @param {String} userId - User ID
   * @param {Object} progressData - Lesson progress data
   */
  async syncLessonProgress(userId, progressData) {
    // This would be implemented to sync lesson progress
    // For now, we'll return a placeholder result
    return {
      success: true,
      type: 'lesson-progress',
      id: progressData.id
    };
  }

  /**
   * Sync quiz attempt
   * @param {String} userId - User ID
   * @param {Object} attemptData - Quiz attempt data
   */
  async syncQuizAttempt(userId, attemptData) {
    // This would be implemented to sync quiz attempts
    // For now, we'll return a placeholder result
    return {
      success: true,
      type: 'quiz-attempt',
      id: attemptData.id
    };
  }

  /**
   * Sync note
   * @param {String} userId - User ID
   * @param {Object} noteData - Note data
   */
  async syncNote(userId, noteData) {
    // This would be implemented to sync notes
    // For now, we'll return a placeholder result
    return {
      success: true,
      type: 'note',
      id: noteData.id
    };
  }
}

module.exports = new OfflineContentService();
