#!/usr/bin/env node

/**
 * Monitoring Dashboard Script
 * Real-time system monitoring and alerting for CourseFunnels
 * 
 * Usage:
 * node scripts/monitoring-dashboard.js [options]
 * 
 * Options:
 * --mode <mode>            Dashboard mode (realtime, report, alert)
 * --interval <seconds>     Monitoring interval in seconds (default: 30)
 * --output <format>        Output format (console, json, web)
 * --port <port>           Web dashboard port (default: 3001)
 * --alerts                 Enable alerting
 * --thresholds <file>      Custom thresholds configuration file
 */

const fs = require('fs').promises;
const path = require('path');
const http = require('http');
const os = require('os');
const mongoose = require('mongoose');
const { execSync } = require('child_process');
require('dotenv').config();

// Import services
const performanceService = require('../backend/services/performanceMonitoring.service');
const securityService = require('../backend/services/securityAudit.service');

class MonitoringDashboard {
  constructor(options = {}) {
    this.options = {
      mode: options.mode || 'realtime',
      interval: parseInt(options.interval) || 30,
      output: options.output || 'console',
      port: parseInt(options.port) || 3001,
      alerts: options.alerts || false,
      thresholds: options.thresholds || null,
      ...options
    };
    
    this.isRunning = false;
    this.monitoringInterval = null;
    this.metrics = {
      system: {},
      performance: {},
      security: {},
      database: {},
      api: {},
      alerts: []
    };
    
    this.thresholds = {
      cpu: { warning: 70, critical: 90 },
      memory: { warning: 80, critical: 95 },
      disk: { warning: 85, critical: 95 },
      responseTime: { warning: 1000, critical: 3000 },
      errorRate: { warning: 5, critical: 10 },
      dbConnections: { warning: 80, critical: 95 }
    };
    
    this.alertHistory = [];
    this.startTime = new Date();
  }

  async start() {
    console.log('🖥️  Starting CourseFunnels Monitoring Dashboard...');
    console.log(`📊 Mode: ${this.options.mode}`);
    console.log(`⏱️  Interval: ${this.options.interval}s`);
    console.log(`🔔 Alerts: ${this.options.alerts ? 'Enabled' : 'Disabled'}`);
    console.log('=' .repeat(60));

    try {
      // Load custom thresholds if provided
      if (this.options.thresholds) {
        await this.loadCustomThresholds();
      }

      // Initialize monitoring based on mode
      switch (this.options.mode) {
        case 'realtime':
          await this.startRealtimeMonitoring();
          break;
        case 'report':
          await this.generateReport();
          break;
        case 'alert':
          await this.runAlertCheck();
          break;
        case 'web':
          await this.startWebDashboard();
          break;
        default:
          throw new Error(`Unknown monitoring mode: ${this.options.mode}`);
      }

    } catch (error) {
      console.error('❌ Monitoring dashboard failed to start:', error.message);
      process.exit(1);
    }
  }

  async loadCustomThresholds() {
    try {
      const thresholdsPath = path.resolve(this.options.thresholds);
      const customThresholds = JSON.parse(await fs.readFile(thresholdsPath, 'utf8'));
      this.thresholds = { ...this.thresholds, ...customThresholds };
      console.log('✅ Custom thresholds loaded');
    } catch (error) {
      console.warn('⚠️  Failed to load custom thresholds, using defaults');
    }
  }

