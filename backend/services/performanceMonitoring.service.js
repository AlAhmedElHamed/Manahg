/**
 * Performance Monitoring Service
 * Provides comprehensive performance benchmarking and monitoring capabilities
 */

const os = require('os');
const fs = require('fs').promises;
const path = require('path');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Performance metrics storage
const performanceMetrics = {
  apiResponseTimes: [],
  databaseQueryTimes: [],
  memoryUsage: [],
  cpuUsage: [],
  errorRates: [],
  throughput: []
};

// Benchmark thresholds
const PERFORMANCE_THRESHOLDS = {
  API_RESPONSE_TIME_P95: 2000, // 2 seconds
  API_RESPONSE_TIME_P99: 5000, // 5 seconds
  DATABASE_QUERY_TIME_P95: 1000, // 1 second
  ERROR_RATE_THRESHOLD: 0.01, // 1%
  MEMORY_USAGE_THRESHOLD: 0.85, // 85%
  CPU_USAGE_THRESHOLD: 0.80 // 80%
};

class PerformanceMonitoringService {
  constructor() {
    this.startTime = Date.now();
    this.requestCount = 0;
    this.errorCount = 0;
    this.activeConnections = 0;
    this.metricsInterval = null;
  }

  /**
   * Initialize performance monitoring
   */
  initialize() {
    // Start collecting system metrics every 30 seconds
    this.metricsInterval = setInterval(() => {
      this.collectSystemMetrics();
    }, 30000);

    logger.info('Performance monitoring service initialized');
  }

