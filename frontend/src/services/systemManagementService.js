import axios from 'axios';
import { getAuthToken } from '../utils/auth';

/**
 * System Management Service for Phase 5.2 Implementation
 * Handles maintenance tools, backup management, performance monitoring, and health checks
 */
class SystemManagementService {
  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      timeout: 30000,
    });

    // Request interceptor for authentication
    this.api.interceptors.request.use(
      (config) => {
        const token = getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('System Management Service API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  // Retry mechanism for failed requests
  async retryRequest(requestFn, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // ===== MAINTENANCE TOOLS =====

  /**
   * Get system maintenance status
   * @returns {Promise<Object>} Maintenance status data
   */
  async getMaintenanceStatus() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/maintenance/status');
      return response.data;
    });
  }

  /**
   * Schedule maintenance window
   * @param {Object} maintenanceData - Maintenance schedule data
   * @returns {Promise<Object>} Scheduled maintenance info
   */
  async scheduleMaintenanceWindow(maintenanceData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/maintenance/schedule', maintenanceData);
      return response.data;
    });
  }

  /**
   * Enable maintenance mode
   * @param {Object} maintenanceConfig - Maintenance mode configuration
   * @returns {Promise<Object>} Maintenance mode status
   */
  async enableMaintenanceMode(maintenanceConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/maintenance/enable', maintenanceConfig);
      return response.data;
    });
  }

  /**
   * Disable maintenance mode
   * @returns {Promise<Object>} Maintenance mode status
   */
  async disableMaintenanceMode() {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/maintenance/disable');
      return response.data;
    });
  }

  /**
   * Get maintenance history
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Maintenance history data
   */
  async getMaintenanceHistory(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/maintenance/history', { params });
      return response.data;
    });
  }

  /**
   * Run system diagnostics
   * @returns {Promise<Object>} Diagnostic results
   */
  async runSystemDiagnostics() {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/maintenance/diagnostics');
      return response.data;
    });
  }

  /**
   * Clear system cache
   * @param {Object} cacheOptions - Cache clearing options
   * @returns {Promise<Object>} Cache clearing result
   */
  async clearSystemCache(cacheOptions = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/maintenance/clear-cache', cacheOptions);
      return response.data;
    });
  }

  // ===== BACKUP MANAGEMENT =====

  /**
   * Get backup status and configuration
   * @returns {Promise<Object>} Backup status data
   */
  async getBackupStatus() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/backup/status');
      return response.data;
    });
  }

  /**
   * Get backup history
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Backup history data
   */
  async getBackupHistory(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/backup/history', { params });
      return response.data;
    });
  }

  /**
   * Create manual backup
   * @param {Object} backupOptions - Backup configuration options
   * @returns {Promise<Object>} Backup creation result
   */
  async createManualBackup(backupOptions = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/backup/create', backupOptions);
      return response.data;
    });
  }

  /**
   * Schedule automatic backups
   * @param {Object} scheduleData - Backup schedule configuration
   * @returns {Promise<Object>} Backup schedule result
   */
  async scheduleBackups(scheduleData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/backup/schedule', scheduleData);
      return response.data;
    });
  }

  /**
   * Restore from backup
   * @param {string} backupId - Backup ID to restore from
   * @param {Object} restoreOptions - Restore configuration options
   * @returns {Promise<Object>} Restore operation result
   */
  async restoreFromBackup(backupId, restoreOptions = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/admin/system/backup/restore/${backupId}`, restoreOptions);
      return response.data;
    });
  }

  /**
   * Delete backup
   * @param {string} backupId - Backup ID to delete
   * @returns {Promise<Object>} Deletion result
   */
  async deleteBackup(backupId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/admin/system/backup/${backupId}`);
      return response.data;
    });
  }

  /**
   * Download backup file
   * @param {string} backupId - Backup ID to download
   * @returns {Promise<Blob>} Backup file
   */
  async downloadBackup(backupId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/admin/system/backup/download/${backupId}`, {
        responseType: 'blob'
      });
      return response.data;
    });
  }

  /**
   * Verify backup integrity
   * @param {string} backupId - Backup ID to verify
   * @returns {Promise<Object>} Verification result
   */
  async verifyBackupIntegrity(backupId) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/admin/system/backup/verify/${backupId}`);
      return response.data;
    });
  }

  // ===== PERFORMANCE MONITORING =====

  /**
   * Get system performance metrics
   * @param {Object} params - Query parameters (time range, metrics type)
   * @returns {Promise<Object>} Performance metrics data
   */
  async getPerformanceMetrics(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/performance/metrics', { params });
      return response.data;
    });
  }

  /**
   * Get real-time system status
   * @returns {Promise<Object>} Real-time system status
   */
  async getRealTimeStatus() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/performance/realtime');
      return response.data;
    });
  }

  /**
   * Get performance alerts
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Performance alerts data
   */
  async getPerformanceAlerts(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/performance/alerts', { params });
      return response.data;
    });
  }

  /**
   * Configure performance monitoring settings
   * @param {Object} monitoringConfig - Monitoring configuration
   * @returns {Promise<Object>} Configuration result
   */
  async configurePerformanceMonitoring(monitoringConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.put('/admin/system/performance/config', monitoringConfig);
      return response.data;
    });
  }

  /**
   * Get performance monitoring configuration
   * @returns {Promise<Object>} Current monitoring configuration
   */
  async getPerformanceMonitoringConfig() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/performance/config');
      return response.data;
    });
  }

  /**
   * Generate performance report
   * @param {Object} reportParams - Report generation parameters
   * @returns {Promise<Object>} Performance report data
   */
  async generatePerformanceReport(reportParams) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/performance/report', reportParams);
      return response.data;
    });
  }

  /**
   * Export performance data
   * @param {Object} exportParams - Export parameters
   * @returns {Promise<Blob>} Export file
   */
  async exportPerformanceData(exportParams) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/performance/export', exportParams, {
        responseType: 'blob'
      });
      return response.data;
    });
  }

  // ===== HEALTH CHECKS =====

  /**
   * Get comprehensive system health check
   * @returns {Promise<Object>} System health data
   */
  async getSystemHealthCheck() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/health-check');
      return response.data;
    });
  }

  /**
   * Get database health status
   * @returns {Promise<Object>} Database health data
   */
  async getDatabaseHealth() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/health-check/database');
      return response.data;
    });
  }

  /**
   * Get API health status
   * @returns {Promise<Object>} API health data
   */
  async getAPIHealth() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/health-check/api');
      return response.data;
    });
  }

  /**
   * Get external services health status
   * @returns {Promise<Object>} External services health data
   */
  async getExternalServicesHealth() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/health-check/external-services');
      return response.data;
    });
  }

  /**
   * Get storage health status
   * @returns {Promise<Object>} Storage health data
   */
  async getStorageHealth() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/health-check/storage');
      return response.data;
    });
  }

  /**
   * Run custom health check
   * @param {Object} healthCheckConfig - Custom health check configuration
   * @returns {Promise<Object>} Health check result
   */
  async runCustomHealthCheck(healthCheckConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/health-check/custom', healthCheckConfig);
      return response.data;
    });
  }

  /**
   * Get health check history
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Health check history data
   */
  async getHealthCheckHistory(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/health-check/history', { params });
      return response.data;
    });
  }

  /**
   * Configure health check alerts
   * @param {Object} alertConfig - Alert configuration
   * @returns {Promise<Object>} Alert configuration result
   */
  async configureHealthCheckAlerts(alertConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.put('/admin/system/health-check/alerts', alertConfig);
      return response.data;
    });
  }

  // ===== SYSTEM LOGS =====

  /**
   * Get system logs
   * @param {Object} params - Query parameters (log level, date range, etc.)
   * @returns {Promise<Object>} System logs data
   */
  async getSystemLogs(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/logs', { params });
      return response.data;
    });
  }

  /**
   * Download system logs
   * @param {Object} downloadParams - Download parameters
   * @returns {Promise<Blob>} Log file
   */
  async downloadSystemLogs(downloadParams) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/logs/download', downloadParams, {
        responseType: 'blob'
      });
      return response.data;
    });
  }

  /**
   * Clear old system logs
   * @param {Object} clearParams - Log clearing parameters
   * @returns {Promise<Object>} Log clearing result
   */
  async clearSystemLogs(clearParams) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/system/logs/clear', clearParams);
      return response.data;
    });
  }

  // ===== SYSTEM OVERVIEW =====

  /**
   * Get comprehensive system overview
   * @returns {Promise<Object>} System overview data
   */
  async getSystemOverview() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/overview');
      return response.data;
    });
  }

  /**
   * Get system configuration
   * @returns {Promise<Object>} System configuration data
   */
  async getSystemConfiguration() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/system/configuration');
      return response.data;
    });
  }

  /**
   * Update system configuration
   * @param {Object} configData - Configuration data to update
   * @returns {Promise<Object>} Updated configuration
   */
  async updateSystemConfiguration(configData) {
    return this.retryRequest(async () => {
      const response = await this.api.put('/admin/system/configuration', configData);
      return response.data;
    });
  }
}

// Create and export singleton instance
const systemManagementService = new SystemManagementService();

export { systemManagementService };
export default systemManagementService;