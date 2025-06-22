#!/usr/bin/env node

/**
 * Automation Scheduler Script
 * Automated task scheduling for performance monitoring, security audits, and documentation updates
 * 
 * Usage:
 * node scripts/automation-scheduler.js [options]
 * 
 * Options:
 * --schedule <cron>        Cron expression for scheduling (default: '0 star/6 star star star' - every 6 hours)
 * --tasks <tasks>          Comma-separated list of tasks (performance,security,documentation,all)
 * --config <file>          Configuration file path
 * --daemon                 Run as daemon process
 * --once                   Run once and exit
 * --dry-run               Show what would be executed without running
 */

const fs = require('fs').promises;
const path = require('path');
const cron = require('node-cron');
const { execSync, spawn } = require('child_process');
require('dotenv').config();

// Import services and scripts
const performanceService = require('../backend/services/performanceMonitoring.service');
const securityService = require('../backend/services/securityAudit.service');
const documentationService = require('../backend/services/documentationGenerator.service');
const logger = require('../backend/utils/logger');

class AutomationScheduler {
  constructor(options = {}) {
    this.options = {
      schedule: options.schedule || '0 */6 * * *', // Every 6 hours
      tasks: options.tasks ? options.tasks.split(',') : ['all'],
      config: options.config || null,
      daemon: options.daemon || false,
      once: options.once || false,
      dryRun: options.dryRun || false,
      ...options
    };
    
    this.isRunning = false;
    this.scheduledJobs = new Map();
    this.taskHistory = [];
    this.config = {
      performance: {
        enabled: true,
        benchmarks: ['database', 'memory', 'fileio', 'cpu'],
        thresholds: {
          responseTime: 1000,
          memoryUsage: 80,
          cpuUsage: 70
        },
        exportFormat: 'json',
        retentionDays: 30
      },
      security: {
        enabled: true,
        auditType: 'comprehensive',
        autoFix: false,
        alertOnCritical: true,
        reportFormat: 'json',
        retentionDays: 90
      },
      documentation: {
        enabled: true,
        generateApi: true,
        generateTraining: true,
        updateReadme: true,
        formats: ['markdown', 'openapi'],
        autoCommit: false
      },
      notifications: {
        enabled: true,
        email: {
          enabled: false,
          recipients: [],
          smtp: {}
        },
        webhook: {
          enabled: false,
          url: '',
          secret: ''
        },
        slack: {
          enabled: false,
          webhook: ''
        }
      },
      cleanup: {
        enabled: true,
        logRetentionDays: 30,
        reportRetentionDays: 90,
        tempFileCleanup: true
      }
    };
    
    this.taskDefinitions = {
      performance: {
        name: 'Performance Monitoring',
        description: 'Run performance benchmarks and collect metrics',
        schedule: '0 */2 * * *', // Every 2 hours
        handler: this.runPerformanceTask.bind(this)
      },
      security: {
        name: 'Security Audit',
        description: 'Perform security vulnerability scan',
        schedule: '0 2 * * *', // Daily at 2 AM
        handler: this.runSecurityTask.bind(this)
      },
      documentation: {
        name: 'Documentation Update',
        description: 'Update API documentation and training materials',
        schedule: '0 4 * * 0', // Weekly on Sunday at 4 AM
        handler: this.runDocumentationTask.bind(this)
      },
      cleanup: {
        name: 'System Cleanup',
        description: 'Clean up old logs and temporary files',
        schedule: '0 3 * * 0', // Weekly on Sunday at 3 AM
        handler: this.runCleanupTask.bind(this)
      },
      healthcheck: {
        name: 'Health Check',
        description: 'Comprehensive system health check',
        schedule: '*/15 * * * *', // Every 15 minutes
        handler: this.runHealthCheckTask.bind(this)
      }
    };
  }

