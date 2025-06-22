#!/usr/bin/env node

/**
 * Performance Benchmarking Script
 * Automated performance testing and monitoring for CourseFunnels
 * 
 * Usage:
 * node scripts/performance-benchmark.js [options]
 * 
 * Options:
 * --type <benchmark_type>  Specific benchmark to run (database, memory, fileio, cpu, all)
 * --output <format>        Output format (json, csv, console)
 * --save                   Save results to file
 * --compare                Compare with previous results
 * --threshold              Check against performance thresholds
 */

const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const { performance } = require('perf_hooks');
const mongoose = require('mongoose');
require('dotenv').config();

// Import performance monitoring service
const performanceService = require('../backend/services/performanceMonitoring.service');

class PerformanceBenchmark {
  constructor(options = {}) {
    this.options = {
      type: options.type || 'all',
      output: options.output || 'console',
      save: options.save || false,
      compare: options.compare || false,
      threshold: options.threshold || false,
      iterations: options.iterations || 10,
      ...options
    };
    
    this.results = {
      timestamp: new Date().toISOString(),
      systemInfo: this.getSystemInfo(),
      benchmarks: {},
      summary: {}
    };
  }

  getSystemInfo() {
    return {
      platform: os.platform(),
      arch: os.arch(),
      cpus: os.cpus().length,
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      nodeVersion: process.version,
      pid: process.pid
    };
  }

  async runBenchmarks() {
    console.log('🚀 Starting Performance Benchmarks...');
    console.log(`📊 Running ${this.options.type} benchmarks with ${this.options.iterations} iterations`);
    console.log('=' .repeat(60));

    try {
      // Connect to database if needed
      if (this.options.type === 'all' || this.options.type === 'database') {
        await this.connectDatabase();
      }

      // Run specified benchmarks
      if (this.options.type === 'all') {
        await this.runAllBenchmarks();
      } else {
        await this.runSpecificBenchmark(this.options.type);
      }

      // Generate summary
      this.generateSummary();

      // Output results
      await this.outputResults();

      // Save results if requested
      if (this.options.save) {
        await this.saveResults();
      }

      // Compare with previous results if requested
      if (this.options.compare) {
        await this.compareResults();
      }

      // Check thresholds if requested
      if (this.options.threshold) {
        await this.checkThresholds();
      }

    } catch (error) {
      console.error('❌ Benchmark failed:', error.message);
      process.exit(1);
    } finally {
      // Cleanup
      if (mongoose.connection.readyState === 1) {
        await mongoose.disconnect();
      }
    }
  }

