/**
 * Cache Manager for Marketplace Performance Optimization
 * Implements intelligent caching strategies for search results and recommendations
 */

// Cache configuration
const CACHE_CONFIG = {
  search: {
    maxSize: 100,
    ttl: 5 * 60 * 1000, // 5 minutes
    key: 'marketplace_search'
  },
  recommendations: {
    maxSize: 50,
    ttl: 15 * 60 * 1000, // 15 minutes
    key: 'marketplace_recommendations'
  },
  items: {
    maxSize: 200,
    ttl: 30 * 60 * 1000, // 30 minutes
    key: 'marketplace_items'
  },
  categories: {
    maxSize: 20,
    ttl: 60 * 60 * 1000, // 1 hour
    key: 'marketplace_categories'
  },
  vendors: {
    maxSize: 100,
    ttl: 30 * 60 * 1000, // 30 minutes
    key: 'marketplace_vendors'
  }
};

// LRU Cache implementation
class LRUCache {
  constructor(maxSize = 100) {
    this.maxSize = maxSize;
    this.cache = new Map();
  }

  get(key) {
    if (this.cache.has(key)) {
      // Move to end (most recently used)
      const value = this.cache.get(key);
      this.cache.delete(key);
      this.cache.set(key, value);
      return value;
    }
    return null;
  }

  set(key, value) {
    if (this.cache.has(key)) {
      // Update existing key
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      // Remove least recently used
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    
    this.cache.set(key, {
      data: value,
      timestamp: Date.now()
    });
  }

  has(key) {
    return this.cache.has(key);
  }

  delete(key) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }

  size() {
    return this.cache.size;
  }

  // Get all keys for debugging
  keys() {
    return Array.from(this.cache.keys());
  }
}

// Main Cache Manager
export class CacheManager {
  static caches = {
    search: new LRUCache(CACHE_CONFIG.search.maxSize),
    recommendations: new LRUCache(CACHE_CONFIG.recommendations.maxSize),
    items: new LRUCache(CACHE_CONFIG.items.maxSize),
    categories: new LRUCache(CACHE_CONFIG.categories.maxSize),
    vendors: new LRUCache(CACHE_CONFIG.vendors.maxSize)
  };

  static statistics = {
    hits: 0,
    misses: 0,
    sets: 0,
    evictions: 0
  };

  // Get data from cache
  static get(cacheType, key) {
    const cache = this.caches[cacheType];
    if (!cache) {
      console.warn(`Unknown cache type: ${cacheType}`);
      return null;
    }

    const cached = cache.get(key);
    if (cached) {
      const config = CACHE_CONFIG[cacheType];
      const isExpired = Date.now() - cached.timestamp > config.ttl;
      
      if (isExpired) {
        cache.delete(key);
        this.statistics.misses++;
        return null;
      }
      
      this.statistics.hits++;
      return cached.data;
    }
    
    this.statistics.misses++;
    return null;
  }

  // Set data in cache
  static set(cacheType, key, data) {
    const cache = this.caches[cacheType];
    if (!cache) {
      console.warn(`Unknown cache type: ${cacheType}`);
      return;
    }

    const oldSize = cache.size();
    cache.set(key, data);
    const newSize = cache.size();
    
    this.statistics.sets++;
    if (newSize <= oldSize) {
      this.statistics.evictions++;
    }

    // Persist to localStorage for important data
    if (cacheType === 'categories' || cacheType === 'vendors') {
      this.persistToStorage(cacheType, key, data);
    }
  }

  // Delete specific cache entry
  static delete(cacheType, key) {
    const cache = this.caches[cacheType];
    if (cache) {
      cache.delete(key);
      this.removeFromStorage(cacheType, key);
    }
  }

  // Clear entire cache type
  static clear(cacheType) {
    const cache = this.caches[cacheType];
    if (cache) {
      cache.clear();
      this.clearStorage(cacheType);
    }
  }

  // Clear all caches
  static clearAll() {
    Object.keys(this.caches).forEach(cacheType => {
      this.clear(cacheType);
    });
    this.statistics = { hits: 0, misses: 0, sets: 0, evictions: 0 };
  }

  // Get cache statistics
  static getStatistics() {
    const total = this.statistics.hits + this.statistics.misses;
    const hitRate = total > 0 ? (this.statistics.hits / total * 100).toFixed(2) : 0;
    
    return {
      ...this.statistics,
      hitRate: `${hitRate}%`,
      cacheInfo: Object.keys(this.caches).reduce((info, cacheType) => {
        info[cacheType] = {
          size: this.caches[cacheType].size(),
          maxSize: CACHE_CONFIG[cacheType].maxSize,
          ttl: CACHE_CONFIG[cacheType].ttl
        };
        return info;
      }, {})
    };
  }

