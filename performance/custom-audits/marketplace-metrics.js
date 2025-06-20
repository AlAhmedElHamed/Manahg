/**
 * Custom Lighthouse audit for marketplace-specific performance metrics
 * Measures key marketplace interactions and business-critical performance indicators
 */

const Audit = require('lighthouse').Audit;
const NetworkRecords = require('lighthouse/lighthouse-core/computed/network-records.js');
const MainResource = require('lighthouse/lighthouse-core/computed/main-resource.js');

class MarketplaceMetricsAudit extends Audit {
  static get meta() {
    return {
      id: 'marketplace-metrics',
      title: 'Marketplace Performance Metrics',
      failureTitle: 'Marketplace performance metrics indicate potential issues',
      description: 'Measures marketplace-specific performance indicators including search response time, recommendation loading, and course enrollment flow performance.',
      requiredArtifacts: ['traces', 'devtoolsLogs', 'URL'],
    };
  }

  static async audit(artifacts, context) {
    const devtoolsLog = artifacts.devtoolsLogs[Audit.DEFAULT_PASS];
    const networkRecords = await NetworkRecords.request(devtoolsLog, context);
    const mainResource = await MainResource.request({URL: artifacts.URL, devtoolsLog}, context);
    
    const metrics = {
      searchApiCalls: [],
      recommendationApiCalls: [],
      courseApiCalls: [],
      enrollmentApiCalls: [],
      staticResourceLoading: [],
      thirdPartyRequests: []
    };

    // Analyze network requests for marketplace-specific patterns
    networkRecords.forEach(record => {
      const url = record.url;
      const responseTime = record.endTime - record.startTime;
      const transferSize = record.transferSize || 0;
      
      // Search API performance
      if (url.includes('/api/search') || url.includes('/search')) {
        metrics.searchApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode
        });
      }
      
      // Recommendation engine performance
      if (url.includes('/api/recommendations') || url.includes('/recommend')) {
        metrics.recommendationApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode
        });
      }
      
      // Course-related API calls
      if (url.includes('/api/courses') || url.includes('/course/')) {
        metrics.courseApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode
        });
      }
      
      // Enrollment flow performance
      if (url.includes('/api/enroll') || url.includes('/payment') || url.includes('/checkout')) {
        metrics.enrollmentApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode
        });
      }
      
      // Static resource loading (images, CSS, JS)
      if (record.resourceType === 'Image' || record.resourceType === 'Stylesheet' || record.resourceType === 'Script') {
        metrics.staticResourceLoading.push({
          url,
          responseTime,
          transferSize,
          resourceType: record.resourceType,
          fromCache: record.fromDiskCache || record.fromMemoryCache
        });
      }
      
      // Third-party requests (analytics, CDNs, etc.)
      if (!url.includes(mainResource.parsedURL.host)) {
        metrics.thirdPartyRequests.push({
          url,
          responseTime,
          transferSize,
          host: new URL(url).host
        });
      }
    });

    // Calculate performance scores
    const scores = this.calculatePerformanceScores(metrics);
    const issues = this.identifyPerformanceIssues(metrics, scores);
    
    // Determine overall score (0-100)
    const overallScore = this.calculateOverallScore(scores);
    
    // Generate detailed results
    const details = this.generateDetailedResults(metrics, scores, issues);
    
    return {
      score: overallScore / 100,
      numericValue: overallScore,
      numericUnit: 'unitless',
      displayValue: `Overall marketplace performance score: ${overallScore}`,
      details,
      extendedInfo: {
        value: {
          metrics,
          scores,
          issues
        }
      }
    };
  }

  static calculatePerformanceScores(metrics) {
    const scores = {};
    
    // Search performance score
    if (metrics.searchApiCalls.length > 0) {
      const avgSearchTime = metrics.searchApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / metrics.searchApiCalls.length;
      scores.searchPerformance = Math.max(0, 100 - (avgSearchTime / 10)); // 1000ms = 0 points
    } else {
      scores.searchPerformance = 100; // No search calls detected
    }
    
    // Recommendation performance score
    if (metrics.recommendationApiCalls.length > 0) {
      const avgRecommendationTime = metrics.recommendationApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / metrics.recommendationApiCalls.length;
      scores.recommendationPerformance = Math.max(0, 100 - (avgRecommendationTime / 15)); // 1500ms = 0 points
    } else {
      scores.recommendationPerformance = 100;
    }
    
    // Course loading performance score
    if (metrics.courseApiCalls.length > 0) {
      const avgCourseTime = metrics.courseApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / metrics.courseApiCalls.length;
      scores.coursePerformance = Math.max(0, 100 - (avgCourseTime / 8)); // 800ms = 0 points
    } else {
      scores.coursePerformance = 100;
    }
    
    // Enrollment flow performance score
    if (metrics.enrollmentApiCalls.length > 0) {
      const avgEnrollmentTime = metrics.enrollmentApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / metrics.enrollmentApiCalls.length;
      scores.enrollmentPerformance = Math.max(0, 100 - (avgEnrollmentTime / 20)); // 2000ms = 0 points
    } else {
      scores.enrollmentPerformance = 100;
    }
    
    // Static resource efficiency score
    const totalStaticSize = metrics.staticResourceLoading.reduce((sum, resource) => sum + resource.transferSize, 0);
    const cachedResources = metrics.staticResourceLoading.filter(resource => resource.fromCache).length;
    const cacheHitRate = metrics.staticResourceLoading.length > 0 ? (cachedResources / metrics.staticResourceLoading.length) * 100 : 100;
    scores.staticResourceEfficiency = Math.min(100, cacheHitRate + (totalStaticSize < 1000000 ? 20 : 0)); // Bonus for small total size
    
    // Third-party impact score
    const thirdPartyTime = metrics.thirdPartyRequests.reduce((sum, request) => sum + request.responseTime, 0);
    scores.thirdPartyImpact = Math.max(0, 100 - (thirdPartyTime / 50)); // 5000ms total = 0 points
    
    return scores;
  }

  static identifyPerformanceIssues(metrics, scores) {
    const issues = [];
    
    // Search performance issues
    if (scores.searchPerformance < 70) {
      const slowSearchCalls = metrics.searchApiCalls.filter(call => call.responseTime > 500);
      issues.push({
        type: 'search-performance',
        severity: scores.searchPerformance < 50 ? 'high' : 'medium',
        message: `Search API calls are slow (${slowSearchCalls.length} calls > 500ms)`,
        details: slowSearchCalls
      });
    }
    
    // Recommendation performance issues
    if (scores.recommendationPerformance < 70) {
      const slowRecommendationCalls = metrics.recommendationApiCalls.filter(call => call.responseTime > 750);
      issues.push({
        type: 'recommendation-performance',
        severity: scores.recommendationPerformance < 50 ? 'high' : 'medium',
        message: `Recommendation API calls are slow (${slowRecommendationCalls.length} calls > 750ms)`,
        details: slowRecommendationCalls
      });
    }
    
    // Large static resources
    const largeResources = metrics.staticResourceLoading.filter(resource => resource.transferSize > 100000);
    if (largeResources.length > 0) {
      issues.push({
        type: 'large-resources',
        severity: 'medium',
        message: `${largeResources.length} static resources are larger than 100KB`,
        details: largeResources
      });
    }
    
    // Too many third-party requests
    if (metrics.thirdPartyRequests.length > 10) {
      issues.push({
        type: 'third-party-requests',
        severity: 'medium',
        message: `High number of third-party requests (${metrics.thirdPartyRequests.length})`,
        details: metrics.thirdPartyRequests
      });
    }
    
    // Failed API calls
    const allApiCalls = [
      ...metrics.searchApiCalls,
      ...metrics.recommendationApiCalls,
      ...metrics.courseApiCalls,
      ...metrics.enrollmentApiCalls
    ];
    const failedCalls = allApiCalls.filter(call => call.statusCode >= 400);
    if (failedCalls.length > 0) {
      issues.push({
        type: 'api-failures',
        severity: 'high',
        message: `${failedCalls.length} API calls failed`,
        details: failedCalls
      });
    }
    
    return issues;
  }

  static calculateOverallScore(scores) {
    const weights = {
      searchPerformance: 0.25,
      recommendationPerformance: 0.20,
      coursePerformance: 0.20,
      enrollmentPerformance: 0.15,
      staticResourceEfficiency: 0.10,
      thirdPartyImpact: 0.10
    };
    
    let weightedSum = 0;
    let totalWeight = 0;
    
    Object.keys(weights).forEach(key => {
      if (scores[key] !== undefined) {
        weightedSum += scores[key] * weights[key];
        totalWeight += weights[key];
      }
    });
    
    return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 100;
  }

  static generateDetailedResults(metrics, scores, issues) {
    const headings = [
      { key: 'metric', itemType: 'text', text: 'Metric' },
      { key: 'score', itemType: 'numeric', text: 'Score' },
      { key: 'details', itemType: 'text', text: 'Details' }
    ];
    
    const items = [
      {
        metric: 'Search Performance',
        score: Math.round(scores.searchPerformance),
        details: `${metrics.searchApiCalls.length} search API calls`
      },
      {
        metric: 'Recommendation Performance',
        score: Math.round(scores.recommendationPerformance),
        details: `${metrics.recommendationApiCalls.length} recommendation API calls`
      },
      {
        metric: 'Course Loading Performance',
        score: Math.round(scores.coursePerformance),
        details: `${metrics.courseApiCalls.length} course API calls`
      },
      {
        metric: 'Enrollment Flow Performance',
        score: Math.round(scores.enrollmentPerformance),
        details: `${metrics.enrollmentApiCalls.length} enrollment API calls`
      },
      {
        metric: 'Static Resource Efficiency',
        score: Math.round(scores.staticResourceEfficiency),
        details: `${metrics.staticResourceLoading.length} static resources`
      },
      {
        metric: 'Third-party Impact',
        score: Math.round(scores.thirdPartyImpact),
        details: `${metrics.thirdPartyRequests.length} third-party requests`
      }
    ];
    
    return {
      type: 'table',
      headings,
      items,
      summary: {
        wastedMs: issues.reduce((sum, issue) => {
          if (issue.type.includes('performance')) {
            return sum + (issue.details?.reduce((s, d) => s + (d.responseTime || 0), 0) || 0);
          }
          return sum;
        }, 0)
      }
    };
  }
}

module.exports = MarketplaceMetricsAudit;