  async connectDatabase() {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coursefunnels', {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      console.log('✅ Database connected for benchmarking');
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      throw error;
    }
  }

  async runAllBenchmarks() {
    const benchmarkTypes = ['database', 'memory', 'fileio', 'cpu'];
    
    for (const type of benchmarkTypes) {
      await this.runSpecificBenchmark(type);
    }
  }

  async runSpecificBenchmark(type) {
    console.log(`\n🔄 Running ${type.toUpperCase()} benchmark...`);
    
    const results = [];
    
    for (let i = 0; i < this.options.iterations; i++) {
      process.stdout.write(`  Iteration ${i + 1}/${this.options.iterations}\r`);
      
      let result;
      switch (type) {
        case 'database':
          result = await this.runDatabaseBenchmark();
          break;
        case 'memory':
          result = await this.runMemoryBenchmark();
          break;
        case 'fileio':
          result = await this.runFileIOBenchmark();
          break;
        case 'cpu':
          result = await this.runCPUBenchmark();
          break;
        default:
          throw new Error(`Unknown benchmark type: ${type}`);
      }
      
      results.push(result);
      
      // Small delay between iterations
      await this.sleep(100);
    }
    
    console.log(`\n✅ ${type.toUpperCase()} benchmark completed`);
    
    // Calculate statistics
    this.results.benchmarks[type] = this.calculateStatistics(results);
  }

  async runDatabaseBenchmark() {
    const start = performance.now();
    
    try {
      // Test connection time
      const connectionStart = performance.now();
      await mongoose.connection.db.admin().ping();
      const connectionTime = performance.now() - connectionStart;
      
      // Test simple query
      const queryStart = performance.now();
      await mongoose.connection.db.collection('users').findOne({});
      const queryTime = performance.now() - queryStart;
      
      // Test aggregation
      const aggregationStart = performance.now();
      await mongoose.connection.db.collection('users').aggregate([
        { $group: { _id: null, count: { $sum: 1 } } }
      ]).toArray();
      const aggregationTime = performance.now() - aggregationStart;
      
      const totalTime = performance.now() - start;
      
      return {
        totalTime,
        connectionTime,
        queryTime,
        aggregationTime,
        score: this.calculateDatabaseScore(totalTime, connectionTime, queryTime)
      };
    } catch (error) {
      return {
        error: error.message,
        totalTime: performance.now() - start,
        score: 0
      };
    }
  }

  async runMemoryBenchmark() {
    const start = performance.now();
    const initialMemory = process.memoryUsage();
    
    try {
      // Memory allocation test
      const arrays = [];
      const allocationStart = performance.now();
      
      for (let i = 0; i < 1000; i++) {
        arrays.push(new Array(1000).fill(Math.random()));
      }
      
      const allocationTime = performance.now() - allocationStart;
      const afterAllocation = process.memoryUsage();
      
      // Garbage collection test
      const gcStart = performance.now();
      arrays.length = 0; // Clear arrays
      
      if (global.gc) {
        global.gc();
      }
      
      const gcTime = performance.now() - gcStart;
      const afterGC = process.memoryUsage();
      
      const totalTime = performance.now() - start;
      
      return {
        totalTime,
        allocationTime,
        gcTime,
        memoryUsage: {
          initial: initialMemory,
          afterAllocation,
          afterGC
        },
        score: this.calculateMemoryScore(allocationTime, gcTime)
      };
    } catch (error) {
      return {
        error: error.message,
        totalTime: performance.now() - start,
        score: 0
      };
    }
  }

  async runFileIOBenchmark() {
    const start = performance.now();
    const testFile = path.join(__dirname, 'benchmark-test.tmp');
    const testData = 'x'.repeat(10000); // 10KB test data
    
    try {
      // Write test
      const writeStart = performance.now();
      await fs.writeFile(testFile, testData);
      const writeTime = performance.now() - writeStart;
      
      // Read test
      const readStart = performance.now();
      const readData = await fs.readFile(testFile, 'utf8');
      const readTime = performance.now() - readStart;
      
      // Verify data integrity
      const dataIntegrity = readData === testData;
      
      // Cleanup
      await fs.unlink(testFile);
      
      const totalTime = performance.now() - start;
      
      return {
        totalTime,
        writeTime,
        readTime,
        dataIntegrity,
        score: this.calculateFileIOScore(writeTime, readTime, dataIntegrity)
      };
    } catch (error) {
      // Cleanup on error
      try {
        await fs.unlink(testFile);
      } catch (cleanupError) {
        // Ignore cleanup errors
      }
      
      return {
        error: error.message,
        totalTime: performance.now() - start,
        score: 0
      };
    }
  }

  async runCPUBenchmark() {
    const start = performance.now();
    
    try {
      // CPU intensive calculation
      const calculationStart = performance.now();
      let result = 0;
      
      for (let i = 0; i < 1000000; i++) {
        result += Math.sqrt(i) * Math.sin(i) * Math.cos(i);
      }
      
      const calculationTime = performance.now() - calculationStart;
      
      // Prime number calculation
      const primeStart = performance.now();
      const primes = this.calculatePrimes(10000);
      const primeTime = performance.now() - primeStart;
      
      const totalTime = performance.now() - start;
      
      return {
        totalTime,
        calculationTime,
        primeTime,
        primesFound: primes.length,
        score: this.calculateCPUScore(calculationTime, primeTime)
      };
    } catch (error) {
      return {
        error: error.message,
        totalTime: performance.now() - start,
        score: 0
      };
    }
  }

  calculatePrimes(limit) {
    const primes = [];
    const sieve = new Array(limit + 1).fill(true);
    
    for (let i = 2; i <= limit; i++) {
      if (sieve[i]) {
        primes.push(i);
        for (let j = i * i; j <= limit; j += i) {
          sieve[j] = false;
        }
      }
    }
    
    return primes;
  }

  calculateStatistics(results) {
    const times = results.map(r => r.totalTime).filter(t => !isNaN(t));
    const scores = results.map(r => r.score).filter(s => !isNaN(s));
    const errors = results.filter(r => r.error);
    
    return {
      iterations: results.length,
      errors: errors.length,
      timing: {
        min: Math.min(...times),
        max: Math.max(...times),
        avg: times.reduce((a, b) => a + b, 0) / times.length,
        median: this.calculateMedian(times)
      },
      score: {
        min: Math.min(...scores),
        max: Math.max(...scores),
        avg: scores.reduce((a, b) => a + b, 0) / scores.length
      },
      rawResults: results
    };
  }

  calculateMedian(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
      ? (sorted[mid - 1] + sorted[mid]) / 2 
      : sorted[mid];
  }

  calculateDatabaseScore(totalTime, connectionTime, queryTime) {
    // Lower times = higher scores
    const baseScore = 100;
    const timePenalty = (totalTime / 100) + (connectionTime / 50) + (queryTime / 25);
    return Math.max(0, baseScore - timePenalty);
  }

  calculateMemoryScore(allocationTime, gcTime) {
    const baseScore = 100;
    const timePenalty = (allocationTime / 50) + (gcTime / 25);
    return Math.max(0, baseScore - timePenalty);
  }

  calculateFileIOScore(writeTime, readTime, dataIntegrity) {
    const baseScore = 100;
    const timePenalty = (writeTime / 10) + (readTime / 5);
    const integrityBonus = dataIntegrity ? 0 : -50;
    return Math.max(0, baseScore - timePenalty + integrityBonus);
  }

  calculateCPUScore(calculationTime, primeTime) {
    const baseScore = 100;
    const timePenalty = (calculationTime / 100) + (primeTime / 50);
    return Math.max(0, baseScore - timePenalty);
  }

  generateSummary() {
    const benchmarks = Object.keys(this.results.benchmarks);
    const overallScore = benchmarks.reduce((sum, key) => {
      return sum + this.results.benchmarks[key].score.avg;
    }, 0) / benchmarks.length;
    
    this.results.summary = {
      overallScore: Math.round(overallScore),
      benchmarksRun: benchmarks.length,
      totalIterations: benchmarks.reduce((sum, key) => {
        return sum + this.results.benchmarks[key].iterations;
      }, 0),
      totalErrors: benchmarks.reduce((sum, key) => {
        return sum + this.results.benchmarks[key].errors;
      }, 0),
      performance: this.getPerformanceRating(overallScore)
    };
  }

  getPerformanceRating(score) {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Good';
    if (score >= 70) return 'Fair';
    if (score >= 60) return 'Poor';
    return 'Critical';
  }

  async outputResults() {
    switch (this.options.output) {
      case 'json':
        console.log(JSON.stringify(this.results, null, 2));
        break;
      case 'csv':
        console.log(this.formatCSV());
        break;
      default:
        this.formatConsole();
    }
  }

  formatConsole() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 PERFORMANCE BENCHMARK RESULTS');
    console.log('='.repeat(60));
    
    console.log(`\n🎯 Overall Score: ${this.results.summary.overallScore}/100 (${this.results.summary.performance})`);
    console.log(`📈 Benchmarks Run: ${this.results.summary.benchmarksRun}`);
    console.log(`🔄 Total Iterations: ${this.results.summary.totalIterations}`);
    console.log(`❌ Total Errors: ${this.results.summary.totalErrors}`);
    
    Object.entries(this.results.benchmarks).forEach(([type, data]) => {
      console.log(`\n📋 ${type.toUpperCase()} Benchmark:`);
      console.log(`   Score: ${Math.round(data.score.avg)}/100`);
      console.log(`   Avg Time: ${data.timing.avg.toFixed(2)}ms`);
      console.log(`   Min Time: ${data.timing.min.toFixed(2)}ms`);
      console.log(`   Max Time: ${data.timing.max.toFixed(2)}ms`);
      console.log(`   Errors: ${data.errors}/${data.iterations}`);
    });
    
    console.log('\n' + '='.repeat(60));
  }

  formatCSV() {
    const headers = ['Timestamp', 'Benchmark', 'Score', 'AvgTime', 'MinTime', 'MaxTime', 'Errors', 'Iterations'];
    const rows = [headers.join(',')];
    
    Object.entries(this.results.benchmarks).forEach(([type, data]) => {
      rows.push([
        this.results.timestamp,
        type,
        Math.round(data.score.avg),
        data.timing.avg.toFixed(2),
        data.timing.min.toFixed(2),
        data.timing.max.toFixed(2),
        data.errors,
        data.iterations
      ].join(','));
    });
    
    return rows.join('\n');
  }

  async saveResults() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `benchmark-results-${timestamp}.json`;
    const filepath = path.join(__dirname, '..', 'logs', filename);
    
    try {
      // Ensure logs directory exists
      await fs.mkdir(path.dirname(filepath), { recursive: true });
      
      // Save results
      await fs.writeFile(filepath, JSON.stringify(this.results, null, 2));
      console.log(`\n💾 Results saved to: ${filepath}`);
    } catch (error) {
      console.error(`❌ Failed to save results: ${error.message}`);
    }
  }

  async compareResults() {
    try {
      const logsDir = path.join(__dirname, '..', 'logs');
      const files = await fs.readdir(logsDir);
      const benchmarkFiles = files.filter(f => f.startsWith('benchmark-results-')).sort().reverse();
      
      if (benchmarkFiles.length < 2) {
        console.log('\n📊 No previous results to compare with');
        return;
      }
      
      const previousFile = path.join(logsDir, benchmarkFiles[1]);
      const previousResults = JSON.parse(await fs.readFile(previousFile, 'utf8'));
      
      console.log('\n📈 COMPARISON WITH PREVIOUS RESULTS');
      console.log('='.repeat(60));
      
      const currentScore = this.results.summary.overallScore;
      const previousScore = previousResults.summary?.overallScore || 0;
      const scoreDiff = currentScore - previousScore;
      
      console.log(`Overall Score: ${currentScore} (${scoreDiff > 0 ? '+' : ''}${scoreDiff})`);
      
      Object.entries(this.results.benchmarks).forEach(([type, current]) => {
        const previous = previousResults.benchmarks?.[type];
        if (previous) {
          const scoreDiff = current.score.avg - previous.score.avg;
          const timeDiff = current.timing.avg - previous.timing.avg;
          
          console.log(`\n${type.toUpperCase()}:`);
          console.log(`  Score: ${Math.round(current.score.avg)} (${scoreDiff > 0 ? '+' : ''}${Math.round(scoreDiff)})`);
          console.log(`  Time: ${current.timing.avg.toFixed(2)}ms (${timeDiff > 0 ? '+' : ''}${timeDiff.toFixed(2)}ms)`);
        }
      });
      
    } catch (error) {
      console.error(`❌ Failed to compare results: ${error.message}`);
    }
  }

  async checkThresholds() {
    const thresholds = {
      overallScore: 70,
      database: { score: 70, time: 100 },
      memory: { score: 70, time: 200 },
      fileio: { score: 70, time: 50 },
      cpu: { score: 70, time: 500 }
    };
    
    console.log('\n⚠️  THRESHOLD CHECKS');
    console.log('='.repeat(60));
    
    let allPassed = true;
    
    // Check overall score
    if (this.results.summary.overallScore < thresholds.overallScore) {
      console.log(`❌ Overall score below threshold: ${this.results.summary.overallScore} < ${thresholds.overallScore}`);
      allPassed = false;
    } else {
      console.log(`✅ Overall score above threshold: ${this.results.summary.overallScore} >= ${thresholds.overallScore}`);
    }
    
    // Check individual benchmarks
    Object.entries(this.results.benchmarks).forEach(([type, data]) => {
      const threshold = thresholds[type];
      if (threshold) {
        const scorePass = data.score.avg >= threshold.score;
        const timePass = data.timing.avg <= threshold.time;
        
        console.log(`\n${type.toUpperCase()}:`);
        console.log(`  Score: ${scorePass ? '✅' : '❌'} ${Math.round(data.score.avg)} ${scorePass ? '>=' : '<'} ${threshold.score}`);
        console.log(`  Time: ${timePass ? '✅' : '❌'} ${data.timing.avg.toFixed(2)}ms ${timePass ? '<=' : '>'} ${threshold.time}ms`);
        
        if (!scorePass || !timePass) {
          allPassed = false;
        }
      }
    });
    
    if (allPassed) {
      console.log('\n🎉 All thresholds passed!');
    } else {
      console.log('\n⚠️  Some thresholds failed - performance optimization recommended');
      process.exit(1);
    }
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
      case '--type':
        options.type = args[++i];
        break;
      case '--output':
        options.output = args[++i];
        break;
      case '--save':
        options.save = true;
        break;
      case '--compare':
        options.compare = true;
        break;
      case '--threshold':
        options.threshold = true;
        break;
      case '--iterations':
        options.iterations = parseInt(args[++i]);
        break;
      case '--help':
        console.log(`
Performance Benchmark Tool

Usage: node scripts/performance-benchmark.js [options]

Options:
  --type <type>        Benchmark type (database, memory, fileio, cpu, all)
  --output <format>    Output format (console, json, csv)
  --save               Save results to file
  --compare            Compare with previous results
  --threshold          Check against performance thresholds
  --iterations <num>   Number of iterations per benchmark (default: 10)
  --help               Show this help message
`);
        process.exit(0);
    }
  }
  
  const benchmark = new PerformanceBenchmark(options);
  benchmark.runBenchmarks().catch(error => {
    console.error('❌ Benchmark failed:', error);
    process.exit(1);
  });
}

module.exports = PerformanceBenchmark;