  // Persist important data to localStorage
  static persistToStorage(cacheType, key, data) {
    try {
      const storageKey = `${CACHE_CONFIG[cacheType].key}_${key}`;
      const cacheEntry = {
        data,
        timestamp: Date.now(),
        ttl: CACHE_CONFIG[cacheType].ttl
      };
      localStorage.setItem(storageKey, JSON.stringify(cacheEntry));
    } catch (error) {
      console.warn('Failed to persist to localStorage:', error);
    }
  }

  // Load data from localStorage
  static loadFromStorage(cacheType, key) {
    try {
      const storageKey = `${CACHE_CONFIG[cacheType].key}_${key}`;
      const cached = localStorage.getItem(storageKey);
      
      if (cached) {
        const cacheEntry = JSON.parse(cached);
        const isExpired = Date.now() - cacheEntry.timestamp > cacheEntry.ttl;
        
        if (!isExpired) {
          return cacheEntry.data;
        } else {
          localStorage.removeItem(storageKey);
        }
      }
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
    return null;
  }

  // Remove from localStorage
  static removeFromStorage(cacheType, key) {
    try {
      const storageKey = `${CACHE_CONFIG[cacheType].key}_${key}`;
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Failed to remove from localStorage:', error);
    }
  }

  // Clear localStorage for cache type
  static clearStorage(cacheType) {
    try {
      const prefix = CACHE_CONFIG[cacheType].key;
      const keysToRemove = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Failed to clear localStorage:', error);
    }
  }

  // Initialize cache from localStorage
  static initializeFromStorage() {
    Object.keys(CACHE_CONFIG).forEach(cacheType => {
      try {
        const prefix = CACHE_CONFIG[cacheType].key;
        
        for (let i = 0; i < localStorage.length; i++) {
          const storageKey = localStorage.key(i);
          if (storageKey && storageKey.startsWith(prefix)) {
            const key = storageKey.replace(`${prefix}_`, '');
            const data = this.loadFromStorage(cacheType, key);
            
            if (data) {
              this.caches[cacheType].set(key, data);
            }
          }
        }
      } catch (error) {
        console.warn(`Failed to initialize ${cacheType} cache from storage:`, error);
      }
    });
  }
}

// Search Cache with intelligent key generation
export class SearchCache {
  static generateKey(query, filters = {}, sort = {}) {
    const normalizedQuery = query.toLowerCase().trim();
    const filterString = Object.keys(filters)
      .sort()
      .map(key => `${key}:${JSON.stringify(filters[key])}`)
      .join('|');
    const sortString = Object.keys(sort)
      .sort()
      .map(key => `${key}:${sort[key]}`)
      .join('|');
    
    return `${normalizedQuery}__${filterString}__${sortString}`;
  }

  static get(query, filters, sort) {
    const key = this.generateKey(query, filters, sort);
    return CacheManager.get('search', key);
  }

  static set(query, filters, sort, results) {
    const key = this.generateKey(query, filters, sort);
    CacheManager.set('search', key, results);
  }

  static invalidateByQuery(query) {
    const cache = CacheManager.caches.search;
    const keysToDelete = cache.keys().filter(key => 
      key.startsWith(query.toLowerCase().trim())
    );
    
    keysToDelete.forEach(key => cache.delete(key));
  }
}

// Recommendation Cache with user-specific keys
export class RecommendationCache {
  static generateKey(userId, type, context = {}) {
    const contextString = Object.keys(context)
      .sort()
      .map(key => `${key}:${context[key]}`)
      .join('|');
    
    return `${userId}__${type}__${contextString}`;
  }

  static get(userId, type, context) {
    const key = this.generateKey(userId, type, context);
    return CacheManager.get('recommendations', key);
  }

  static set(userId, type, context, recommendations) {
    const key = this.generateKey(userId, type, context);
    CacheManager.set('recommendations', key, recommendations);
  }

  static invalidateForUser(userId) {
    const cache = CacheManager.caches.recommendations;
    const keysToDelete = cache.keys().filter(key => 
      key.startsWith(`${userId}__`)
    );
    
    keysToDelete.forEach(key => cache.delete(key));
  }
}

// Item Cache for individual marketplace items
export class ItemCache {
  static get(itemId) {
    return CacheManager.get('items', itemId);
  }

