/**
 * System Management Controller
 * Handles performance monitoring, security audits, and documentation generation
 */

const PerformanceMonitoringService = require('../services/performanceMonitoring.service');
const SecurityAuditService = require('../services/securityAudit.service');
const DocumentationGeneratorService = require('../services/documentationGenerator.service');
const logger = require('../utils/logger');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

/**
 * System Management Controller
 * Handles performance monitoring, security audits, documentation generation,
 * and missing admin APIs for system management
 */
class SystemManagementController {
  constructor() {
    this.performanceService = new PerformanceMonitoringService();
    this.securityService = new SecurityAuditService();
    this.documentationService = new DocumentationGeneratorService();
    this.maintenanceMode = false;
  }

  /**
   * Get performance metrics and statistics
   */
  async getPerformanceMetrics(req, res) {
    try {
      const { timeframe = '1h', includeSystemMetrics = true } = req.query;
      
      logger.info('Fetching performance metrics', {
        userId: req.user?.id,
        timeframe,
        includeSystemMetrics
      });

      // Get performance statistics
      const performanceStats = await this.performanceService.getPerformanceStats(timeframe);
      
      // Get system metrics if requested
      let systemMetrics = null;
      if (includeSystemMetrics === 'true') {
        systemMetrics = await this.performanceService.collectSystemMetrics();
      }

      // Check performance thresholds
      const thresholdAlerts = await this.performanceService.checkPerformanceThresholds();

      const response = {
        success: true,
        data: {
          performanceStats,
          systemMetrics,
          thresholdAlerts,
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to get performance metrics', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve performance metrics',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Run performance benchmarks
   */
  async runPerformanceBenchmarks(req, res) {
    try {
      const { benchmarkTypes = ['database', 'memory', 'fileIO', 'cpu'] } = req.body;
      
      logger.info('Running performance benchmarks', {
        userId: req.user?.id,
        benchmarkTypes
      });

      const benchmarkResults = {};

      // Run requested benchmarks
      for (const type of benchmarkTypes) {
        switch (type) {
          case 'database':
            benchmarkResults.database = await this.performanceService.runDatabaseBenchmark();
            break;
          case 'memory':
            benchmarkResults.memory = await this.performanceService.runMemoryBenchmark();
            break;
          case 'fileIO':
            benchmarkResults.fileIO = await this.performanceService.runFileIOBenchmark();
            break;
          case 'cpu':
            benchmarkResults.cpu = await this.performanceService.runCPUBenchmark();
            break;
          default:
            logger.warn('Unknown benchmark type requested', { type });
        }
      }

      const response = {
        success: true,
        data: {
          benchmarkResults,
          timestamp: new Date().toISOString(),
          duration: Object.values(benchmarkResults).reduce((total, result) => total + (result?.duration || 0), 0)
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to run performance benchmarks', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to run performance benchmarks',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Export performance data
   */
  async exportPerformanceData(req, res) {
    try {
      const { format = 'json', timeframe = '24h' } = req.query;
      
      logger.info('Exporting performance data', {
        userId: req.user?.id,
        format,
        timeframe
      });

      const exportData = await this.performanceService.exportPerformanceData(timeframe, format);

      // Set appropriate headers based on format
      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="performance-data-${Date.now()}.csv"`);
      } else {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="performance-data-${Date.now()}.json"`);
      }

      res.status(200).send(exportData);
    } catch (error) {
      logger.error('Failed to export performance data', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to export performance data',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Run security audit
   */
  async runSecurityAudit(req, res) {
    try {
      const { auditType = 'comprehensive', includeVulnerabilityScans = true } = req.body;
      
      logger.info('Running security audit', {
        userId: req.user?.id,
        auditType,
        includeVulnerabilityScans
      });

      // Run security audit
      const auditResults = await this.securityService.runSecurityAudit(auditType);
      
      // Run vulnerability scans if requested
      let vulnerabilityResults = null;
      if (includeVulnerabilityScans) {
        vulnerabilityResults = await this.securityService.runVulnerabilityScans();
      }

      // Generate security report
      const securityReport = await this.securityService.generateSecurityReport({
        auditResults,
        vulnerabilityResults
      });

      const response = {
        success: true,
        data: {
          auditResults,
          vulnerabilityResults,
          securityReport,
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to run security audit', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to run security audit',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get security monitoring data
   */
  async getSecurityMonitoring(req, res) {
    try {
      const { timeframe = '24h', includeThreats = true } = req.query;
      
      logger.info('Fetching security monitoring data', {
        userId: req.user?.id,
        timeframe,
        includeThreats
      });

      // Get security monitoring data
      const monitoringData = await this.securityService.getSecurityMonitoring(timeframe);
      
      // Get threat analysis if requested
      let threatAnalysis = null;
      if (includeThreats === 'true') {
        threatAnalysis = await this.securityService.analyzeThreatPatterns();
      }

      const response = {
        success: true,
        data: {
          monitoringData,
          threatAnalysis,
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to get security monitoring data', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve security monitoring data',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Generate API documentation
   */
  async generateApiDocumentation(req, res) {
    try {
      logger.info('Generating API documentation', {
        userId: req.user?.id
      });

      // Initialize documentation structure
      await this.documentationService.initializeDocumentation();
      
      // Generate API documentation
      const apiDocs = await this.documentationService.generateApiDocumentation();

      const response = {
        success: true,
        message: 'API documentation generated successfully',
        data: {
          openApiSpec: apiDocs.openApiSpec ? 'Generated' : 'Failed',
          markdownDocs: apiDocs.markdownDocs ? 'Generated' : 'Failed',
          postmanCollection: apiDocs.postmanCollection ? 'Generated' : 'Failed',
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to generate API documentation', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to generate API documentation',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Generate user training materials
   */
  async generateTrainingMaterials(req, res) {
    try {
      logger.info('Generating user training materials', {
        userId: req.user?.id
      });

      // Generate training materials
      const trainingMaterials = await this.documentationService.generateUserTrainingMaterials();

      const response = {
        success: true,
        message: 'User training materials generated successfully',
        data: {
          materialsGenerated: Object.keys(trainingMaterials),
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to generate training materials', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to generate user training materials',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Update all documentation
   */
  async updateDocumentation(req, res) {
    try {
      logger.info('Updating all documentation', {
        userId: req.user?.id
      });

      // Update documentation
      await this.documentationService.updateDocumentation();

      const response = {
        success: true,
        message: 'Documentation updated successfully',
        data: {
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to update documentation', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to update documentation',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get system health overview
   */
  async getSystemHealth(req, res) {
    try {
      logger.info('Fetching system health overview', {
        userId: req.user?.id
      });

      // Get performance metrics
      const performanceStats = await this.performanceService.getPerformanceStats('1h');
      const systemMetrics = await this.performanceService.collectSystemMetrics();
      const thresholdAlerts = await this.performanceService.checkPerformanceThresholds();

      // Get security status
      const securityMonitoring = await this.securityService.getSecurityMonitoring('1h');

      // Calculate overall health score
      const healthScore = this.calculateHealthScore({
        performanceStats,
        systemMetrics,
        thresholdAlerts,
        securityMonitoring
      });

      const response = {
        success: true,
        data: {
          healthScore,
          performance: {
            stats: performanceStats,
            systemMetrics,
            alerts: thresholdAlerts
          },
          security: {
            monitoring: securityMonitoring
          },
          timestamp: new Date().toISOString()
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Failed to get system health overview', {
        error: error.message,
        stack: error.stack,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve system health overview',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Calculate overall system health score
   */
  calculateHealthScore(data) {
    let score = 100;
    const factors = [];

    // Performance factors
    if (data.thresholdAlerts && data.thresholdAlerts.length > 0) {
      const criticalAlerts = data.thresholdAlerts.filter(alert => alert.severity === 'critical').length;
      const warningAlerts = data.thresholdAlerts.filter(alert => alert.severity === 'warning').length;
      
      score -= (criticalAlerts * 20) + (warningAlerts * 10);
      factors.push(`Performance alerts: ${criticalAlerts} critical, ${warningAlerts} warnings`);
    }

    // System metrics factors
    if (data.systemMetrics) {
      if (data.systemMetrics.memory && data.systemMetrics.memory.usagePercentage > 90) {
        score -= 15;
        factors.push('High memory usage');
      }
      if (data.systemMetrics.cpu && data.systemMetrics.cpu.usage > 90) {
        score -= 15;
        factors.push('High CPU usage');
      }
    }

    // Security factors
    if (data.securityMonitoring && data.securityMonitoring.threats) {
      const highThreats = data.securityMonitoring.threats.filter(threat => threat.level === 'high').length;
      const mediumThreats = data.securityMonitoring.threats.filter(threat => threat.level === 'medium').length;
      
      score -= (highThreats * 25) + (mediumThreats * 10);
      factors.push(`Security threats: ${highThreats} high, ${mediumThreats} medium`);
    }

    // Ensure score doesn't go below 0
    score = Math.max(0, score);

    return {
      score,
      status: score >= 90 ? 'excellent' : score >= 70 ? 'good' : score >= 50 ? 'fair' : 'poor',
      factors
    };
  }

  /**
   * Maintenance mode management
   * @route GET /api/admin/system/maintenance
   */
  async getMaintenanceStatus(req, res) {
    try {
      const maintenanceFile = path.join(process.cwd(), '.maintenance');
      let isMaintenanceMode = false;
      let maintenanceInfo = null;

      try {
        const data = await fs.readFile(maintenanceFile, 'utf8');
        maintenanceInfo = JSON.parse(data);
        isMaintenanceMode = true;
      } catch (error) {
        // File doesn't exist, not in maintenance mode
      }

      res.json({
        success: true,
        data: {
          isMaintenanceMode,
          maintenanceInfo,
          systemStatus: {
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            cpu: process.cpuUsage(),
            platform: os.platform(),
            version: process.version
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get maintenance status', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve maintenance status',
        error: error.message
      });
    }
  }

  /**
   * Enable/disable maintenance mode
   * @route POST /api/admin/system/maintenance
   */
  async setMaintenanceMode(req, res) {
    try {
      const { enabled, message, estimatedDuration, allowedIPs = [] } = req.body;
      const adminId = req.user._id;
      const maintenanceFile = path.join(process.cwd(), '.maintenance');

      if (enabled) {
        const maintenanceInfo = {
          enabled: true,
          message: message || 'System is under maintenance. Please try again later.',
          startTime: new Date().toISOString(),
          estimatedDuration,
          enabledBy: adminId,
          allowedIPs
        };

        await fs.writeFile(maintenanceFile, JSON.stringify(maintenanceInfo, null, 2));
        this.maintenanceMode = true;

        logger.info('Maintenance mode enabled', { adminId, maintenanceInfo });
      } else {
        try {
          await fs.unlink(maintenanceFile);
        } catch (error) {
          // File might not exist
        }
        this.maintenanceMode = false;

        logger.info('Maintenance mode disabled', { adminId });
      }

      res.json({
        success: true,
        message: `Maintenance mode ${enabled ? 'enabled' : 'disabled'} successfully`,
        data: {
          isMaintenanceMode: enabled
        }
      });
    } catch (error) {
      logger.error('Failed to set maintenance mode', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to set maintenance mode',
        error: error.message
      });
    }
  }

  /**
   * Backup management
   * @route GET /api/admin/system/backup
   */
  async getBackupStatus(req, res) {
    try {
      const backupDir = path.join(process.cwd(), 'backups');
      let backups = [];

      try {
        const files = await fs.readdir(backupDir);
        backups = await Promise.all(
          files
            .filter(file => file.endsWith('.backup'))
            .map(async (file) => {
              const filePath = path.join(backupDir, file);
              const stats = await fs.stat(filePath);
              return {
                name: file,
                size: stats.size,
                createdAt: stats.birthtime,
                type: file.includes('database') ? 'database' : 
                      file.includes('files') ? 'files' : 'full'
              };
            })
        );
      } catch (error) {
        // Backup directory doesn't exist
      }

      // Get backup configuration
      const backupConfig = {
        autoBackup: process.env.AUTO_BACKUP_ENABLED === 'true',
        schedule: process.env.BACKUP_SCHEDULE || '0 2 * * *', // Daily at 2 AM
        retention: parseInt(process.env.BACKUP_RETENTION_DAYS) || 30,
        location: backupDir
      };

      res.json({
        success: true,
        data: {
          backups: backups.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
          config: backupConfig,
          stats: {
            totalBackups: backups.length,
            totalSize: backups.reduce((sum, backup) => sum + backup.size, 0),
            lastBackup: backups.length > 0 ? backups[0].createdAt : null
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get backup status', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve backup status',
        error: error.message
      });
    }
  }

  /**
   * Create backup
   * @route POST /api/admin/system/backup
   */
  async createBackup(req, res) {
    try {
      const { type = 'full', description } = req.body;
      const adminId = req.user._id;
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupDir = path.join(process.cwd(), 'backups');
      
      // Ensure backup directory exists
      await fs.mkdir(backupDir, { recursive: true });

      let backupFile;
      let backupCommand;

      switch (type) {
        case 'database':
          backupFile = path.join(backupDir, `database-${timestamp}.backup`);
          backupCommand = `mongodump --uri="${process.env.MONGODB_URI}" --archive="${backupFile}" --gzip`;
          break;
        case 'files':
          backupFile = path.join(backupDir, `files-${timestamp}.backup`);
          backupCommand = `tar -czf "${backupFile}" uploads/ public/`;
          break;
        case 'full':
        default:
          backupFile = path.join(backupDir, `full-${timestamp}.backup`);
          // Create a comprehensive backup
          backupCommand = `tar -czf "${backupFile}" --exclude=node_modules --exclude=.git --exclude=backups .`;
          break;
      }

      logger.info('Starting backup creation', { type, backupFile, adminId });

      // Execute backup command
      const { stdout, stderr } = await execAsync(backupCommand);
      
      if (stderr && !stderr.includes('Warning')) {
        throw new Error(`Backup failed: ${stderr}`);
      }

      // Get backup file stats
      const stats = await fs.stat(backupFile);

      const backupInfo = {
        name: path.basename(backupFile),
        type,
        size: stats.size,
        createdAt: stats.birthtime,
        createdBy: adminId,
        description,
        status: 'completed'
      };

      logger.info('Backup created successfully', backupInfo);

      res.json({
        success: true,
        message: 'Backup created successfully',
        data: backupInfo
      });
    } catch (error) {
      logger.error('Failed to create backup', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to create backup',
        error: error.message
      });
    }
  }

  /**
   * System log viewer
   * @route GET /api/admin/system/logs
   */
  async getSystemLogs(req, res) {
    try {
      const {
        level = 'all',
        limit = 100,
        offset = 0,
        startDate,
        endDate,
        search
      } = req.query;

      const logDir = path.join(process.cwd(), 'logs');
      const logFiles = ['error.log', 'combined.log', 'access.log'];
      
      let logs = [];

      for (const logFile of logFiles) {
        try {
          const logPath = path.join(logDir, logFile);
          const content = await fs.readFile(logPath, 'utf8');
          const lines = content.split('\n').filter(line => line.trim());
          
          const parsedLogs = lines.map(line => {
            try {
              const logEntry = JSON.parse(line);
              return {
                ...logEntry,
                source: logFile
              };
            } catch {
              return {
                message: line,
                level: 'info',
                timestamp: new Date().toISOString(),
                source: logFile
              };
            }
          });

          logs = logs.concat(parsedLogs);
        } catch (error) {
          // Log file might not exist
        }
      }

      // Filter logs
      let filteredLogs = logs;

      if (level !== 'all') {
        filteredLogs = filteredLogs.filter(log => log.level === level);
      }

      if (search) {
        filteredLogs = filteredLogs.filter(log => 
          log.message?.toLowerCase().includes(search.toLowerCase())
        );
      }

      if (startDate) {
        filteredLogs = filteredLogs.filter(log => 
          new Date(log.timestamp) >= new Date(startDate)
        );
      }

      if (endDate) {
        filteredLogs = filteredLogs.filter(log => 
          new Date(log.timestamp) <= new Date(endDate)
        );
      }

      // Sort by timestamp (newest first)
      filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      // Apply pagination
      const paginatedLogs = filteredLogs.slice(
        parseInt(offset),
        parseInt(offset) + parseInt(limit)
      );

      res.json({
        success: true,
        data: {
          logs: paginatedLogs,
          pagination: {
            total: filteredLogs.length,
            limit: parseInt(limit),
            offset: parseInt(offset),
            hasMore: parseInt(offset) + parseInt(limit) < filteredLogs.length
          },
          stats: {
            error: logs.filter(log => log.level === 'error').length,
            warn: logs.filter(log => log.level === 'warn').length,
            info: logs.filter(log => log.level === 'info').length,
            debug: logs.filter(log => log.level === 'debug').length
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get system logs', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve system logs',
        error: error.message
      });
    }
  }

  /**
   * Health check endpoints
   * @route GET /api/admin/system/health-check
   */
  async performHealthCheck(req, res) {
    try {
      const { detailed = false } = req.query;
      
      const healthChecks = {
        timestamp: new Date().toISOString(),
        status: 'healthy',
        checks: {}
      };

      // Database connectivity
      try {
        const mongoose = require('mongoose');
        healthChecks.checks.database = {
          status: mongoose.connection.readyState === 1 ? 'healthy' : 'unhealthy',
          responseTime: Date.now(),
          details: detailed ? {
            readyState: mongoose.connection.readyState,
            host: mongoose.connection.host,
            port: mongoose.connection.port,
            name: mongoose.connection.name
          } : undefined
        };
      } catch (error) {
        healthChecks.checks.database = {
          status: 'unhealthy',
          error: error.message
        };
      }

      // Memory usage
      const memoryUsage = process.memoryUsage();
      const totalMemory = os.totalmem();
      const freeMemory = os.freemem();
      const memoryUsagePercent = ((totalMemory - freeMemory) / totalMemory) * 100;
      
      healthChecks.checks.memory = {
        status: memoryUsagePercent < 90 ? 'healthy' : 'warning',
        usagePercent: memoryUsagePercent.toFixed(2),
        details: detailed ? {
          rss: memoryUsage.rss,
          heapTotal: memoryUsage.heapTotal,
          heapUsed: memoryUsage.heapUsed,
          external: memoryUsage.external,
          totalMemory,
          freeMemory
        } : undefined
      };

      // Disk space
      try {
        const { stdout } = await execAsync('df -h /');
        const diskInfo = stdout.split('\n')[1].split(/\s+/);
        const diskUsagePercent = parseInt(diskInfo[4]);
        
        healthChecks.checks.disk = {
          status: diskUsagePercent < 90 ? 'healthy' : 'warning',
          usagePercent: diskUsagePercent,
          details: detailed ? {
            total: diskInfo[1],
            used: diskInfo[2],
            available: diskInfo[3]
          } : undefined
        };
      } catch (error) {
        healthChecks.checks.disk = {
          status: 'unknown',
          error: 'Unable to check disk space'
        };
      }

      // CPU load
      const loadAverage = os.loadavg();
      const cpuCount = os.cpus().length;
      const loadPercent = (loadAverage[0] / cpuCount) * 100;
      
      healthChecks.checks.cpu = {
        status: loadPercent < 80 ? 'healthy' : 'warning',
        loadPercent: loadPercent.toFixed(2),
        details: detailed ? {
          loadAverage,
          cpuCount,
          uptime: os.uptime()
        } : undefined
      };

      // External services (example)
      healthChecks.checks.externalServices = {
        status: 'healthy',
        details: detailed ? {
          email: 'healthy',
          storage: 'healthy',
          cdn: 'healthy'
        } : undefined
      };

      // Determine overall status
      const statuses = Object.values(healthChecks.checks).map(check => check.status);
      if (statuses.includes('unhealthy')) {
        healthChecks.status = 'unhealthy';
      } else if (statuses.includes('warning')) {
        healthChecks.status = 'warning';
      }

      const statusCode = healthChecks.status === 'healthy' ? 200 : 
                        healthChecks.status === 'warning' ? 200 : 503;

      res.status(statusCode).json({
        success: true,
        data: healthChecks
      });
    } catch (error) {
      logger.error('Failed to perform health check', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to perform health check',
        error: error.message
      });
    }
  }
}

module.exports = new SystemManagementController();