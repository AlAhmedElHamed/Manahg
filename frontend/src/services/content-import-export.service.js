import axios from 'axios';

/**
 * Service for handling content import/export operations
 */
class ContentImportExportService {
  /**
   * Import content from a file
   * @param {FormData} formData - Form data with file and import options
   * @param {Function} onUploadProgress - Progress callback function
   * @returns {Promise<Object>} Import job data
   */
  async importContent(formData, onUploadProgress) {
    try {
      const response = await axios.post('/api/content-import-export/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress
      });
      
      return response.data;
    } catch (error) {
      console.error('Error importing content:', error);
      throw error;
    }
  }

  /**
   * Export content
   * @param {Object} exportOptions - Export options
   * @returns {Promise<Object>} Export job data
   */
  async exportContent(exportOptions) {
    try {
      const response = await axios.post('/api/content-import-export/export', exportOptions);
      return response.data;
    } catch (error) {
      console.error('Error exporting content:', error);
      throw error;
    }
  }

  /**
   * Get job status
   * @param {String} jobId - Job ID
   * @returns {Promise<Object>} Job status data
   */
  async getJobStatus(jobId) {
    try {
      const response = await axios.get(`/api/content-import-export/job/${jobId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting job status:', error);
      throw error;
    }
  }

  /**
   * Get user's jobs
   * @param {Object} filters - Optional filters
   * @returns {Promise<Object>} Jobs data
   */
  async getUserJobs(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters.jobType) {
        queryParams.append('jobType', filters.jobType);
      }
      
      if (filters.status) {
        queryParams.append('status', filters.status);
      }
      
      if (filters.limit) {
        queryParams.append('limit', filters.limit);
      }
      
      const queryString = queryParams.toString();
      const url = `/api/content-import-export/jobs${queryString ? `?${queryString}` : ''}`;
      
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error getting user jobs:', error);
      throw error;
    }
  }

  /**
   * Download export file
   * @param {String} jobId - Job ID
   */
  async downloadExportFile(jobId) {
    try {
      // Use window.open to trigger file download
      window.open(`/api/content-import-export/download/${jobId}`, '_blank');
    } catch (error) {
      console.error('Error downloading export file:', error);
      throw error;
    }
  }

  /**
   * Delete job
   * @param {String} jobId - Job ID
   * @returns {Promise<Object>} Response data
   */
  async deleteJob(jobId) {
    try {
      const response = await axios.delete(`/api/content-import-export/job/${jobId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting job:', error);
      throw error;
    }
  }
}

export default new ContentImportExportService();