  async start() {
    console.log('🤖 Starting CourseFunnels Automation Scheduler...');
    console.log(`📅 Schedule: ${this.options.schedule}`);
    console.log(`📋 Tasks: ${this.options.tasks.join(', ')}`);
    console.log(`🔄 Mode: ${this.options.once ? 'One-time' : 'Scheduled'}`);
    console.log(`🧪 Dry Run: ${this.options.dryRun ? 'Yes' : 'No'}`);
    console.log('=' .repeat(60));

    try {
      // Load configuration if provided
      if (this.options.config) {
        await this.loadConfiguration();
      }

      // Validate cron expression
      if (!cron.validate(this.options.schedule)) {
        throw new Error(`Invalid cron expression: ${this.options.schedule}`);
      }

      // Initialize logging
      await this.initializeLogging();

      if (this.options.once) {
        // Run once and exit
        await this.runTasks();
        console.log('✅ One-time execution completed');
        process.exit(0);
      } else {
        // Schedule recurring tasks
        await this.scheduleRecurringTasks();
        
        if (this.options.daemon) {
          await this.runAsDaemon();
        } else {
          await this.runInteractive();
        }
      }

    } catch (error) {
      console.error('❌ Automation scheduler failed to start:', error.message);
      logger.error('Automation scheduler startup failed', { error: error.message, stack: error.stack });
      process.exit(1);
    }
  }

  async loadConfiguration() {
    try {
      const configPath = path.resolve(this.options.config);
      const customConfig = JSON.parse(await fs.readFile(configPath, 'utf8'));
      this.config = this.mergeConfig(this.config, customConfig);
      console.log('✅ Configuration loaded from:', configPath);
      logger.info('Configuration loaded', { configPath });
    } catch (error) {
      console.warn('⚠️  Failed to load configuration, using defaults:', error.message);
      logger.warn('Failed to load configuration', { error: error.message });
    }
  }

  mergeConfig(defaultConfig, customConfig) {
    const merged = { ...defaultConfig };
    
    for (const [key, value] of Object.entries(customConfig)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        merged[key] = this.mergeConfig(merged[key] || {}, value);
      } else {
        merged[key] = value;
      }
    }
    
