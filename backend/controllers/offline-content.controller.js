const offlineContentService = require('../services/offline-content.service');

/**
 * Controller for managing offline content access and synchronization
 */
class OfflineContentController {
  /**
   * Request content to be packaged for offline access
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async requestOfflineContent(req, res) {
    try {
      const { courseId, contentType, contentId, expirationDays } = req.body;
      const userId = req.user.id;

      const result = await offlineContentService.requestOfflineContent({
        userId,
        courseId,
        contentType,
        contentId,
        expirationDays
      });

      return res.status(200).json(result);
    } catch (error) {
      console.error('Error requesting offline content:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to request offline content'
      });
    }
  }

  /**
   * Get offline content status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getOfflineContentStatus(req, res) {
    try {
      const { offlineContentId } = req.params;
      const userId = req.user.id;

      const offlineContent = await offlineContentService.getOfflineContent(offlineContentId);
      
      if (!offlineContent) {
        return res.status(404).json({ 
          success: false, 
          message: 'Offline content not found'
        });
      }

      // Check if the content belongs to the user
      if (offlineContent.user.toString() !== userId) {
        return res.status(403).json({ 
          success: false, 
          message: 'Unauthorized access to offline content'
        });
      }

      return res.status(200).json({
        id: offlineContent._id,
        course: offlineContent.course,
        contentType: offlineContent.contentType,
        contentId: offlineContent.contentId,
        downloadStatus: offlineContent.downloadStatus,
        downloadProgress: offlineContent.downloadProgress,
        downloadedAt: offlineContent.downloadedAt,
        expiresAt: offlineContent.expiresAt,
        packageSize: offlineContent.packageSize,
        lastAccessedAt: offlineContent.lastAccessedAt,
        syncStatus: {
          lastSyncedAt: offlineContent.syncStatus?.lastSyncedAt,
          pendingSync: offlineContent.syncStatus?.pendingSync || false
        }
      });
    } catch (error) {
      console.error('Error getting offline content status:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to get offline content status'
      });
    }
  }

  /**
   * Get all offline content for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserOfflineContent(req, res) {
    try {
      const userId = req.user.id;
      
      const offlineContents = await offlineContentService.getUserOfflineContent(userId);
      
      const result = offlineContents.map(content => ({
        id: content._id,
        course: content.course,
        contentType: content.contentType,
        contentId: content.contentId,
        downloadStatus: content.downloadStatus,
        downloadProgress: content.downloadProgress,
        downloadedAt: content.downloadedAt,
        expiresAt: content.expiresAt,
        packageSize: content.packageSize,
        lastAccessedAt: content.lastAccessedAt,
        syncStatus: {
          lastSyncedAt: content.syncStatus?.lastSyncedAt,
          pendingSync: content.syncStatus?.pendingSync || false
        }
      }));

      return res.status(200).json(result);
    } catch (error) {
      console.error('Error getting user offline content:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to get user offline content'
      });
    }
  }

  /**
   * Get offline content for a specific course
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCourseOfflineContent(req, res) {
    try {
      const { courseId } = req.params;
      const userId = req.user.id;
      
      const offlineContents = await offlineContentService.getCourseOfflineContent(userId, courseId);
      
      const result = offlineContents.map(content => ({
        id: content._id,
        course: content.course,
        contentType: content.contentType,
        contentId: content.contentId,
        downloadStatus: content.downloadStatus,
        downloadProgress: content.downloadProgress,
        downloadedAt: content.downloadedAt,
        expiresAt: content.expiresAt,
        packageSize: content.packageSize,
        lastAccessedAt: content.lastAccessedAt,
        syncStatus: {
          lastSyncedAt: content.syncStatus?.lastSyncedAt,
          pendingSync: content.syncStatus?.pendingSync || false
        }
      }));

      return res.status(200).json(result);
    } catch (error) {
      console.error('Error getting course offline content:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to get course offline content'
      });
    }
  }

  /**
   * Download offline content package
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async downloadOfflineContent(req, res) {
    try {
      const { offlineContentId } = req.params;
      const userId = req.user.id;

      const offlineContent = await offlineContentService.getOfflineContent(offlineContentId);
      
      if (!offlineContent) {
        return res.status(404).json({ 
          success: false, 
          message: 'Offline content not found'
        });
      }

      // Check if the content belongs to the user
      if (offlineContent.user.toString() !== userId) {
        return res.status(403).json({ 
          success: false, 
          message: 'Unauthorized access to offline content'
        });
      }

      // Check if the content is ready for download
      if (offlineContent.downloadStatus !== 'completed') {
        return res.status(400).json({ 
          success: false, 
          message: 'Content is not ready for download',
          status: offlineContent.downloadStatus,
          progress: offlineContent.downloadProgress
        });
      }

      // Check if the content has expired
      if (offlineContent.isExpired()) {
        return res.status(400).json({ 
          success: false, 
          message: 'Content has expired'
        });
      }

      // Update last accessed timestamp
      await offlineContent.updateLastAccessed();

      // Send the file
      return res.download(offlineContent.packagePath);
    } catch (error) {
      console.error('Error downloading offline content:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to download offline content'
      });
    }
  }

  /**
   * Delete offline content
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteOfflineContent(req, res) {
    try {
      const { offlineContentId } = req.params;
      const userId = req.user.id;

      const offlineContent = await offlineContentService.getOfflineContent(offlineContentId);
      
      if (!offlineContent) {
        return res.status(404).json({ 
          success: false, 
          message: 'Offline content not found'
        });
      }

      // Check if the content belongs to the user
      if (offlineContent.user.toString() !== userId) {
        return res.status(403).json({ 
          success: false, 
          message: 'Unauthorized access to offline content'
        });
      }

      await offlineContentService.deleteOfflineContent(offlineContentId);

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error deleting offline content:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to delete offline content'
      });
    }
  }

  /**
   * Sync offline progress
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async syncOfflineProgress(req, res) {
    try {
      const { syncData } = req.body;
      const userId = req.user.id;

      const result = await offlineContentService.syncOfflineProgress(userId, syncData);

      return res.status(200).json(result);
    } catch (error) {
      console.error('Error syncing offline progress:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to sync offline progress'
      });
    }
  }

  /**
   * Get storage usage and quota
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getStorageInfo(req, res) {
    try {
      const userId = req.user.id;

      const storageUsed = await offlineContentService.getUserStorageUsed(userId);
      const storageQuota = await offlineContentService.getUserStorageQuota(userId);

      return res.status(200).json({
        storageUsed,
        storageQuota,
        storagePercentage: Math.round((storageUsed / storageQuota) * 100)
      });
    } catch (error) {
      console.error('Error getting storage info:', error);
      return res.status(400).json({ 
        success: false, 
        message: error.message || 'Failed to get storage info'
      });
    }
  }
}

module.exports = new OfflineContentController();
