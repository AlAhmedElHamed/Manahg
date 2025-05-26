const contentVersionService = require('../services/content-version.service');

/**
 * Content Version Controller
 * Handles API requests for content versioning and revision history
 */
class ContentVersionController {
  /**
   * Create a new version of content
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async createVersion(req, res) {
    try {
      const { contentId, contentType } = req.params;
      const { commitMessage, isMajorVersion, tags } = req.body;
      
      const version = await contentVersionService.createVersion(
        contentId,
        contentType,
        req.user._id,
        {
          commitMessage,
          isMajorVersion,
          tags
        }
      );
      
      res.status(201).json({
        success: true,
        version
      });
    } catch (error) {
      console.error('Error creating version:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create version',
        error: error.message
      });
    }
  }

  /**
   * Get versions of content
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getVersions(req, res) {
    try {
      const { contentId, contentType } = req.params;
      const { page, limit, isMajorVersion, isPublished, tags, sortAscending } = req.query;
      
      const result = await contentVersionService.getVersions(
        contentId,
        contentType,
        {
          page: page ? parseInt(page) : 1,
          limit: limit ? parseInt(limit) : 20,
          isMajorVersion: isMajorVersion === 'true',
          isPublished: isPublished === 'true',
          tags: tags ? tags.split(',') : [],
          sortAscending: sortAscending === 'true'
        }
      );
      
      res.status(200).json({
        success: true,
        versions: result.versions,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error getting versions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get versions',
        error: error.message
      });
    }
  }

  /**
   * Get a specific version
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getVersion(req, res) {
    try {
      const { versionId } = req.params;
      
      const version = await contentVersionService.getVersion(versionId);
      
      res.status(200).json({
        success: true,
        version
      });
    } catch (error) {
      console.error('Error getting version:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get version',
        error: error.message
      });
    }
  }

  /**
   * Restore content to a specific version
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async restoreVersion(req, res) {
    try {
      const { versionId } = req.params;
      const { createNewVersion } = req.body;
      
      const result = await contentVersionService.restoreVersion(
        versionId,
        req.user._id,
        createNewVersion !== false
      );
      
      res.status(200).json({
        success: true,
        content: result.content,
        version: result.version,
        preRestoreVersion: result.preRestoreVersion
      });
    } catch (error) {
      console.error('Error restoring version:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to restore version',
        error: error.message
      });
    }
  }

  /**
   * Compare two versions
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async compareVersions(req, res) {
    try {
      const { versionId1, versionId2 } = req.params;
      
      const comparison = await contentVersionService.compareVersions(
        versionId1,
        versionId2
      );
      
      res.status(200).json({
        success: true,
        comparison
      });
    } catch (error) {
      console.error('Error comparing versions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to compare versions',
        error: error.message
      });
    }
  }

  /**
   * Publish a version
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async publishVersion(req, res) {
    try {
      const { versionId } = req.params;
      
      const version = await contentVersionService.publishVersion(
        versionId,
        req.user._id
      );
      
      res.status(200).json({
        success: true,
        version
      });
    } catch (error) {
      console.error('Error publishing version:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to publish version',
        error: error.message
      });
    }
  }

  /**
   * Delete a version
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async deleteVersion(req, res) {
    try {
      const { versionId } = req.params;
      
      await contentVersionService.deleteVersion(versionId);
      
      res.status(200).json({
        success: true,
        message: 'Version deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting version:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete version',
        error: error.message
      });
    }
  }
}

module.exports = new ContentVersionController();