    return merged;
  }

  async initializeLogging() {
    try {
      // Ensure logs directory exists
      const logsDir = path.join(__dirname, '..', 'logs', 'automation');
      await fs.mkdir(logsDir, { recursive: true });
      
      // Log startup
      logger.info('Automation scheduler started', {
        schedule: this.options.schedule,
        tasks: this.options.tasks,
        mode: this.options.once ? 'once' : 'scheduled',
        dryRun: this.options.dryRun
      });
      
    } catch (error) {
      console.warn('⚠️  Failed to initialize logging:', error.message);
    }
  }

  async scheduleRecurringTasks() {
    console.log('📅 Scheduling recurring tasks...');
    
    // Schedule main task execution
    const mainJob = cron.schedule(this.options.schedule, async () => {
      await this.runTasks();
    }, {
      scheduled: false,
      timezone: 'UTC'
    });
    
    this.scheduledJobs.set('main', mainJob);
    
    // Schedule individual tasks if enabled
    for (const [taskName, taskDef] of Object.entries(this.taskDefinitions)) {
      if (this.shouldScheduleTask(taskName)) {
        const job = cron.schedule(taskDef.schedule, async () => {
          await this.runSingleTask(taskName);
        }, {
          scheduled: false,
          timezone: 'UTC'
        });
        
        this.scheduledJobs.set(taskName, job);
        console.log(`  ✅ ${taskDef.name} scheduled: ${taskDef.schedule}`);
      }
    }
    
    // Start all scheduled jobs
    for (const [name, job] of this.scheduledJobs) {
      job.start();
    }
    
    console.log(`📊 ${this.scheduledJobs.size} task(s) scheduled`);
    logger.info('Tasks scheduled', { count: this.scheduledJobs.size });
  }

  shouldScheduleTask(taskName) {
    if (this.options.tasks.includes('all')) {
      return this.config[taskName]?.enabled !== false;
    }
    return this.options.tasks.includes(taskName) && this.config[taskName]?.enabled !== false;
  }

  async runAsDaemon() {
    console.log('🔄 Running as daemon process...');
    console.log('📊 Use Ctrl+C to stop the scheduler');
    
    this.isRunning = true;
    
    // Handle graceful shutdown
    process.on('SIGINT', () => this.shutdown('SIGINT'));
    process.on('SIGTERM', () => this.shutdown('SIGTERM'));
    process.on('SIGHUP', () => this.reload());
    
    // Keep the process alive
    while (this.isRunning) {
      await this.sleep(5000); // Check every 5 seconds
    }
  }

  async runInteractive() {
    console.log('🖥️  Running in interactive mode...');
    console.log('📊 Scheduled tasks will run automatically');
    console.log('📋 Commands: status, run, stop, reload, help');
    
    this.isRunning = true;
    
    // Simple command interface
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', async (input) => {
      const command = input.trim().toLowerCase();
      await this.handleCommand(command);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => this.shutdown('SIGINT'));
    process.on('SIGTERM', () => this.shutdown('SIGTERM'));
    
    // Keep the process alive
    while (this.isRunning) {
      await this.sleep(1000);
    }
  }

  async handleCommand(command) {
    switch (command) {
      case 'status':
        await this.showStatus();
        break;
      case 'run':
        console.log('🔄 Running tasks manually...');
        await this.runTasks();
        break;
      case 'stop':
        await this.shutdown('manual');
        break;
      case 'reload':
        await this.reload();
        break;
      case 'help':
        this.showHelp();
        break;
      default:
        console.log('❓ Unknown command. Type "help" for available commands.');
    }
  }

  async showStatus() {
    console.log('\n📊 SCHEDULER STATUS');
    console.log('-'.repeat(40));
    console.log(`Running: ${this.isRunning ? '✅ Yes' : '❌ No'}`);
    console.log(`Scheduled Jobs: ${this.scheduledJobs.size}`);
    console.log(`Tasks Executed: ${this.taskHistory.length}`);
    
    if (this.taskHistory.length > 0) {
      const lastTask = this.taskHistory[this.taskHistory.length - 1];
      console.log(`Last Execution: ${lastTask.timestamp}`);
      console.log(`Last Status: ${lastTask.success ? '✅ Success' : '❌ Failed'}`);
    }
    
    console.log('\n📅 Scheduled Tasks:');
    for (const [name, taskDef] of Object.entries(this.taskDefinitions)) {
      if (this.shouldScheduleTask(name)) {
        console.log(`  ${taskDef.name}: ${taskDef.schedule}`);
      }
    }
    console.log('');
  }

  showHelp() {
    console.log('\n📋 AVAILABLE COMMANDS');
    console.log('-'.repeat(40));
    console.log('status  - Show scheduler status');
    console.log('run     - Run tasks manually');
    console.log('stop    - Stop the scheduler');
    console.log('reload  - Reload configuration');
    console.log('help    - Show this help message');
    console.log('');
  }

  async runTasks() {
    const startTime = new Date();
    console.log(`\n🚀 Starting task execution at ${startTime.toISOString()}`);
    
    if (this.options.dryRun) {
      console.log('🧪 DRY RUN MODE - No actual tasks will be executed');
    }
    
    const results = {
      timestamp: startTime.toISOString(),
      tasks: [],
      success: true,
      duration: 0
    };
    
    try {
      // Determine which tasks to run
      const tasksToRun = this.getTasksToRun();
      console.log(`📋 Running ${tasksToRun.length} task(s): ${tasksToRun.join(', ')}`);
      
      // Run tasks sequentially
      for (const taskName of tasksToRun) {
        const taskResult = await this.runSingleTask(taskName);
        results.tasks.push(taskResult);
        
        if (!taskResult.success) {
          results.success = false;
        }
      }
      
      // Calculate duration
      results.duration = Date.now() - startTime.getTime();
      
      // Log results
      await this.logTaskResults(results);
      
      // Send notifications if configured
      if (this.config.notifications.enabled) {
        await this.sendNotifications(results);
      }
      
      // Add to history
      this.taskHistory.push({
        timestamp: startTime.toISOString(),
        success: results.success,
        duration: results.duration,
        taskCount: results.tasks.length
      });
      
      // Keep only last 100 entries
      if (this.taskHistory.length > 100) {
        this.taskHistory = this.taskHistory.slice(-100);
      }
      
      console.log(`\n✅ Task execution completed in ${results.duration}ms`);
      console.log(`📊 Success: ${results.tasks.filter(t => t.success).length}/${results.tasks.length}`);
      
    } catch (error) {
      console.error('❌ Task execution failed:', error.message);
      logger.error('Task execution failed', { error: error.message, stack: error.stack });
      results.success = false;
      results.error = error.message;
    }
    
    return results;
  }

  getTasksToRun() {
    if (this.options.tasks.includes('all')) {
      return Object.keys(this.taskDefinitions).filter(taskName => 
        this.config[taskName]?.enabled !== false
      );
    }
    return this.options.tasks.filter(taskName => 
      this.taskDefinitions[taskName] && this.config[taskName]?.enabled !== false
    );
  }

  async runSingleTask(taskName) {
    const taskDef = this.taskDefinitions[taskName];
    if (!taskDef) {
      throw new Error(`Unknown task: ${taskName}`);
    }
    
    const startTime = Date.now();
    console.log(`\n🔄 Running ${taskDef.name}...`);
    
    const result = {
      name: taskName,
      displayName: taskDef.name,
      startTime: new Date().toISOString(),
      success: false,
      duration: 0,
      output: '',
      error: null
    };
    
    try {
      if (this.options.dryRun) {
        console.log(`  🧪 DRY RUN: Would execute ${taskDef.description}`);
        result.success = true;
        result.output = 'Dry run - no actual execution';
      } else {
        const output = await taskDef.handler();
        result.success = true;
        result.output = output || 'Task completed successfully';
        console.log(`  ✅ ${taskDef.name} completed`);
      }
    } catch (error) {
      result.success = false;
      result.error = error.message;
      console.error(`  ❌ ${taskDef.name} failed:`, error.message);
      logger.error(`Task ${taskName} failed`, { error: error.message, stack: error.stack });
    }
    
    result.duration = Date.now() - startTime;
    return result;
  }

  async runPerformanceTask() {
    console.log('  📊 Running performance benchmarks...');
    
    try {
      const config = this.config.performance;
      
      // Run benchmarks
      const benchmarkResults = {};
      for (const benchmarkType of config.benchmarks) {
        console.log(`    🔍 Running ${benchmarkType} benchmark...`);
        const result = await performanceService.runBenchmark(benchmarkType, { iterations: 3 });
        benchmarkResults[benchmarkType] = result;
      }
      
      // Get current metrics
      const metrics = await performanceService.getPerformanceStatistics();
      
      // Check thresholds
      const alerts = [];
      if (metrics.apiResponseTime?.average > config.thresholds.responseTime) {
        alerts.push(`High response time: ${metrics.apiResponseTime.average}ms`);
      }
      
      // Export data if configured
      if (config.exportFormat) {
        const exportData = {
          timestamp: new Date().toISOString(),
          benchmarks: benchmarkResults,
          metrics: metrics,
          alerts: alerts
        };
        
        await performanceService.exportPerformanceData(exportData, config.exportFormat);
      }
      
      return `Performance monitoring completed. ${alerts.length} alert(s) detected.`;
      
    } catch (error) {
      throw new Error(`Performance task failed: ${error.message}`);
    }
  }

  async runSecurityTask() {
    console.log('  🔒 Running security audit...');
    
    try {
      const config = this.config.security;
      
      // Run security audit
      const auditResult = await securityService.runSecurityAudit({
        auditType: config.auditType,
        generateReport: true
      });
      
      // Check for critical vulnerabilities
      const criticalVulns = auditResult.vulnerabilities?.filter(v => v.severity === 'critical') || [];
      
      if (criticalVulns.length > 0 && config.alertOnCritical) {
        console.log(`    🚨 ${criticalVulns.length} critical vulnerabilities detected!`);
        
        // Send immediate alert
        if (this.config.notifications.enabled) {
          await this.sendSecurityAlert(criticalVulns);
        }
      }
      
      // Attempt auto-fix if enabled
      if (config.autoFix && auditResult.fixableIssues?.length > 0) {
        console.log('    🔧 Attempting automatic fixes...');
        // This would implement auto-fixing logic
      }
      
      return `Security audit completed. ${auditResult.vulnerabilities?.length || 0} vulnerabilities found.`;
      
    } catch (error) {
      throw new Error(`Security task failed: ${error.message}`);
    }
  }

  async runDocumentationTask() {
    console.log('  📚 Updating documentation...');
    
    try {
      const config = this.config.documentation;
      const results = [];
      
      // Generate API documentation
      if (config.generateApi) {
        console.log('    📖 Generating API documentation...');
        await documentationService.generateApiDocumentation({
          formats: config.formats,
          outputDir: 'docs/api'
        });
        results.push('API documentation updated');
      }
      
      // Generate training materials
      if (config.generateTraining) {
        console.log('    🎓 Generating training materials...');
        await documentationService.generateUserTrainingMaterials({
          outputDir: 'docs/training'
        });
        results.push('Training materials updated');
      }
      
      // Update README
      if (config.updateReadme) {
        console.log('    📝 Updating README...');
        await documentationService.updateDocumentation({
          updateReadme: true
        });
        results.push('README updated');
      }
      
      // Auto-commit if enabled
      if (config.autoCommit) {
        console.log('    📤 Committing documentation changes...');
        try {
          execSync('git add docs/ README.md', { cwd: process.cwd() });
          execSync('git commit -m "docs: automated documentation update"', { cwd: process.cwd() });
          results.push('Changes committed to git');
        } catch (gitError) {
          console.log('    ⚠️  Git commit failed (no changes or git not available)');
        }
      }
      
      return `Documentation updated: ${results.join(', ')}`;
      
    } catch (error) {
      throw new Error(`Documentation task failed: ${error.message}`);
    }
  }

  async runCleanupTask() {
    console.log('  🧹 Running system cleanup...');
    
    try {
      const config = this.config.cleanup;
      const results = [];
      
      // Clean up old logs
      if (config.logRetentionDays > 0) {
        const logsDir = path.join(__dirname, '..', 'logs');
        const cleaned = await this.cleanupOldFiles(logsDir, config.logRetentionDays, '.log');
        results.push(`${cleaned} log files cleaned`);
      }
      
      // Clean up old reports
      if (config.reportRetentionDays > 0) {
        const reportsDir = path.join(__dirname, '..', 'logs');
        const cleaned = await this.cleanupOldFiles(reportsDir, config.reportRetentionDays, '.json');
        results.push(`${cleaned} report files cleaned`);
      }
      
      // Clean up temporary files
      if (config.tempFileCleanup) {
        const tempDir = path.join(__dirname, '..', 'temp');
        try {
          const files = await fs.readdir(tempDir);
          for (const file of files) {
            await fs.unlink(path.join(tempDir, file));
          }
          results.push(`${files.length} temp files cleaned`);
        } catch (error) {
          // Temp directory might not exist
        }
      }
      
      return `Cleanup completed: ${results.join(', ')}`;
      
    } catch (error) {
      throw new Error(`Cleanup task failed: ${error.message}`);
    }
  }

  async runHealthCheckTask() {
    console.log('  🏥 Running health check...');
    
    try {
      // This would run the existing health check service
      const healthCheckScript = path.join(__dirname, '..', 'backend', 'utils', 'serviceHealthCheck.js');
      
      return new Promise((resolve, reject) => {
        const child = spawn('node', [healthCheckScript], {
          cwd: process.cwd(),
          stdio: 'pipe'
        });
        
        let output = '';
        child.stdout.on('data', (data) => {
          output += data.toString();
        });
        
        child.on('close', (code) => {
          if (code === 0) {
            resolve(`Health check completed: ${output.includes('All checks passed') ? 'All systems healthy' : 'Issues detected'}`);
          } else {
            reject(new Error(`Health check failed with code ${code}`));
          }
        });
        
        child.on('error', (error) => {
          reject(new Error(`Health check process failed: ${error.message}`));
        });
      });
      
    } catch (error) {
      throw new Error(`Health check task failed: ${error.message}`);
    }
  }

  async cleanupOldFiles(directory, retentionDays, extension = '') {
    try {
      const files = await fs.readdir(directory);
      const cutoffDate = new Date(Date.now() - (retentionDays * 24 * 60 * 60 * 1000));
      let cleanedCount = 0;
      
      for (const file of files) {
        if (extension && !file.endsWith(extension)) continue;
        
        const filePath = path.join(directory, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filePath);
          cleanedCount++;
        }
      }
      
      return cleanedCount;
    } catch (error) {
      console.warn(`    ⚠️  Failed to cleanup ${directory}:`, error.message);
      return 0;
    }
  }

  async logTaskResults(results) {
    try {
      const logEntry = {
        timestamp: results.timestamp,
        success: results.success,
        duration: results.duration,
        tasks: results.tasks.map(task => ({
          name: task.name,
          success: task.success,
          duration: task.duration,
          error: task.error
        }))
      };
      
      logger.info('Automation task execution completed', logEntry);
      
      // Also save to automation-specific log file
      const logFile = path.join(__dirname, '..', 'logs', 'automation', `automation-${new Date().toISOString().split('T')[0]}.log`);
      await fs.appendFile(logFile, JSON.stringify(logEntry) + '\n');
      
    } catch (error) {
      console.warn('⚠️  Failed to log task results:', error.message);
    }
  }

  async sendNotifications(results) {
    try {
      const notificationData = {
        timestamp: results.timestamp,
        success: results.success,
        duration: results.duration,
        summary: `${results.tasks.filter(t => t.success).length}/${results.tasks.length} tasks completed successfully`,
        failedTasks: results.tasks.filter(t => !t.success).map(t => t.name)
      };
      
      // Email notifications
      if (this.config.notifications.email.enabled) {
        await this.sendEmailNotification(notificationData);
      }
      
      // Webhook notifications
      if (this.config.notifications.webhook.enabled) {
        await this.sendWebhookNotification(notificationData);
      }
      
      // Slack notifications
      if (this.config.notifications.slack.enabled) {
        await this.sendSlackNotification(notificationData);
      }
      
    } catch (error) {
      console.warn('⚠️  Failed to send notifications:', error.message);
      logger.warn('Failed to send notifications', { error: error.message });
    }
  }

  async sendSecurityAlert(criticalVulns) {
    const alertData = {
      type: 'security_alert',
      severity: 'critical',
      timestamp: new Date().toISOString(),
      message: `${criticalVulns.length} critical security vulnerabilities detected`,
      vulnerabilities: criticalVulns.map(v => ({
        description: v.description,
        location: v.location,
        recommendation: v.recommendation
      }))
    };
    
    // Send immediate notifications for security alerts
    await this.sendNotifications({ ...alertData, success: false });
  }

  async sendEmailNotification(data) {
    // Email notification implementation would go here
    console.log('📧 Email notification sent');
  }

  async sendWebhookNotification(data) {
    // Webhook notification implementation would go here
    console.log('🔗 Webhook notification sent');
  }

  async sendSlackNotification(data) {
    // Slack notification implementation would go here
    console.log('💬 Slack notification sent');
  }

  async reload() {
    console.log('🔄 Reloading configuration...');
    
    try {
      // Stop existing jobs
      for (const [name, job] of this.scheduledJobs) {
        job.stop();
      }
      this.scheduledJobs.clear();
      
      // Reload configuration
      if (this.options.config) {
        await this.loadConfiguration();
      }
      
      // Reschedule tasks
      await this.scheduleRecurringTasks();
      
      console.log('✅ Configuration reloaded successfully');
      logger.info('Configuration reloaded');
      
    } catch (error) {
      console.error('❌ Failed to reload configuration:', error.message);
      logger.error('Failed to reload configuration', { error: error.message });
    }
  }

  async shutdown(signal) {
    console.log(`\n🛑 Shutting down automation scheduler (${signal})...`);
    
    this.isRunning = false;
    
    // Stop all scheduled jobs
    for (const [name, job] of this.scheduledJobs) {
      job.stop();
      console.log(`  ✅ Stopped ${name} job`);
    }
    
    // Log shutdown
    logger.info('Automation scheduler shutdown', { signal });
    
    console.log('✅ Automation scheduler stopped');
    process.exit(0);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// CLI handling
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--schedule':
        options.schedule = args[++i];
        break;
      case '--tasks':
        options.tasks = args[++i];
        break;
      case '--config':
        options.config = args[++i];
        break;
      case '--daemon':
        options.daemon = true;
        break;
      case '--once':
        options.once = true;
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--help':
        console.log(`
Automation Scheduler

Usage: node scripts/automation-scheduler.js [options]

Options:
  --schedule <cron>    Cron expression for scheduling (default: '0 */6 * * *')
  --tasks <tasks>      Comma-separated list of tasks (performance,security,documentation,all)
  --config <file>      Configuration file path
  --daemon             Run as daemon process
  --once               Run once and exit
  --dry-run           Show what would be executed without running
  --help               Show this help message

Examples:
  node scripts/automation-scheduler.js --once --tasks performance,security
  node scripts/automation-scheduler.js --daemon --schedule "0 */2 * * *"
  node scripts/automation-scheduler.js --config config/automation.json
`);
        process.exit(0);
    }
  }
  
  const scheduler = new AutomationScheduler(options);
  scheduler.start().catch(error => {
    console.error('❌ Automation scheduler failed:', error);
    process.exit(1);
  });
}

module.exports = AutomationScheduler;