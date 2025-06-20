/**
 * Custom Lighthouse audit for recommendation engine performance
 * Measures recommendation system performance including response times, relevance, and personalization
 */

const Audit = require('lighthouse').Audit;
const NetworkRecords = require('lighthouse/lighthouse-core/computed/network-records.js');

class RecommendationPerformanceAudit extends Audit {
  static get meta() {
    return {
      id: 'recommendation-performance',
      title: 'Recommendation Engine Performance',
      failureTitle: 'Recommendation engine performance needs improvement',
      description: 'Measures recommendation engine performance including API response times, personalization effectiveness, and recommendation loading speed.',
      requiredArtifacts: ['traces', 'devtoolsLogs', 'URL'],
    };
  }

  static async audit(artifacts, context) {
    const devtoolsLog = artifacts.devtoolsLogs[Audit.DEFAULT_PASS];
    const networkRecords = await NetworkRecords.request(devtoolsLog, context);
    
    const recommendationMetrics = {
      recommendationApiCalls: [],
      personalizationApiCalls: [],
      similarItemsCalls: [],
      trendingItemsCalls: [],
      userBasedRecommendations: [],
      itemBasedRecommendations: [],
      recommendationResources: []
    };

    // Analyze network requests for recommendation-related patterns
    networkRecords.forEach(record => {
      const url = record.url;
      const responseTime = record.endTime - record.startTime;
      const transferSize = record.transferSize || 0;
      
      // Main recommendation API calls
      if (url.includes('/api/recommend') || url.includes('/recommendations') || url.includes('/suggest')) {
        const recommendationType = this.identifyRecommendationType(url);
        recommendationMetrics.recommendationApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          method: record.requestMethod,
          recommendationType,
          userId: this.extractUserId(url),
          itemId: this.extractItemId(url)
        });
      }
      
      // Personalization API calls
      if (url.includes('/api/personalize') || url.includes('/personal') || url.includes('/user-profile')) {
        recommendationMetrics.personalizationApiCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          userId: this.extractUserId(url)
        });
      }
      
      // Similar items API calls
      if (url.includes('/similar') || url.includes('/related') || url.includes('/also-viewed')) {
        recommendationMetrics.similarItemsCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          itemId: this.extractItemId(url)
        });
      }
      
      // Trending/popular items API calls
      if (url.includes('/trending') || url.includes('/popular') || url.includes('/featured')) {
        recommendationMetrics.trendingItemsCalls.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          category: this.extractCategory(url)
        });
      }
      
      // User-based recommendation calls
      if (url.includes('/user-based') || url.includes('/collaborative-filtering')) {
        recommendationMetrics.userBasedRecommendations.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          userId: this.extractUserId(url)
        });
      }
      
      // Item-based recommendation calls
      if (url.includes('/item-based') || url.includes('/content-based')) {
        recommendationMetrics.itemBasedRecommendations.push({
          url,
          responseTime,
          transferSize,
          statusCode: record.statusCode,
          itemId: this.extractItemId(url)
        });
      }
      
      // Recommendation-related resources (images, metadata)
      if (url.includes('/recommendation-image') || url.includes('/rec-thumb') || 
          (record.resourceType === 'Image' && url.includes('/course'))) {
        recommendationMetrics.recommendationResources.push({
          url,
          responseTime,
          transferSize,
          resourceType: record.resourceType,
          fromCache: record.fromDiskCache || record.fromMemoryCache
        });
      }
    });

    // Calculate recommendation performance metrics
    const performanceMetrics = this.calculateRecommendationMetrics(recommendationMetrics);
    const issues = this.identifyRecommendationIssues(recommendationMetrics, performanceMetrics);
    const recommendations = this.generateOptimizationRecommendations(issues, performanceMetrics);
    
    // Calculate overall recommendation performance score
    const score = this.calculateRecommendationScore(performanceMetrics);
    
    // Generate detailed results
    const details = this.generateRecommendationDetails(recommendationMetrics, performanceMetrics, issues);
    
    return {
      score: score / 100,
      numericValue: performanceMetrics.averageRecommendationTime || 0,
      numericUnit: 'millisecond',
      displayValue: performanceMetrics.averageRecommendationTime ? 
        `Average recommendation time: ${Math.round(performanceMetrics.averageRecommendationTime)}ms` : 
        'No recommendation activity detected',
      details,
      extendedInfo: {
        value: {
          recommendationMetrics,
          performanceMetrics,
          issues,
          recommendations
        }
      }
    };
  }

  static identifyRecommendationType(url) {
    if (url.includes('collaborative')) return 'collaborative-filtering';
    if (url.includes('content-based')) return 'content-based';
    if (url.includes('hybrid')) return 'hybrid';
    if (url.includes('trending')) return 'trending';
    if (url.includes('popular')) return 'popular';
    if (url.includes('similar')) return 'similar-items';
    if (url.includes('personal')) return 'personalized';
    return 'general';
  }

  static extractUserId(url) {
    const userIdMatch = url.match(/user[_-]?id[=\/](\d+)/) || url.match(/users?[=\/](\d+)/);
    return userIdMatch ? userIdMatch[1] : null;
  }

  static extractItemId(url) {
    const itemIdMatch = url.match(/item[_-]?id[=\/](\d+)/) || url.match(/course[_-]?id[=\/](\d+)/) || url.match(/courses?[=\/](\d+)/);
    return itemIdMatch ? itemIdMatch[1] : null;
  }

  static extractCategory(url) {
    const categoryMatch = url.match(/category[=\/]([^&\/]+)/);
    return categoryMatch ? decodeURIComponent(categoryMatch[1]) : null;
  }

  static calculateRecommendationMetrics(recommendationMetrics) {
    const metrics = {};
    
    // Overall recommendation performance
    const allRecommendationCalls = recommendationMetrics.recommendationApiCalls;
    if (allRecommendationCalls.length > 0) {
      metrics.averageRecommendationTime = allRecommendationCalls.reduce((sum, call) => sum + call.responseTime, 0) / allRecommendationCalls.length;
      metrics.maxRecommendationTime = Math.max(...allRecommendationCalls.map(call => call.responseTime));
      metrics.minRecommendationTime = Math.min(...allRecommendationCalls.map(call => call.responseTime));
      metrics.recommendationCallCount = allRecommendationCalls.length;
      metrics.failedRecommendationCalls = allRecommendationCalls.filter(call => call.statusCode >= 400).length;
      
      // Recommendation type distribution
      const typeDistribution = {};
      allRecommendationCalls.forEach(call => {
        typeDistribution[call.recommendationType] = (typeDistribution[call.recommendationType] || 0) + 1;
      });
      metrics.recommendationTypeDistribution = typeDistribution;
    }
    
    // Personalization performance
    if (recommendationMetrics.personalizationApiCalls.length > 0) {
      metrics.averagePersonalizationTime = recommendationMetrics.personalizationApiCalls.reduce((sum, call) => sum + call.responseTime, 0) / recommendationMetrics.personalizationApiCalls.length;
      metrics.personalizationCallCount = recommendationMetrics.personalizationApiCalls.length;
    }
    
    // Similar items performance
    if (recommendationMetrics.similarItemsCalls.length > 0) {
      metrics.averageSimilarItemsTime = recommendationMetrics.similarItemsCalls.reduce((sum, call) => sum + call.responseTime, 0) / recommendationMetrics.similarItemsCalls.length;
      metrics.similarItemsCallCount = recommendationMetrics.similarItemsCalls.length;
    }
    
    // Trending items performance
    if (recommendationMetrics.trendingItemsCalls.length > 0) {
      metrics.averageTrendingTime = recommendationMetrics.trendingItemsCalls.reduce((sum, call) => sum + call.responseTime, 0) / recommendationMetrics.trendingItemsCalls.length;
      metrics.trendingCallCount = recommendationMetrics.trendingItemsCalls.length;
    }
    
    // User-based vs Item-based performance comparison
    if (recommendationMetrics.userBasedRecommendations.length > 0) {
      metrics.averageUserBasedTime = recommendationMetrics.userBasedRecommendations.reduce((sum, call) => sum + call.responseTime, 0) / recommendationMetrics.userBasedRecommendations.length;
      metrics.userBasedCallCount = recommendationMetrics.userBasedRecommendations.length;
    }
    
    if (recommendationMetrics.itemBasedRecommendations.length > 0) {
      metrics.averageItemBasedTime = recommendationMetrics.itemBasedRecommendations.reduce((sum, call) => sum + call.responseTime, 0) / recommendationMetrics.itemBasedRecommendations.length;
      metrics.itemBasedCallCount = recommendationMetrics.itemBasedRecommendations.length;
    }
    
    // Recommendation resource loading performance
    if (recommendationMetrics.recommendationResources.length > 0) {
      metrics.averageResourceTime = recommendationMetrics.recommendationResources.reduce((sum, res) => sum + res.responseTime, 0) / recommendationMetrics.recommendationResources.length;
      metrics.totalResourceSize = recommendationMetrics.recommendationResources.reduce((sum, res) => sum + res.transferSize, 0);
      metrics.cachedResources = recommendationMetrics.recommendationResources.filter(res => res.fromCache).length;
      metrics.resourceCacheHitRate = (metrics.cachedResources / recommendationMetrics.recommendationResources.length) * 100;
    }
    
    // Calculate recommendation diversity and coverage metrics
    metrics.uniqueUsers = new Set(allRecommendationCalls.map(call => call.userId).filter(Boolean)).size;
    metrics.uniqueItems = new Set(allRecommendationCalls.map(call => call.itemId).filter(Boolean)).size;
    
    return metrics;
  }

  static identifyRecommendationIssues(recommendationMetrics, performanceMetrics) {
    const issues = [];
    
    // Slow recommendation API calls
    if (performanceMetrics.averageRecommendationTime > 750) {
      issues.push({
        type: 'slow-recommendation-api',
        severity: performanceMetrics.averageRecommendationTime > 1500 ? 'high' : 'medium',
        message: `Recommendation API calls are slow (avg: ${Math.round(performanceMetrics.averageRecommendationTime)}ms)`,
        impact: 'Poor user experience, delayed content discovery, reduced engagement',
        recommendation: 'Optimize recommendation algorithms, implement caching, use pre-computed recommendations'
      });
    }
    
    // Slow personalization
    if (performanceMetrics.averagePersonalizationTime > 500) {
      issues.push({
        type: 'slow-personalization',
        severity: performanceMetrics.averagePersonalizationTime > 1000 ? 'high' : 'medium',
        message: `Personalization is slow (avg: ${Math.round(performanceMetrics.averagePersonalizationTime)}ms)`,
        impact: 'Delayed personalized content, generic user experience',
        recommendation: 'Cache user profiles, optimize personalization algorithms, use background processing'
      });
    }
    
    // Failed recommendation calls
    if (performanceMetrics.failedRecommendationCalls > 0) {
      issues.push({
        type: 'recommendation-api-failures',
        severity: 'high',
        message: `${performanceMetrics.failedRecommendationCalls} recommendation API calls failed`,
        impact: 'Users see no recommendations, reduced content discovery, lost revenue opportunities',
        recommendation: 'Implement fallback mechanisms, error handling, and monitoring'
      });
    }
    
    // Imbalanced recommendation types
    if (performanceMetrics.recommendationTypeDistribution) {
      const types = Object.keys(performanceMetrics.recommendationTypeDistribution);
      const totalCalls = Object.values(performanceMetrics.recommendationTypeDistribution).reduce((sum, count) => sum + count, 0);
      const dominantType = types.reduce((a, b) => 
        performanceMetrics.recommendationTypeDistribution[a] > performanceMetrics.recommendationTypeDistribution[b] ? a : b
      );
      
      if (performanceMetrics.recommendationTypeDistribution[dominantType] / totalCalls > 0.8) {
        issues.push({
          type: 'recommendation-type-imbalance',
          severity: 'medium',
          message: `Over-reliance on ${dominantType} recommendations (${Math.round((performanceMetrics.recommendationTypeDistribution[dominantType] / totalCalls) * 100)}%)`,
          impact: 'Limited recommendation diversity, potential filter bubble effect',
          recommendation: 'Implement hybrid recommendation approach, balance different recommendation types'
        });
      }
    }
    
    // Large recommendation resources
    if (performanceMetrics.totalResourceSize > 1500000) { // 1.5MB
      issues.push({
        type: 'large-recommendation-resources',
        severity: 'medium',
        message: `Recommendation resources are large (${Math.round(performanceMetrics.totalResourceSize / 1024)}KB)`,
        impact: 'Slow recommendation rendering, high bandwidth usage',
        recommendation: 'Optimize images, implement lazy loading, use progressive image loading'
      });
    }
    
    // Low cache hit rate for recommendation resources
    if (performanceMetrics.resourceCacheHitRate < 60) {
      issues.push({
        type: 'low-recommendation-cache-hit-rate',
        severity: 'medium',
        message: `Low cache hit rate for recommendation resources (${Math.round(performanceMetrics.resourceCacheHitRate)}%)`,
        impact: 'Repeated downloads, slower recommendation loading',
        recommendation: 'Implement proper caching strategy, use CDN, optimize cache headers'
      });
    }
    
    // Performance difference between user-based and item-based recommendations
    if (performanceMetrics.averageUserBasedTime && performanceMetrics.averageItemBasedTime) {
      const timeDifference = Math.abs(performanceMetrics.averageUserBasedTime - performanceMetrics.averageItemBasedTime);
      if (timeDifference > 500) {
        const slowerType = performanceMetrics.averageUserBasedTime > performanceMetrics.averageItemBasedTime ? 'user-based' : 'item-based';
        issues.push({
          type: 'recommendation-algorithm-performance-gap',
          severity: 'medium',
          message: `Significant performance difference between recommendation algorithms (${slowerType} is ${Math.round(timeDifference)}ms slower)`,
          impact: 'Inconsistent user experience, potential algorithm bias',
          recommendation: `Optimize ${slowerType} recommendation algorithm or consider hybrid approach`
        });
      }
    }
    
    return issues;
  }

  static generateOptimizationRecommendations(issues, performanceMetrics) {
    const recommendations = [];
    
    // Performance optimization recommendations
    if (performanceMetrics.averageRecommendationTime > 500) {
      recommendations.push({
        category: 'Algorithm Optimization',
        priority: 'high',
        action: 'Implement pre-computed recommendations and real-time caching',
        expectedImpact: 'Reduce recommendation response time by 50-70%',
        implementation: 'Use background jobs to pre-compute popular recommendations, implement Redis caching'
      });
    }
    
    if (performanceMetrics.averagePersonalizationTime > 400) {
      recommendations.push({
        category: 'Personalization Optimization',
        priority: 'high',
        action: 'Cache user profiles and implement incremental updates',
        expectedImpact: 'Improve personalization speed by 40-60%',
        implementation: 'Store user preference vectors in fast storage, update incrementally'
      });
    }
    
    // Architecture recommendations
    recommendations.push({
      category: 'Architecture',
      priority: 'medium',
      action: 'Implement microservices architecture for recommendation engine',
      expectedImpact: 'Improve scalability and maintainability',
      implementation: 'Separate recommendation types into different services, use message queues'
    });
    
    // Caching strategy recommendations
    if (performanceMetrics.resourceCacheHitRate < 70) {
      recommendations.push({
        category: 'Caching Strategy',
        priority: 'medium',
        action: 'Implement multi-level caching for recommendation resources',
        expectedImpact: 'Reduce resource loading time by 30-50%',
        implementation: 'Use CDN, browser caching, and application-level caching'
      });
    }
    
    // Algorithm diversity recommendations
    recommendations.push({
      category: 'Algorithm Diversity',
      priority: 'medium',
      action: 'Implement hybrid recommendation approach',
      expectedImpact: 'Improve recommendation quality and user engagement',
      implementation: 'Combine collaborative filtering, content-based, and popularity-based algorithms'
    });
    
    // Monitoring and analytics recommendations
    recommendations.push({
      category: 'Monitoring',
      priority: 'low',
      action: 'Implement comprehensive recommendation analytics',
      expectedImpact: 'Better understanding of recommendation performance and user behavior',
      implementation: 'Track click-through rates, conversion rates, and recommendation effectiveness'
    });
    
    return recommendations;
  }

  static calculateRecommendationScore(performanceMetrics) {
    let score = 100;
    
    // Deduct points for slow recommendation API
    if (performanceMetrics.averageRecommendationTime) {
      if (performanceMetrics.averageRecommendationTime > 1500) score -= 40;
      else if (performanceMetrics.averageRecommendationTime > 750) score -= 25;
      else if (performanceMetrics.averageRecommendationTime > 500) score -= 15;
    }
    
    // Deduct points for slow personalization
    if (performanceMetrics.averagePersonalizationTime) {
      if (performanceMetrics.averagePersonalizationTime > 1000) score -= 25;
      else if (performanceMetrics.averagePersonalizationTime > 500) score -= 15;
    }
    
    // Deduct points for failed calls
    if (performanceMetrics.failedRecommendationCalls > 0) {
      score -= Math.min(30, performanceMetrics.failedRecommendationCalls * 15);
    }
    
    // Deduct points for poor resource caching
    if (performanceMetrics.resourceCacheHitRate < 50) {
      score -= 15;
    } else if (performanceMetrics.resourceCacheHitRate < 70) {
      score -= 8;
    }
    
    // Deduct points for large resources
    if (performanceMetrics.totalResourceSize > 2000000) score -= 12;
    else if (performanceMetrics.totalResourceSize > 1500000) score -= 6;
    
    // Bonus points for algorithm diversity
    if (performanceMetrics.recommendationTypeDistribution) {
      const typeCount = Object.keys(performanceMetrics.recommendationTypeDistribution).length;
      if (typeCount >= 3) score += 5;
    }
    
    return Math.max(0, Math.min(100, score));
  }

  static generateRecommendationDetails(recommendationMetrics, performanceMetrics, issues) {
    const headings = [
      { key: 'metric', itemType: 'text', text: 'Recommendation Metric' },
      { key: 'value', itemType: 'numeric', text: 'Value' },
      { key: 'status', itemType: 'text', text: 'Status' }
    ];
    
    const items = [];
    
    if (performanceMetrics.averageRecommendationTime) {
      items.push({
        metric: 'Average Recommendation Time',
        value: Math.round(performanceMetrics.averageRecommendationTime),
        status: performanceMetrics.averageRecommendationTime < 500 ? 'Good' : 
               performanceMetrics.averageRecommendationTime < 750 ? 'Fair' : 'Poor'
      });
    }
    
    if (performanceMetrics.averagePersonalizationTime) {
      items.push({
        metric: 'Average Personalization Time',
        value: Math.round(performanceMetrics.averagePersonalizationTime),
        status: performanceMetrics.averagePersonalizationTime < 400 ? 'Good' : 
               performanceMetrics.averagePersonalizationTime < 600 ? 'Fair' : 'Poor'
      });
    }
    
    if (performanceMetrics.recommendationCallCount) {
      items.push({
        metric: 'Recommendation API Calls',
        value: performanceMetrics.recommendationCallCount,
        status: 'Info'
      });
    }
    
    if (performanceMetrics.resourceCacheHitRate !== undefined) {
      items.push({
        metric: 'Resource Cache Hit Rate (%)',
        value: Math.round(performanceMetrics.resourceCacheHitRate),
        status: performanceMetrics.resourceCacheHitRate > 70 ? 'Good' : 
               performanceMetrics.resourceCacheHitRate > 50 ? 'Fair' : 'Poor'
      });
    }
    
    if (performanceMetrics.recommendationTypeDistribution) {
      const typeCount = Object.keys(performanceMetrics.recommendationTypeDistribution).length;
      items.push({
        metric: 'Algorithm Diversity',
        value: typeCount,
        status: typeCount >= 3 ? 'Good' : typeCount >= 2 ? 'Fair' : 'Poor'
      });
    }
    
    return {
      type: 'table',
      headings,
      items,
      summary: {
        wastedMs: Math.max(0, (performanceMetrics.averageRecommendationTime || 0) - 500) + 
                 Math.max(0, (performanceMetrics.averagePersonalizationTime || 0) - 400)
      }
    };
  }
}

module.exports = RecommendationPerformanceAudit;