  async startRealtimeMonitoring() {
    this.isRunning = true;
    
    console.log('🔄 Starting real-time monitoring...');
    
    // Initial metrics collection
    await this.collectMetrics();
    this.displayMetrics();
    
    // Set up monitoring interval
    this.monitoringInterval = setInterval(async () => {
      if (this.isRunning) {
        await this.collectMetrics();
        this.displayMetrics();
        
        if (this.options.alerts) {
          await this.checkAlerts();
        }
      }
    }, this.options.interval * 1000);
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Stopping monitoring dashboard...');
      this.stop();
    });
    
    // Keep the process running
    console.log('\n📊 Real-time monitoring active. Press Ctrl+C to stop.');
  }

  async generateReport() {
    console.log('📋 Generating monitoring report...');
    
    await this.collectMetrics();
    
    const report = {
      timestamp: new Date().toISOString(),
      uptime: this.getUptime(),
      metrics: this.metrics,
      summary: this.generateSummary(),
      recommendations: this.generateRecommendations()
    };
    
    switch (this.options.output) {
      case 'json':
        console.log(JSON.stringify(report, null, 2));
        break;
      case 'file':
        await this.saveReport(report);
        break;
      default:
        this.displayReport(report);
    }
  }

  async runAlertCheck() {
    console.log('🔔 Running alert check...');
    
    await this.collectMetrics();
    const alerts = await this.checkAlerts();
    
    if (alerts.length > 0) {
      console.log(`\n⚠️  ${alerts.length} alert(s) detected:`);
      alerts.forEach(alert => {
        console.log(`   ${this.getAlertIcon(alert.severity)} ${alert.message}`);
      });
      process.exit(1); // Exit with error code for CI/CD integration
    } else {
      console.log('✅ No alerts detected');
      process.exit(0);
    }
  }

  async startWebDashboard() {
    console.log(`🌐 Starting web dashboard on port ${this.options.port}...`);
    
    const server = http.createServer(async (req, res) => {
      if (req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(await this.generateWebDashboard());
      } else if (req.url === '/api/metrics') {
        await this.collectMetrics();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(this.metrics));
      } else if (req.url === '/api/alerts') {
        const alerts = await this.checkAlerts();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(alerts));
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
      }
    });
    
    server.listen(this.options.port, () => {
      console.log(`✅ Web dashboard available at http://localhost:${this.options.port}`);
    });
    
    // Start background monitoring
    this.isRunning = true;
    this.monitoringInterval = setInterval(async () => {
      await this.collectMetrics();
      if (this.options.alerts) {
        await this.checkAlerts();
      }
    }, this.options.interval * 1000);
  }

  async collectMetrics() {
    try {
      // Collect system metrics
      this.metrics.system = await this.collectSystemMetrics();
      
      // Collect performance metrics
      this.metrics.performance = await this.collectPerformanceMetrics();
      
      // Collect database metrics
      this.metrics.database = await this.collectDatabaseMetrics();
      
      // Collect API metrics
      this.metrics.api = await this.collectApiMetrics();
      
      // Collect security metrics
      this.metrics.security = await this.collectSecurityMetrics();
      
      this.metrics.timestamp = new Date().toISOString();
      
    } catch (error) {
      console.error('❌ Failed to collect metrics:', error.message);
    }
  }

  async collectSystemMetrics() {
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    
    // Get CPU usage (simplified)
    const cpuUsage = await this.getCpuUsage();
    
    // Get disk usage
    const diskUsage = await this.getDiskUsage();
    
    return {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      uptime: os.uptime(),
      loadAverage: os.loadavg(),
      cpu: {
        count: cpus.length,
        model: cpus[0]?.model || 'Unknown',
        usage: cpuUsage
      },
      memory: {
        total: totalMem,
        used: usedMem,
        free: freeMem,
        usage: Math.round((usedMem / totalMem) * 100)
      },
      disk: diskUsage,
      network: await this.getNetworkStats()
    };
  }

  async getCpuUsage() {
    return new Promise((resolve) => {
      const startMeasure = this.cpuAverage();
      
      setTimeout(() => {
        const endMeasure = this.cpuAverage();
        const idleDifference = endMeasure.idle - startMeasure.idle;
        const totalDifference = endMeasure.total - startMeasure.total;
        const usage = 100 - Math.round(100 * idleDifference / totalDifference);
        resolve(Math.max(0, Math.min(100, usage)));
      }, 1000);
    });
  }

  cpuAverage() {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;
    
    cpus.forEach(cpu => {
      for (const type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    });
    
    return { idle: totalIdle / cpus.length, total: totalTick / cpus.length };
  }

  async getDiskUsage() {
    try {
      if (process.platform === 'win32') {
        // Windows disk usage
        const output = execSync('wmic logicaldisk get size,freespace,caption', { encoding: 'utf8' });
        const lines = output.split('\n').filter(line => line.trim() && !line.includes('Caption'));
        
        const disks = lines.map(line => {
          const parts = line.trim().split(/\s+/);
          if (parts.length >= 3) {
            const caption = parts[0];
            const freeSpace = parseInt(parts[1]) || 0;
            const size = parseInt(parts[2]) || 0;
            const used = size - freeSpace;
            const usage = size > 0 ? Math.round((used / size) * 100) : 0;
            
            return {
              drive: caption,
              total: size,
              used: used,
              free: freeSpace,
              usage: usage
            };
          }
          return null;
        }).filter(Boolean);
        
        return disks.length > 0 ? disks[0] : { usage: 0, total: 0, used: 0, free: 0 };
      } else {
        // Unix-like systems
        const output = execSync('df -h /', { encoding: 'utf8' });
        const lines = output.split('\n');
        if (lines.length > 1) {
          const parts = lines[1].split(/\s+/);
          const usage = parseInt(parts[4]) || 0;
          return {
            filesystem: parts[0],
            total: parts[1],
            used: parts[2],
            free: parts[3],
            usage: usage
          };
        }
      }
    } catch (error) {
      console.warn('⚠️  Could not get disk usage:', error.message);
    }
    
    return { usage: 0, total: 0, used: 0, free: 0 };
  }

  async getNetworkStats() {
    const interfaces = os.networkInterfaces();
    const stats = {
      interfaces: Object.keys(interfaces).length,
      active: 0,
      ipv4: [],
      ipv6: []
    };
    
    Object.values(interfaces).forEach(interfaceList => {
      interfaceList.forEach(iface => {
        if (!iface.internal) {
          stats.active++;
          if (iface.family === 'IPv4') {
            stats.ipv4.push(iface.address);
          } else if (iface.family === 'IPv6') {
            stats.ipv6.push(iface.address);
          }
        }
      });
    });
    
    return stats;
  }

  async collectPerformanceMetrics() {
    try {
      // Get performance statistics from the service
      const stats = await performanceService.getPerformanceStatistics();
      
      return {
        responseTime: {
          average: stats.apiResponseTime?.average || 0,
          min: stats.apiResponseTime?.min || 0,
          max: stats.apiResponseTime?.max || 0
        },
        throughput: {
          requestsPerSecond: stats.throughput?.requestsPerSecond || 0,
          requestsPerMinute: stats.throughput?.requestsPerMinute || 0
        },
        errors: {
          rate: stats.errorRate || 0,
          count: stats.errorCount || 0
        },
        activeConnections: stats.activeConnections || 0,
        memoryLeaks: stats.memoryLeaks || false
      };
    } catch (error) {
      console.warn('⚠️  Could not collect performance metrics:', error.message);
      return {
        responseTime: { average: 0, min: 0, max: 0 },
        throughput: { requestsPerSecond: 0, requestsPerMinute: 0 },
        errors: { rate: 0, count: 0 },
        activeConnections: 0,
        memoryLeaks: false
      };
    }
  }

  async collectDatabaseMetrics() {
    try {
      if (mongoose.connection.readyState === 1) {
        const db = mongoose.connection.db;
        const admin = db.admin();
        
        // Get database stats
        const dbStats = await db.stats();
        const serverStatus = await admin.serverStatus();
        
        return {
          connected: true,
          connectionState: mongoose.connection.readyState,
          database: db.databaseName,
          collections: dbStats.collections || 0,
          dataSize: dbStats.dataSize || 0,
          indexSize: dbStats.indexSize || 0,
          connections: {
            current: serverStatus.connections?.current || 0,
            available: serverStatus.connections?.available || 0,
            totalCreated: serverStatus.connections?.totalCreated || 0
          },
          operations: {
            insert: serverStatus.opcounters?.insert || 0,
            query: serverStatus.opcounters?.query || 0,
            update: serverStatus.opcounters?.update || 0,
            delete: serverStatus.opcounters?.delete || 0
          },
          memory: {
            resident: serverStatus.mem?.resident || 0,
            virtual: serverStatus.mem?.virtual || 0
          }
        };
      } else {
        return {
          connected: false,
          connectionState: mongoose.connection.readyState,
          error: 'Database not connected'
        };
      }
    } catch (error) {
      return {
        connected: false,
        error: error.message
      };
    }
  }

  async collectApiMetrics() {
    try {
      // This would typically come from your API monitoring service
      // For now, we'll simulate some basic metrics
      return {
        endpoints: {
          total: 25,
          healthy: 23,
          degraded: 2,
          down: 0
        },
        requests: {
          total: 1250,
          successful: 1200,
          failed: 50,
          rate: 2.5 // requests per second
        },
        responseTime: {
          p50: 120,
          p95: 450,
          p99: 800
        },
        statusCodes: {
          '2xx': 1200,
          '4xx': 30,
          '5xx': 20
        }
      };
    } catch (error) {
      console.warn('⚠️  Could not collect API metrics:', error.message);
      return {
        endpoints: { total: 0, healthy: 0, degraded: 0, down: 0 },
        requests: { total: 0, successful: 0, failed: 0, rate: 0 },
        responseTime: { p50: 0, p95: 0, p99: 0 },
        statusCodes: { '2xx': 0, '4xx': 0, '5xx': 0 }
      };
    }
  }

  async collectSecurityMetrics() {
    try {
      // Get basic security monitoring data
      const securityData = await securityService.getSecurityMonitoring();
      
      return {
        threatLevel: securityData.currentThreatLevel || 'low',
        activeThreats: securityData.activeThreats?.length || 0,
        blockedRequests: securityData.blockedRequests || 0,
        suspiciousActivity: securityData.suspiciousActivity || 0,
        lastSecurityScan: securityData.lastScan || null,
        vulnerabilities: {
          critical: securityData.vulnerabilities?.critical || 0,
          high: securityData.vulnerabilities?.high || 0,
          medium: securityData.vulnerabilities?.medium || 0,
          low: securityData.vulnerabilities?.low || 0
        }
      };
    } catch (error) {
      console.warn('⚠️  Could not collect security metrics:', error.message);
      return {
        threatLevel: 'unknown',
        activeThreats: 0,
        blockedRequests: 0,
        suspiciousActivity: 0,
        lastSecurityScan: null,
        vulnerabilities: { critical: 0, high: 0, medium: 0, low: 0 }
      };
    }
  }

  async checkAlerts() {
    const alerts = [];
    const metrics = this.metrics;
    
    // CPU usage alerts
    if (metrics.system?.cpu?.usage >= this.thresholds.cpu.critical) {
      alerts.push({
        type: 'cpu',
        severity: 'critical',
        message: `Critical CPU usage: ${metrics.system.cpu.usage}%`,
        value: metrics.system.cpu.usage,
        threshold: this.thresholds.cpu.critical,
        timestamp: new Date().toISOString()
      });
    } else if (metrics.system?.cpu?.usage >= this.thresholds.cpu.warning) {
      alerts.push({
        type: 'cpu',
        severity: 'warning',
        message: `High CPU usage: ${metrics.system.cpu.usage}%`,
        value: metrics.system.cpu.usage,
        threshold: this.thresholds.cpu.warning,
        timestamp: new Date().toISOString()
      });
    }
    
    // Memory usage alerts
    if (metrics.system?.memory?.usage >= this.thresholds.memory.critical) {
      alerts.push({
        type: 'memory',
        severity: 'critical',
        message: `Critical memory usage: ${metrics.system.memory.usage}%`,
        value: metrics.system.memory.usage,
        threshold: this.thresholds.memory.critical,
        timestamp: new Date().toISOString()
      });
    } else if (metrics.system?.memory?.usage >= this.thresholds.memory.warning) {
      alerts.push({
        type: 'memory',
        severity: 'warning',
        message: `High memory usage: ${metrics.system.memory.usage}%`,
        value: metrics.system.memory.usage,
        threshold: this.thresholds.memory.warning,
        timestamp: new Date().toISOString()
      });
    }
    
    // Disk usage alerts
    if (metrics.system?.disk?.usage >= this.thresholds.disk.critical) {
      alerts.push({
        type: 'disk',
        severity: 'critical',
        message: `Critical disk usage: ${metrics.system.disk.usage}%`,
        value: metrics.system.disk.usage,
        threshold: this.thresholds.disk.critical,
        timestamp: new Date().toISOString()
      });
    } else if (metrics.system?.disk?.usage >= this.thresholds.disk.warning) {
      alerts.push({
        type: 'disk',
        severity: 'warning',
        message: `High disk usage: ${metrics.system.disk.usage}%`,
        value: metrics.system.disk.usage,
        threshold: this.thresholds.disk.warning,
        timestamp: new Date().toISOString()
      });
    }
    
    // Response time alerts
    if (metrics.performance?.responseTime?.average >= this.thresholds.responseTime.critical) {
      alerts.push({
        type: 'response_time',
        severity: 'critical',
        message: `Critical response time: ${metrics.performance.responseTime.average}ms`,
        value: metrics.performance.responseTime.average,
        threshold: this.thresholds.responseTime.critical,
        timestamp: new Date().toISOString()
      });
    } else if (metrics.performance?.responseTime?.average >= this.thresholds.responseTime.warning) {
      alerts.push({
        type: 'response_time',
        severity: 'warning',
        message: `High response time: ${metrics.performance.responseTime.average}ms`,
        value: metrics.performance.responseTime.average,
        threshold: this.thresholds.responseTime.warning,
        timestamp: new Date().toISOString()
      });
    }
    
    // Error rate alerts
    if (metrics.performance?.errors?.rate >= this.thresholds.errorRate.critical) {
      alerts.push({
        type: 'error_rate',
        severity: 'critical',
        message: `Critical error rate: ${metrics.performance.errors.rate}%`,
        value: metrics.performance.errors.rate,
        threshold: this.thresholds.errorRate.critical,
        timestamp: new Date().toISOString()
      });
    } else if (metrics.performance?.errors?.rate >= this.thresholds.errorRate.warning) {
      alerts.push({
        type: 'error_rate',
        severity: 'warning',
        message: `High error rate: ${metrics.performance.errors.rate}%`,
        value: metrics.performance.errors.rate,
        threshold: this.thresholds.errorRate.warning,
        timestamp: new Date().toISOString()
      });
    }
    
    // Database connection alerts
    if (!metrics.database?.connected) {
      alerts.push({
        type: 'database',
        severity: 'critical',
        message: 'Database connection lost',
        value: 'disconnected',
        threshold: 'connected',
        timestamp: new Date().toISOString()
      });
    }
    
    // Security alerts
    if (metrics.security?.threatLevel === 'high' || metrics.security?.threatLevel === 'critical') {
      alerts.push({
        type: 'security',
        severity: metrics.security.threatLevel,
        message: `Elevated security threat level: ${metrics.security.threatLevel}`,
        value: metrics.security.threatLevel,
        threshold: 'low',
        timestamp: new Date().toISOString()
      });
    }
    
    if (metrics.security?.vulnerabilities?.critical > 0) {
      alerts.push({
        type: 'security',
        severity: 'critical',
        message: `${metrics.security.vulnerabilities.critical} critical security vulnerabilities detected`,
        value: metrics.security.vulnerabilities.critical,
        threshold: 0,
        timestamp: new Date().toISOString()
      });
    }
    
    // Store alerts in history
    this.alertHistory.push(...alerts);
    
    // Keep only last 100 alerts
    if (this.alertHistory.length > 100) {
      this.alertHistory = this.alertHistory.slice(-100);
    }
    
    this.metrics.alerts = alerts;
    
    return alerts;
  }

  displayMetrics() {
    // Clear console for real-time updates
    if (this.options.output === 'console') {
      console.clear();
    }
    
    console.log('🖥️  CourseFunnels Monitoring Dashboard');
    console.log(`📅 ${new Date().toLocaleString()}`);
    console.log(`⏱️  Uptime: ${this.getUptime()}`);
    console.log('=' .repeat(60));
    
    // System metrics
    console.log('\n💻 SYSTEM METRICS');
    console.log('-'.repeat(30));
    if (this.metrics.system) {
      console.log(`CPU Usage: ${this.getStatusIcon(this.metrics.system.cpu?.usage, this.thresholds.cpu)} ${this.metrics.system.cpu?.usage || 0}%`);
      console.log(`Memory Usage: ${this.getStatusIcon(this.metrics.system.memory?.usage, this.thresholds.memory)} ${this.metrics.system.memory?.usage || 0}%`);
      console.log(`Disk Usage: ${this.getStatusIcon(this.metrics.system.disk?.usage, this.thresholds.disk)} ${this.metrics.system.disk?.usage || 0}%`);
      console.log(`Load Average: ${this.metrics.system.loadAverage?.[0]?.toFixed(2) || 0}`);
    }
    
    // Performance metrics
    console.log('\n⚡ PERFORMANCE METRICS');
    console.log('-'.repeat(30));
    if (this.metrics.performance) {
      console.log(`Response Time: ${this.getStatusIcon(this.metrics.performance.responseTime?.average, this.thresholds.responseTime)} ${this.metrics.performance.responseTime?.average || 0}ms`);
      console.log(`Error Rate: ${this.getStatusIcon(this.metrics.performance.errors?.rate, this.thresholds.errorRate)} ${this.metrics.performance.errors?.rate || 0}%`);
      console.log(`Requests/sec: ${this.metrics.performance.throughput?.requestsPerSecond || 0}`);
      console.log(`Active Connections: ${this.metrics.performance.activeConnections || 0}`);
    }
    
    // Database metrics
    console.log('\n🗄️  DATABASE METRICS');
    console.log('-'.repeat(30));
    if (this.metrics.database) {
      console.log(`Status: ${this.metrics.database.connected ? '✅ Connected' : '❌ Disconnected'}`);
      if (this.metrics.database.connected) {
        console.log(`Database: ${this.metrics.database.database}`);
        console.log(`Collections: ${this.metrics.database.collections || 0}`);
        console.log(`Connections: ${this.metrics.database.connections?.current || 0}/${this.metrics.database.connections?.available || 0}`);
      }
    }
    
    // Security metrics
    console.log('\n🔒 SECURITY METRICS');
    console.log('-'.repeat(30));
    if (this.metrics.security) {
      console.log(`Threat Level: ${this.getThreatLevelIcon(this.metrics.security.threatLevel)} ${this.metrics.security.threatLevel}`);
      console.log(`Active Threats: ${this.metrics.security.activeThreats || 0}`);
      console.log(`Blocked Requests: ${this.metrics.security.blockedRequests || 0}`);
      const vulns = this.metrics.security.vulnerabilities;
      if (vulns) {
        console.log(`Vulnerabilities: 🔴${vulns.critical} 🟠${vulns.high} 🟡${vulns.medium} 🟢${vulns.low}`);
      }
    }
    
    // Active alerts
    if (this.metrics.alerts && this.metrics.alerts.length > 0) {
      console.log('\n🚨 ACTIVE ALERTS');
      console.log('-'.repeat(30));
      this.metrics.alerts.forEach(alert => {
        console.log(`${this.getAlertIcon(alert.severity)} ${alert.message}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
  }

  getStatusIcon(value, thresholds) {
    if (value >= thresholds.critical) return '🔴';
    if (value >= thresholds.warning) return '🟡';
    return '🟢';
  }

  getThreatLevelIcon(level) {
    switch (level) {
      case 'critical': return '🔴';
      case 'high': return '🟠';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  }

  getAlertIcon(severity) {
    switch (severity) {
      case 'critical': return '🚨';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '🔔';
    }
  }

  getUptime() {
    const uptime = Date.now() - this.startTime.getTime();
    const seconds = Math.floor(uptime / 1000) % 60;
    const minutes = Math.floor(uptime / (1000 * 60)) % 60;
    const hours = Math.floor(uptime / (1000 * 60 * 60)) % 24;
    const days = Math.floor(uptime / (1000 * 60 * 60 * 24));
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }

  generateSummary() {
    const metrics = this.metrics;
    
    return {
      systemHealth: this.calculateSystemHealth(),
      performanceScore: this.calculatePerformanceScore(),
      securityScore: this.calculateSecurityScore(),
      overallStatus: this.calculateOverallStatus(),
      recommendations: this.generateRecommendations()
    };
  }

  calculateSystemHealth() {
    let score = 100;
    
    if (this.metrics.system?.cpu?.usage >= this.thresholds.cpu.critical) score -= 30;
    else if (this.metrics.system?.cpu?.usage >= this.thresholds.cpu.warning) score -= 15;
    
    if (this.metrics.system?.memory?.usage >= this.thresholds.memory.critical) score -= 25;
    else if (this.metrics.system?.memory?.usage >= this.thresholds.memory.warning) score -= 10;
    
    if (this.metrics.system?.disk?.usage >= this.thresholds.disk.critical) score -= 20;
    else if (this.metrics.system?.disk?.usage >= this.thresholds.disk.warning) score -= 10;
    
    return Math.max(0, score);
  }

  calculatePerformanceScore() {
    let score = 100;
    
    if (this.metrics.performance?.responseTime?.average >= this.thresholds.responseTime.critical) score -= 40;
    else if (this.metrics.performance?.responseTime?.average >= this.thresholds.responseTime.warning) score -= 20;
    
    if (this.metrics.performance?.errors?.rate >= this.thresholds.errorRate.critical) score -= 30;
    else if (this.metrics.performance?.errors?.rate >= this.thresholds.errorRate.warning) score -= 15;
    
    if (!this.metrics.database?.connected) score -= 30;
    
    return Math.max(0, score);
  }

  calculateSecurityScore() {
    let score = 100;
    
    const vulns = this.metrics.security?.vulnerabilities;
    if (vulns) {
      score -= vulns.critical * 20;
      score -= vulns.high * 10;
      score -= vulns.medium * 5;
      score -= vulns.low * 1;
    }
    
    if (this.metrics.security?.threatLevel === 'critical') score -= 30;
    else if (this.metrics.security?.threatLevel === 'high') score -= 20;
    else if (this.metrics.security?.threatLevel === 'medium') score -= 10;
    
    return Math.max(0, score);
  }

  calculateOverallStatus() {
    const systemHealth = this.calculateSystemHealth();
    const performanceScore = this.calculatePerformanceScore();
    const securityScore = this.calculateSecurityScore();
    
    const overallScore = (systemHealth + performanceScore + securityScore) / 3;
    
    if (overallScore >= 90) return 'excellent';
    if (overallScore >= 75) return 'good';
    if (overallScore >= 60) return 'fair';
    if (overallScore >= 40) return 'poor';
    return 'critical';
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.metrics.system?.cpu?.usage >= this.thresholds.cpu.warning) {
      recommendations.push('Consider optimizing CPU-intensive processes or scaling horizontally');
    }
    
    if (this.metrics.system?.memory?.usage >= this.thresholds.memory.warning) {
      recommendations.push('Monitor memory usage and consider increasing available memory');
    }
    
    if (this.metrics.system?.disk?.usage >= this.thresholds.disk.warning) {
      recommendations.push('Clean up disk space or expand storage capacity');
    }
    
    if (this.metrics.performance?.responseTime?.average >= this.thresholds.responseTime.warning) {
      recommendations.push('Optimize database queries and implement caching strategies');
    }
    
    if (this.metrics.performance?.errors?.rate >= this.thresholds.errorRate.warning) {
      recommendations.push('Investigate and fix recurring errors in the application');
    }
    
    if (!this.metrics.database?.connected) {
      recommendations.push('Restore database connection and investigate connectivity issues');
    }
    
    if (this.metrics.security?.vulnerabilities?.critical > 0) {
      recommendations.push('Address critical security vulnerabilities immediately');
    }
    
    return recommendations;
  }

  async generateWebDashboard() {
    await this.collectMetrics();
    
    return `
<!DOCTYPE html>
<html>
<head>
    <title>CourseFunnels Monitoring Dashboard</title>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .metric-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .metric-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; color: #333; }
        .metric-value { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .metric-label { color: #666; font-size: 14px; }
        .status-good { color: #4CAF50; }
        .status-warning { color: #FF9800; }
        .status-critical { color: #F44336; }
        .alerts { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0; }
        .alert-item { margin: 5px 0; }
        .refresh-btn { background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; }
        .refresh-btn:hover { background: #5a6fd8; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🖥️ CourseFunnels Monitoring Dashboard</h1>
            <p>Real-time system monitoring and performance metrics</p>
            <p>Last updated: <span id="timestamp">${new Date().toLocaleString()}</span></p>
            <button class="refresh-btn" onclick="location.reload()">🔄 Refresh</button>
        </div>
        
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-title">💻 System Health</div>
                <div class="metric-value ${this.getStatusClass(this.metrics.system?.cpu?.usage, this.thresholds.cpu)}">
                    ${this.metrics.system?.cpu?.usage || 0}%
                </div>
                <div class="metric-label">CPU Usage</div>
                <div class="metric-value ${this.getStatusClass(this.metrics.system?.memory?.usage, this.thresholds.memory)}">
                    ${this.metrics.system?.memory?.usage || 0}%
                </div>
                <div class="metric-label">Memory Usage</div>
                <div class="metric-value ${this.getStatusClass(this.metrics.system?.disk?.usage, this.thresholds.disk)}">
                    ${this.metrics.system?.disk?.usage || 0}%
                </div>
                <div class="metric-label">Disk Usage</div>
            </div>
            
            <div class="metric-card">
                <div class="metric-title">⚡ Performance</div>
                <div class="metric-value ${this.getStatusClass(this.metrics.performance?.responseTime?.average, this.thresholds.responseTime)}">
                    ${this.metrics.performance?.responseTime?.average || 0}ms
                </div>
                <div class="metric-label">Response Time</div>
                <div class="metric-value ${this.getStatusClass(this.metrics.performance?.errors?.rate, this.thresholds.errorRate)}">
                    ${this.metrics.performance?.errors?.rate || 0}%
                </div>
                <div class="metric-label">Error Rate</div>
                <div class="metric-value status-good">
                    ${this.metrics.performance?.throughput?.requestsPerSecond || 0}
                </div>
                <div class="metric-label">Requests/sec</div>
            </div>
            
            <div class="metric-card">
                <div class="metric-title">🗄️ Database</div>
                <div class="metric-value ${this.metrics.database?.connected ? 'status-good' : 'status-critical'}">
                    ${this.metrics.database?.connected ? 'Connected' : 'Disconnected'}
                </div>
                <div class="metric-label">Connection Status</div>
                ${this.metrics.database?.connected ? `
                <div class="metric-value status-good">
                    ${this.metrics.database.collections || 0}
                </div>
                <div class="metric-label">Collections</div>
                <div class="metric-value status-good">
                    ${this.metrics.database.connections?.current || 0}
                </div>
                <div class="metric-label">Active Connections</div>
                ` : ''}
            </div>
            
            <div class="metric-card">
                <div class="metric-title">🔒 Security</div>
                <div class="metric-value ${this.getThreatLevelClass(this.metrics.security?.threatLevel)}">
                    ${this.metrics.security?.threatLevel || 'unknown'}
                </div>
                <div class="metric-label">Threat Level</div>
                <div class="metric-value status-good">
                    ${this.metrics.security?.activeThreats || 0}
                </div>
                <div class="metric-label">Active Threats</div>
                <div class="metric-value status-good">
                    ${this.metrics.security?.blockedRequests || 0}
                </div>
                <div class="metric-label">Blocked Requests</div>
            </div>
        </div>
        
        ${this.metrics.alerts && this.metrics.alerts.length > 0 ? `
        <div class="alerts">
            <h3>🚨 Active Alerts</h3>
            ${this.metrics.alerts.map(alert => `
                <div class="alert-item">
                    ${this.getAlertIcon(alert.severity)} ${alert.message}
                </div>
            `).join('')}
        </div>
        ` : ''}
        
        <div style="text-align: center; margin-top: 30px; color: #666;">
            <p>Dashboard will auto-refresh every ${this.options.interval} seconds</p>
        </div>
    </div>
    
    <script>
        // Auto-refresh every ${this.options.interval} seconds
        setTimeout(() => {
            location.reload();
        }, ${this.options.interval * 1000});
    </script>
</body>
</html>`;
  }

  getStatusClass(value, thresholds) {
    if (value >= thresholds.critical) return 'status-critical';
    if (value >= thresholds.warning) return 'status-warning';
    return 'status-good';
  }

  getThreatLevelClass(level) {
    switch (level) {
      case 'critical':
      case 'high':
        return 'status-critical';
      case 'medium':
        return 'status-warning';
      case 'low':
        return 'status-good';
      default:
        return 'status-warning';
    }
  }

  displayReport(report) {
    console.log('\n📋 MONITORING REPORT');
    console.log('='.repeat(60));
    console.log(`Timestamp: ${report.timestamp}`);
    console.log(`Uptime: ${report.uptime}`);
    
    const summary = report.summary;
    console.log(`\n📊 Summary:`);
    console.log(`System Health: ${summary.systemHealth}/100`);
    console.log(`Performance Score: ${summary.performanceScore}/100`);
    console.log(`Security Score: ${summary.securityScore}/100`);
    console.log(`Overall Status: ${summary.overallStatus}`);
    
    if (summary.recommendations.length > 0) {
      console.log(`\n💡 Recommendations:`);
      summary.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
  }

  async saveReport(report) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `monitoring-report-${timestamp}.json`;
    const filepath = path.join(__dirname, '..', 'logs', filename);
    
    try {
      await fs.mkdir(path.dirname(filepath), { recursive: true });
      await fs.writeFile(filepath, JSON.stringify(report, null, 2));
      console.log(`💾 Report saved to: ${filepath}`);
    } catch (error) {
      console.error(`❌ Failed to save report: ${error.message}`);
    }
  }

  stop() {
    this.isRunning = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    console.log('✅ Monitoring dashboard stopped');
    process.exit(0);
  }
}

// CLI handling
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--mode':
        options.mode = args[++i];
        break;
      case '--interval':
        options.interval = args[++i];
        break;
      case '--output':
        options.output = args[++i];
        break;
      case '--port':
        options.port = args[++i];
        break;
      case '--alerts':
        options.alerts = true;
        break;
      case '--thresholds':
        options.thresholds = args[++i];
        break;
      case '--help':
        console.log(`
Monitoring Dashboard

Usage: node scripts/monitoring-dashboard.js [options]

Options:
  --mode <mode>        Dashboard mode (realtime, report, alert, web)
  --interval <seconds> Monitoring interval in seconds (default: 30)
  --output <format>    Output format (console, json, file)
  --port <port>        Web dashboard port (default: 3001)
  --alerts             Enable alerting
  --thresholds <file>  Custom thresholds configuration file
  --help               Show this help message

Examples:
  node scripts/monitoring-dashboard.js --mode realtime --alerts
  node scripts/monitoring-dashboard.js --mode web --port 3001
  node scripts/monitoring-dashboard.js --mode report --output json
`);
        process.exit(0);
    }
  }
  
  const dashboard = new MonitoringDashboard(options);
  dashboard.start().catch(error => {
    console.error('❌ Monitoring dashboard failed:', error);
    process.exit(1);
  });
}

module.exports = MonitoringDashboard;