  static set(itemId, itemData) {
    CacheManager.set('items', itemId, itemData);
  }

  static invalidate(itemId) {
    CacheManager.delete('items', itemId);
  }

  static preload(itemIds) {
    // Preload multiple items (useful for search results)
    return itemIds.filter(id => !CacheManager.caches.items.has(id));
  }
}

// Cache warming strategies
export class CacheWarmer {
  static async warmSearchCache(popularQueries) {
    console.log('Warming search cache with popular queries...');
    
    for (const query of popularQueries) {
      try {
        // Simulate search API call
        const results = await this.fetchSearchResults(query.text, query.filters);
        SearchCache.set(query.text, query.filters, {}, results);
      } catch (error) {
        console.warn(`Failed to warm cache for query: ${query.text}`, error);
      }
    }
  }

  static async warmRecommendationCache(userIds, types) {
    console.log('Warming recommendation cache...');
    
    for (const userId of userIds) {
      for (const type of types) {
        try {
          const recommendations = await this.fetchRecommendations(userId, type);
          RecommendationCache.set(userId, type, {}, recommendations);
        } catch (error) {
          console.warn(`Failed to warm recommendations for user: ${userId}`, error);
        }
      }
    }
  }

  static async warmCategoryCache() {
    console.log('Warming category cache...');
    
    try {
      const categories = await this.fetchCategories();
      CacheManager.set('categories', 'all', categories);
    } catch (error) {
      console.warn('Failed to warm category cache:', error);
    }
  }

  // Real API calls using backend services
  static async fetchSearchResults(query, filters) {
    try {
      const { default: courseFunnelsService } = await import('../../services/courseFunnels.service');
      const response = await courseFunnelsService.searchMarketplace({
        query,
        filters,
        page: 1,
        limit: 20
      });
      
      if (response.success) {
        return {
          items: response.data.items || [],
          total: response.data.total || 0,
          page: response.data.page || 1
        };
      }
      
      return { items: [], total: 0, page: 1 };
    } catch (error) {
      console.error('Error fetching search results for cache:', error);
      return { items: [], total: 0, page: 1 };
    }
  }

  static async fetchRecommendations(userId, type) {
    try {
      const { default: courseFunnelsService } = await import('../../services/courseFunnels.service');
      const response = await courseFunnelsService.getCourseRecommendations({
        userId,
        type,
        context: 'cache_warming'
      });
      
      if (response.success) {
        return response.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching recommendations for cache:', error);
      return [];
    }
  }

  static async fetchCategories() {
    try {
      const { default: courseFunnelsService } = await import('../../services/courseFunnels.service');
      const response = await courseFunnelsService.getCourses({
        categoriesOnly: true
      });
      
      if (response.success) {
        // Extract unique categories from courses
        const categories = [...new Set(
          response.data.map(course => course.category).filter(Boolean)
        )];
        return categories;
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching categories for cache:', error);
      return [];
    }
  }
}

// Cache invalidation strategies
export class CacheInvalidator {
  static onItemUpdate(itemId) {
    // Invalidate item cache
    ItemCache.invalidate(itemId);
    
    // Invalidate related search results
    this.invalidateSearchCacheForItem(itemId);
    
    // Invalidate recommendations that might include this item
    this.invalidateRecommendationsForItem(itemId);
  }

  static onUserPreferencesUpdate(userId) {
    // Invalidate user's recommendations
    RecommendationCache.invalidateForUser(userId);
  }

  static onCategoryUpdate() {
    // Invalidate category cache
    CacheManager.clear('categories');
    
    // Invalidate search results that use category filters
    this.invalidateSearchCacheWithCategoryFilters();
  }

  static invalidateSearchCacheForItem(itemId) {
    // This would require more sophisticated tracking
    // For now, we'll clear all search cache
    CacheManager.clear('search');
  }

  static invalidateRecommendationsForItem(itemId) {
    // This would require tracking which recommendations include which items
    // For now, we'll clear all recommendations
    CacheManager.clear('recommendations');
  }

  static invalidateSearchCacheWithCategoryFilters() {
    const cache = CacheManager.caches.search;
    const keysToDelete = cache.keys().filter(key => 
      key.includes('category:')
    );
    
    keysToDelete.forEach(key => cache.delete(key));
  }
}

// Initialize cache manager
CacheManager.initializeFromStorage();

// Export default cache manager
export default {
  CacheManager,
  SearchCache,
  RecommendationCache,
  ItemCache,
  CacheWarmer,
  CacheInvalidator
};