  /**
   * Stop performance monitoring
   */
  stop() {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
    }
    logger.info('Performance monitoring service stopped');
  }

  /**
   * Record API response time
   */
  recordApiResponseTime(endpoint, method, responseTime, statusCode) {
    const metric = {
      timestamp: Date.now(),
      endpoint,
      method,
      responseTime,
      statusCode,
      isError: statusCode >= 400
    };

    performanceMetrics.apiResponseTimes.push(metric);
    
    // Keep only last 10000 entries
    if (performanceMetrics.apiResponseTimes.length > 10000) {
      performanceMetrics.apiResponseTimes = performanceMetrics.apiResponseTimes.slice(-10000);
    }

    // Update counters
    this.requestCount++;
    if (statusCode >= 400) {
      this.errorCount++;
    }

    // Log slow requests
    if (responseTime > PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME_P95) {
      logger.warn('Slow API response detected', {
        endpoint,
        method,
        responseTime,
        statusCode
      });
    }
  }

  /**
   * Record database query time
   */
  recordDatabaseQueryTime(operation, collection, queryTime, recordCount = 0) {
    const metric = {
      timestamp: Date.now(),
      operation,
      collection,
      queryTime,
      recordCount
    };

    performanceMetrics.databaseQueryTimes.push(metric);
    
    // Keep only last 5000 entries
    if (performanceMetrics.databaseQueryTimes.length > 5000) {
      performanceMetrics.databaseQueryTimes = performanceMetrics.databaseQueryTimes.slice(-5000);
    }

    // Log slow queries
    if (queryTime > PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME_P95) {
      logger.warn('Slow database query detected', {
        operation,
        collection,
        queryTime,
        recordCount
      });
    }
  }

  /**
   * Collect system metrics
   */
  async collectSystemMetrics() {
    try {
      const memoryUsage = process.memoryUsage();
      const systemMemory = {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem()
      };

      const cpuUsage = process.cpuUsage();
      const loadAverage = os.loadavg();

      const systemMetric = {
        timestamp: Date.now(),
        memory: {
          heap: {
            used: memoryUsage.heapUsed,
            total: memoryUsage.heapTotal,
            percentage: (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100
          },
          system: {
            total: systemMemory.total,
            used: systemMemory.used,
            free: systemMemory.free,
            percentage: (systemMemory.used / systemMemory.total) * 100
          }
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system,
          loadAverage: loadAverage
        },
        uptime: process.uptime(),
        activeConnections: this.activeConnections
      };

      performanceMetrics.memoryUsage.push(systemMetric);
      
      // Keep only last 2880 entries (24 hours at 30-second intervals)
      if (performanceMetrics.memoryUsage.length > 2880) {
        performanceMetrics.memoryUsage = performanceMetrics.memoryUsage.slice(-2880);
      }

      // Check thresholds and alert
      this.checkPerformanceThresholds(systemMetric);

    } catch (error) {
      logger.error('Error collecting system metrics', { error: error.message });
    }
  }

  /**
   * Check performance thresholds and generate alerts
   */
  checkPerformanceThresholds(systemMetric) {
    // Memory usage check
    if (systemMetric.memory.system.percentage > PERFORMANCE_THRESHOLDS.MEMORY_USAGE_THRESHOLD * 100) {
      logger.warn('High memory usage detected', {
        usage: systemMetric.memory.system.percentage,
        threshold: PERFORMANCE_THRESHOLDS.MEMORY_USAGE_THRESHOLD * 100
      });
    }

    // CPU load check
    const avgLoad = systemMetric.cpu.loadAverage[0];
    const cpuCount = os.cpus().length;
    const cpuUsagePercentage = (avgLoad / cpuCount) * 100;
    
    if (cpuUsagePercentage > PERFORMANCE_THRESHOLDS.CPU_USAGE_THRESHOLD * 100) {
      logger.warn('High CPU usage detected', {
        usage: cpuUsagePercentage,
        threshold: PERFORMANCE_THRESHOLDS.CPU_USAGE_THRESHOLD * 100,
        loadAverage: systemMetric.cpu.loadAverage
      });
    }

    // Error rate check
    const errorRate = this.requestCount > 0 ? this.errorCount / this.requestCount : 0;
    if (errorRate > PERFORMANCE_THRESHOLDS.ERROR_RATE_THRESHOLD) {
      logger.warn('High error rate detected', {
        errorRate: errorRate * 100,
        threshold: PERFORMANCE_THRESHOLDS.ERROR_RATE_THRESHOLD * 100,
        totalRequests: this.requestCount,
        totalErrors: this.errorCount
      });
    }
  }

  /**
   * Get performance statistics
   */
  getPerformanceStats(timeRange = '1h') {
    const now = Date.now();
    let timeThreshold;

    switch (timeRange) {
      case '5m':
        timeThreshold = now - 5 * 60 * 1000;
        break;
      case '15m':
        timeThreshold = now - 15 * 60 * 1000;
        break;
      case '1h':
        timeThreshold = now - 60 * 60 * 1000;
        break;
      case '24h':
        timeThreshold = now - 24 * 60 * 60 * 1000;
        break;
      default:
        timeThreshold = now - 60 * 60 * 1000;
    }

    // Filter metrics by time range
    const recentApiMetrics = performanceMetrics.apiResponseTimes.filter(
      metric => metric.timestamp >= timeThreshold
    );
    
    const recentDbMetrics = performanceMetrics.databaseQueryTimes.filter(
      metric => metric.timestamp >= timeThreshold
    );
    
    const recentSystemMetrics = performanceMetrics.memoryUsage.filter(
      metric => metric.timestamp >= timeThreshold
    );

    // Calculate API response time percentiles
    const apiResponseTimes = recentApiMetrics.map(m => m.responseTime).sort((a, b) => a - b);
    const apiStats = this.calculatePercentiles(apiResponseTimes);

    // Calculate database query time percentiles
    const dbQueryTimes = recentDbMetrics.map(m => m.queryTime).sort((a, b) => a - b);
    const dbStats = this.calculatePercentiles(dbQueryTimes);

    // Calculate error rate
    const totalRequests = recentApiMetrics.length;
    const errorRequests = recentApiMetrics.filter(m => m.isError).length;
    const errorRate = totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0;

    // Calculate throughput (requests per minute)
    const timeRangeMinutes = (now - timeThreshold) / (60 * 1000);
    const throughput = totalRequests / timeRangeMinutes;

    // Get latest system metrics
    const latestSystemMetric = recentSystemMetrics[recentSystemMetrics.length - 1];

    return {
      timeRange,
      timestamp: now,
      api: {
        responseTime: apiStats,
        errorRate,
        throughput,
        totalRequests
      },
      database: {
        queryTime: dbStats,
        totalQueries: recentDbMetrics.length
      },
      system: latestSystemMetric || null,
      thresholds: PERFORMANCE_THRESHOLDS
    };
  }

  /**
   * Calculate percentiles for an array of values
   */
  calculatePercentiles(values) {
    if (values.length === 0) {
      return { p50: 0, p95: 0, p99: 0, avg: 0, min: 0, max: 0 };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const len = sorted.length;

    return {
      p50: this.getPercentile(sorted, 50),
      p95: this.getPercentile(sorted, 95),
      p99: this.getPercentile(sorted, 99),
      avg: values.reduce((sum, val) => sum + val, 0) / len,
      min: sorted[0],
      max: sorted[len - 1]
    };
  }

  /**
   * Get specific percentile value
   */
  getPercentile(sortedArray, percentile) {
    const index = Math.ceil((percentile / 100) * sortedArray.length) - 1;
    return sortedArray[Math.max(0, index)];
  }

  /**
   * Run performance benchmark
   */
  async runBenchmark() {
    logger.info('Starting performance benchmark');
    
    const benchmarkResults = {
      timestamp: Date.now(),
      tests: []
    };

    try {
      // Database connection benchmark
      const dbBenchmark = await this.benchmarkDatabaseConnection();
      benchmarkResults.tests.push(dbBenchmark);

      // Memory allocation benchmark
      const memoryBenchmark = await this.benchmarkMemoryAllocation();
      benchmarkResults.tests.push(memoryBenchmark);

      // File I/O benchmark
      const ioBenchmark = await this.benchmarkFileIO();
      benchmarkResults.tests.push(ioBenchmark);

      // CPU intensive benchmark
      const cpuBenchmark = await this.benchmarkCPUIntensive();
      benchmarkResults.tests.push(cpuBenchmark);

      logger.info('Performance benchmark completed', { results: benchmarkResults });
      return benchmarkResults;

    } catch (error) {
      logger.error('Performance benchmark failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Benchmark database connection and queries
   */
  async benchmarkDatabaseConnection() {
    const startTime = Date.now();
    const iterations = 100;
    const results = [];

    for (let i = 0; i < iterations; i++) {
      const queryStart = Date.now();
      await mongoose.connection.db.admin().ping();
      const queryTime = Date.now() - queryStart;
      results.push(queryTime);
    }

    const stats = this.calculatePercentiles(results);
    
    return {
      name: 'Database Connection',
      iterations,
      duration: Date.now() - startTime,
      stats,
      passed: stats.p95 < PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME_P95
    };
  }

  /**
   * Benchmark memory allocation
   */
  async benchmarkMemoryAllocation() {
    const startTime = Date.now();
    const iterations = 1000;
    const results = [];

    for (let i = 0; i < iterations; i++) {
      const allocStart = Date.now();
      const largeArray = new Array(10000).fill(Math.random());
      const allocTime = Date.now() - allocStart;
      results.push(allocTime);
      
      // Clean up
      largeArray.length = 0;
    }

    const stats = this.calculatePercentiles(results);
    
    return {
      name: 'Memory Allocation',
      iterations,
      duration: Date.now() - startTime,
      stats,
      passed: stats.avg < 10 // 10ms average
    };
  }

  /**
   * Benchmark file I/O operations
   */
  async benchmarkFileIO() {
    const startTime = Date.now();
    const iterations = 50;
    const results = [];
    const testFile = path.join(process.cwd(), 'temp_benchmark_file.txt');
    const testData = 'x'.repeat(1024); // 1KB of data

    for (let i = 0; i < iterations; i++) {
      const ioStart = Date.now();
      await fs.writeFile(testFile, testData);
      await fs.readFile(testFile, 'utf8');
      const ioTime = Date.now() - ioStart;
      results.push(ioTime);
    }

    // Clean up
    try {
      await fs.unlink(testFile);
    } catch (error) {
      // Ignore cleanup errors
    }

    const stats = this.calculatePercentiles(results);
    
    return {
      name: 'File I/O',
      iterations,
      duration: Date.now() - startTime,
      stats,
      passed: stats.p95 < 100 // 100ms P95
    };
  }

  /**
   * Benchmark CPU intensive operations
   */
  async benchmarkCPUIntensive() {
    const startTime = Date.now();
    const iterations = 10;
    const results = [];

    for (let i = 0; i < iterations; i++) {
      const cpuStart = Date.now();
      
      // CPU intensive task: calculate prime numbers
      let count = 0;
      for (let n = 2; n < 10000; n++) {
        let isPrime = true;
        for (let j = 2; j < Math.sqrt(n); j++) {
          if (n % j === 0) {
            isPrime = false;
            break;
          }
        }
        if (isPrime) count++;
      }
      
      const cpuTime = Date.now() - cpuStart;
      results.push(cpuTime);
    }

    const stats = this.calculatePercentiles(results);
    
    return {
      name: 'CPU Intensive',
      iterations,
      duration: Date.now() - startTime,
      stats,
      passed: stats.avg < 1000 // 1 second average
    };
  }

  /**
   * Export performance data
   */
  async exportPerformanceData(format = 'json') {
    const data = {
      timestamp: Date.now(),
      metrics: performanceMetrics,
      stats: this.getPerformanceStats('24h'),
      thresholds: PERFORMANCE_THRESHOLDS
    };

    const exportDir = path.join(process.cwd(), 'exports');
    await fs.mkdir(exportDir, { recursive: true });

    const filename = `performance_data_${new Date().toISOString().split('T')[0]}.${format}`;
    const filepath = path.join(exportDir, filename);

    if (format === 'json') {
      await fs.writeFile(filepath, JSON.stringify(data, null, 2));
    } else if (format === 'csv') {
      // Convert to CSV format
      const csvData = this.convertToCSV(data);
      await fs.writeFile(filepath, csvData);
    }

    logger.info('Performance data exported', { filepath, format });
    return filepath;
  }

  /**
   * Convert performance data to CSV format
   */
  convertToCSV(data) {
    const lines = [];
    
    // API response times
    lines.push('API Response Times');
    lines.push('Timestamp,Endpoint,Method,Response Time (ms),Status Code,Is Error');
    data.metrics.apiResponseTimes.forEach(metric => {
      lines.push(`${new Date(metric.timestamp).toISOString()},${metric.endpoint},${metric.method},${metric.responseTime},${metric.statusCode},${metric.isError}`);
    });
    
    lines.push('');
    
    // Database query times
    lines.push('Database Query Times');
    lines.push('Timestamp,Operation,Collection,Query Time (ms),Record Count');
    data.metrics.databaseQueryTimes.forEach(metric => {
      lines.push(`${new Date(metric.timestamp).toISOString()},${metric.operation},${metric.collection},${metric.queryTime},${metric.recordCount}`);
    });
    
    return lines.join('\n');
  }

  /**
   * Update active connections count
   */
  updateActiveConnections(count) {
    this.activeConnections = count;
  }

  /**
   * Reset performance metrics
   */
  resetMetrics() {
    performanceMetrics.apiResponseTimes = [];
    performanceMetrics.databaseQueryTimes = [];
    performanceMetrics.memoryUsage = [];
    performanceMetrics.cpuUsage = [];
    performanceMetrics.errorRates = [];
    performanceMetrics.throughput = [];
    
    this.requestCount = 0;
    this.errorCount = 0;
    
    logger.info('Performance metrics reset');
  }
}

module.exports = new PerformanceMonitoringService();