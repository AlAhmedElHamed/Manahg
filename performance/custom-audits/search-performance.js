/**
 * Custom Lighthouse audit for search performance
 * Measures search functionality performance including response times, result quality, and user experience
 */

const Audit = require('lighthouse').Audit;
const NetworkRecords = require('lighthouse/lighthouse-core/computed/network-records.js');

class SearchPerformanceAudit extends Audit {
  static get meta() {
    return {
      id: 'search-performance',
      title: 'Search Performance',
      failureTitle: 'Search performance needs improvement',
      description: 'Measures search functionality performance including API response times, autocomplete speed, filter performance, and search result rendering.',
      requiredArtifacts: ['traces', 'devtoolsLogs', 'URL'],
    };
  }

  static async audit(artifacts, context) {
    const devtoolsLog = artifacts.devtoolsLogs[Audit.DEFAULT_PASS];
    const networkRecords = await NetworkRecords.request(devtoolsLog, context);
    
    const searchMetrics = {
      searchApiCalls: [],
      autocompleteApiCalls: [],
      filterApiCalls: [],
      searchResultRequests: [],
      searchPageResources: []
    };

    // Analyze network requests for search-related patterns
    networkRecords.forEach(record => {
      const url = record.url;
      const responseTime = record.endTime - record.startTime;
      const transferSize = record.transferSize || 0;
      
      // Main search API calls
      if (url.includes('/api/search') || url.includes('/search?') || url.match(/\/search\/.*$/)) {
        searchMetrics.searchApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          method: record.requestMethod,
          queryParams: this.extractSearchParams(url)
        });
      }
      
      // Autocomplete/suggestions API calls
      if (url.includes('/api/autocomplete') || url.includes('/suggest') || url.includes('/typeahead')) {
        searchMetrics.autocompleteApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          query: this.extractQueryParam(url, 'q') || this.extractQueryParam(url, 'query')
        });
      }
      
      // Filter/facet API calls
      if (url.includes('/api/filter') || url.includes('/facet') || url.includes('/category')) {
        searchMetrics.filterApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          filterType: this.identifyFilterType(url)
        });
      }
      
      // Search result related requests (images, thumbnails, etc.)
      if (url.includes('/course-image') || url.includes('/thumbnail') || url.includes('/avatar')) {
        searchMetrics.searchResultRequests.push({
          url,
          responseTime,
          transferSize,
          resourceType: record.resourceType,
          fromCache: record.fromDiskCache || record.fromMemoryCache
        });
      }
      
      // Search page specific resources
      if (artifacts.URL.finalUrl.includes('/search') && 
          (record.resourceType === 'Script' || record.resourceType === 'Stylesheet')) {
        searchMetrics.searchPageResources.push({
          url,
          responseTime,
          transferSize,
          resourceType: record.resourceType,
          fromCache: record.fromDiskCache || record.fromMemoryCache
        });
      }
    });

    // Calculate search performance metrics
    const performanceMetrics = this.calculateSearchMetrics(searchMetrics);
    const issues = this.identifySearchIssues(searchMetrics, performanceMetrics);
    const recommendations = this.generateRecommendations(issues, performanceMetrics);
    
    // Calculate overall search performance score
    const score = this.calculateSearchScore(performanceMetrics);
    
    // Generate detailed results
    const details = this.generateSearchDetails(searchMetrics, performanceMetrics, issues);
    
    return {
      score: score / 100,
      numericValue: performanceMetrics.averageSearchTime || 0,
      numericUnit: 'millisecond',
      displayValue: performanceMetrics.averageSearchTime ? 
        `Average search time: ${Math.round(performanceMetrics.averageSearchTime)}ms` : 
        'No search activity detected',
      details,
      extendedInfo: {
        value: {
          searchMetrics,
          performanceMetrics,
          issues,
          recommendations
        }
      }
    };
  }

  static extractSearchParams(url) {
    try {
      const urlObj = new URL(url);
      const params = {};
      urlObj.searchParams.forEach((value, key) => {
        params[key] = value;
      });
      return params;
    } catch {
      return {};
    }
  }

  static extractQueryParam(url, paramName) {
    try {
      const urlObj = new URL(url);
      return urlObj.searchParams.get(paramName);
    } catch {
      return null;
    }
  }

  static identifyFilterType(url) {
    if (url.includes('category')) return 'category';
    if (url.includes('price')) return 'price';
    if (url.includes('rating')) return 'rating';
    if (url.includes('level')) return 'level';
    if (url.includes('duration')) return 'duration';
    if (url.includes('language')) return 'language';
    return 'unknown';
  }

  static calculateSearchMetrics(searchMetrics) {
    const metrics = {};
    
    // Search API performance
    if (searchMetrics.searchApiCalls.length > 0) {
      metrics.averageSearchTime = searchMetrics.searchApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / searchMetrics.searchApiCalls.length;
      metrics.maxSearchTime = Math.max(...searchMetrics.searchApiCalls.map(call => call.responseTime));
      metrics.minSearchTime = Math.min(...searchMetrics.searchApiCalls.map(call => call.responseTime));
      metrics.searchCallCount = searchMetrics.searchApiCalls.length;
      metrics.failedSearchCalls = searchMetrics.searchApiCalls.filter(call => call.statusCode >= 400).length;
    }
    
    // Autocomplete performance
    if (searchMetrics.autocompleteApiCalls.length > 0) {
      metrics.averageAutocompleteTime = searchMetrics.autocompleteApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / searchMetrics.autocompleteApiCalls.length;
      metrics.maxAutocompleteTime = Math.max(...searchMetrics.autocompleteApiCalls.map(call => call.responseTime));
      metrics.autocompleteCallCount = searchMetrics.autocompleteApiCalls.length;
    }
    
    // Filter performance
    if (searchMetrics.filterApiCalls.length > 0) {
      metrics.averageFilterTime = searchMetrics.filterApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / searchMetrics.filterApiCalls.length;
      metrics.filterCallCount = searchMetrics.filterApiCalls.length;
      metrics.filterTypes = [...new Set(searchMetrics.filterApiCalls.map(call => call.filterType))];
    }
    
    // Search result loading performance
    if (searchMetrics.searchResultRequests.length > 0) {
      metrics.averageResultResourceTime = searchMetrics.searchResultRequests.reduce((sum, req) => sum + req.responseTime, 0) / searchMetrics.searchResultRequests.length;
      metrics.totalResultResourceSize = searchMetrics.searchResultRequests.reduce((sum, req) => sum + req.transferSize, 0);
      metrics.cachedResultResources = searchMetrics.searchResultRequests.filter(req => req.fromCache).length;
      metrics.resultResourceCacheHitRate = (metrics.cachedResultResources / searchMetrics.searchResultRequests.length) * 100;
    }
    
    // Search page resource performance
    if (searchMetrics.searchPageResources.length > 0) {
      metrics.searchPageResourceTime = searchMetrics.searchPageResources.reduce((sum, res) => sum + res.responseTime, 0);
      metrics.searchPageResourceSize = searchMetrics.searchPageResources.reduce((sum, res) => sum + res.transferSize, 0);
    }
    
    return metrics;
  }

  static identifySearchIssues(searchMetrics, performanceMetrics) {
    const issues = [];
    
    // Slow search API calls
    if (performanceMetrics.averageSearchTime > 500) {
      issues.push({
        type: 'slow-search-api',
        severity: performanceMetrics.averageSearchTime > 1000 ? 'high' : 'medium',
        message: `Search API calls are slow (avg: ${Math.round(performanceMetrics.averageSearchTime)}ms)`,
        impact: 'User experience degradation, potential search abandonment',
        recommendation: 'Optimize search queries, implement caching, consider search result pagination'
      });
    }
    
    // Slow autocomplete
    if (performanceMetrics.averageAutocompleteTime > 200) {
      issues.push({
        type: 'slow-autocomplete',
        severity: performanceMetrics.averageAutocompleteTime > 500 ? 'high' : 'medium',
        message: `Autocomplete is slow (avg: ${Math.round(performanceMetrics.averageAutocompleteTime)}ms)`,
        impact: 'Poor typing experience, reduced search suggestions usage',
        recommendation: 'Implement debouncing, optimize suggestion algorithms, use client-side caching'
      });
    }
    
    // Failed search calls
    if (performanceMetrics.failedSearchCalls > 0) {
      issues.push({
        type: 'search-api-failures',
        severity: 'high',
        message: `${performanceMetrics.failedSearchCalls} search API calls failed`,
        impact: 'Users cannot search, complete functionality breakdown',
        recommendation: 'Implement error handling, fallback mechanisms, and monitoring'
      });
    }
    
    // Large search result resources
    if (performanceMetrics.totalResultResourceSize > 2000000) { // 2MB
      issues.push({
        type: 'large-search-resources',
        severity: 'medium',
        message: `Search result resources are large (${Math.round(performanceMetrics.totalResultResourceSize / 1024)}KB)`,
        impact: 'Slow search result rendering, high bandwidth usage',
        recommendation: 'Optimize images, implement lazy loading, use responsive images'
      });
    }
    
    // Low cache hit rate for result resources
    if (performanceMetrics.resultResourceCacheHitRate < 50) {
      issues.push({
        type: 'low-cache-hit-rate',
        severity: 'medium',
        message: `Low cache hit rate for search result resources (${Math.round(performanceMetrics.resultResourceCacheHitRate)}%)`,
        impact: 'Repeated downloads of same resources, slower page loads',
        recommendation: 'Implement proper caching headers, use CDN, optimize cache strategy'
      });
    }
    
    // Too many filter API calls
    if (performanceMetrics.filterCallCount > 10) {
      issues.push({
        type: 'excessive-filter-calls',
        severity: 'medium',
        message: `High number of filter API calls (${performanceMetrics.filterCallCount})`,
        impact: 'Increased server load, potential performance degradation',
        recommendation: 'Batch filter requests, implement client-side filtering where possible'
      });
    }
    
    return issues;
  }

  static generateRecommendations(issues, performanceMetrics) {
    const recommendations = [];
    
    // Performance optimization recommendations
    if (performanceMetrics.averageSearchTime > 300) {
      recommendations.push({
        category: 'API Optimization',
        priority: 'high',
        action: 'Implement search result caching and database query optimization',
        expectedImpact: 'Reduce search response time by 40-60%'
      });
    }
    
    if (performanceMetrics.averageAutocompleteTime > 150) {
      recommendations.push({
        category: 'Autocomplete Optimization',
        priority: 'medium',
        action: 'Implement debouncing and client-side suggestion caching',
        expectedImpact: 'Improve typing experience and reduce server load'
      });
    }
    
    if (performanceMetrics.resultResourceCacheHitRate < 70) {
      recommendations.push({
        category: 'Caching Strategy',
        priority: 'medium',
        action: 'Optimize caching headers and implement CDN for search result resources',
        expectedImpact: 'Reduce resource loading time by 30-50%'
      });
    }
    
    // User experience recommendations
    recommendations.push({
      category: 'User Experience',
      priority: 'medium',
      action: 'Implement search result skeleton loading and progressive enhancement',
      expectedImpact: 'Improve perceived performance and user satisfaction'
    });
    
    return recommendations;
  }

  static calculateSearchScore(performanceMetrics) {
    let score = 100;
    
    // Deduct points for slow search API
    if (performanceMetrics.averageSearchTime) {
      if (performanceMetrics.averageSearchTime > 1000) score -= 40;
      else if (performanceMetrics.averageSearchTime > 500) score -= 20;
      else if (performanceMetrics.averageSearchTime > 300) score -= 10;
    }
    
    // Deduct points for slow autocomplete
    if (performanceMetrics.averageAutocompleteTime) {
      if (performanceMetrics.averageAutocompleteTime > 500) score -= 30;
      else if (performanceMetrics.averageAutocompleteTime > 200) score -= 15;
    }
    
    // Deduct points for failed calls
    if (performanceMetrics.failedSearchCalls > 0) {
      score -= Math.min(30, performanceMetrics.failedSearchCalls * 10);
    }
    
    // Deduct points for poor caching
    if (performanceMetrics.resultResourceCacheHitRate < 50) {
      score -= 15;
    } else if (performanceMetrics.resultResourceCacheHitRate < 70) {
      score -= 8;
    }
    
    // Deduct points for large resources
    if (performanceMetrics.totalResultResourceSize > 3000000) score -= 15;
    else if (performanceMetrics.totalResultResourceSize > 2000000) score -= 8;
    
    return Math.max(0, Math.min(100, score));
  }

  static generateSearchDetails(searchMetrics, performanceMetrics, issues) {
    const headings = [
      { key: 'metric', itemType: 'text', text: 'Search Metric' },
      { key: 'value', itemType: 'numeric', text: 'Value' },
      { key: 'status', itemType: 'text', text: 'Status' }
    ];
    
    const items = [];
    
    if (performanceMetrics.averageSearchTime) {
      items.push({
        metric: 'Average Search Time',
        value: Math.round(performanceMetrics.averageSearchTime),
        status: performanceMetrics.averageSearchTime < 300 ? 'Good' : 
               performanceMetrics.averageSearchTime < 500 ? 'Fair' : 'Poor'
      });
    }
    
    if (performanceMetrics.averageAutocompleteTime) {
      items.push({
        metric: 'Average Autocomplete Time',
        value: Math.round(performanceMetrics.averageAutocompleteTime),
        status: performanceMetrics.averageAutocompleteTime < 150 ? 'Good' : 
               performanceMetrics.averageAutocompleteTime < 300 ? 'Fair' : 'Poor'
      });
    }
    
    if (performanceMetrics.searchCallCount) {
      items.push({
        metric: 'Search API Calls',
        value: performanceMetrics.searchCallCount,
        status: 'Info'
      });
    }
    
    if (performanceMetrics.resultResourceCacheHitRate !== undefined) {
      items.push({
        metric: 'Cache Hit Rate (%)',
        value: Math.round(performanceMetrics.resultResourceCacheHitRate),
        status: performanceMetrics.resultResourceCacheHitRate > 70 ? 'Good' : 
               performanceMetrics.resultResourceCacheHitRate > 50 ? 'Fair' : 'Poor'
      });
    }
    
    return {
      type: 'table',
      headings,
      items,
      summary: {
        wastedMs: Math.max(0, (performanceMetrics.averageSearchTime || 0) - 300) + 
                 Math.max(0, (performanceMetrics.averageAutocompleteTime || 0) - 150)
      }
    };
  }
}

module.exports = SearchPerformanceAudit;