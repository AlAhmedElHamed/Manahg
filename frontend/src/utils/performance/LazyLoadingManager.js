/**
 * Lazy Loading Manager for Marketplace Components
 * Implements code splitting and dynamic imports for better performance
 */

import { lazy, Suspense } from 'react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

// Lazy load marketplace components
export const LazyMarketplaceHome = lazy(() => 
  import('../../components/marketplace/browse/MarketplaceHome')
);

export const LazyItemDetail = lazy(() => 
  import('../../components/marketplace/browse/ItemDetail')
);

export const LazySearchResults = lazy(() => 
  import('../../components/marketplace/browse/SearchResults')
);

export const LazyVendorDashboard = lazy(() => 
  import('../../components/marketplace/vendor/VendorDashboard')
);

export const LazyListingManager = lazy(() => 
  import('../../components/marketplace/vendor/ListingManager')
);

export const LazyRecommendationEngine = lazy(() => 
  import('../../components/marketplace/ai/RecommendationEngine')
);

export const LazyPersonalizedHomepage = lazy(() => 
  import('../../components/marketplace/ai/PersonalizedHomepage')
);

export const LazyAdminDashboard = lazy(() => 
  import('../../components/marketplace/admin/MarketplaceAdmin')
);

// Higher-order component for lazy loading with error boundary
export const withLazyLoading = (LazyComponent, fallback = <LoadingSpinner />) => {
  return function LazyWrapper(props) {
    return (
      <Suspense fallback={fallback}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
};

// Preload components based on user behavior
export class ComponentPreloader {
  static preloadedComponents = new Set();
  
  static preload(componentName) {
    if (this.preloadedComponents.has(componentName)) {
      return;
    }
    
    this.preloadedComponents.add(componentName);
    
    switch (componentName) {
      case 'marketplace-home':
        import('../../components/marketplace/browse/MarketplaceHome');
        break;
      case 'item-detail':
        import('../../components/marketplace/browse/ItemDetail');
        break;
      case 'search-results':
        import('../../components/marketplace/browse/SearchResults');
        break;
      case 'vendor-dashboard':
        import('../../components/marketplace/vendor/VendorDashboard');
        break;
      case 'recommendation-engine':
        import('../../components/marketplace/ai/RecommendationEngine');
        break;
      case 'admin-dashboard':
        import('../../components/marketplace/admin/MarketplaceAdmin');
        break;
      default:
        console.warn(`Unknown component for preloading: ${componentName}`);
    }
  }
  
  static preloadOnHover(componentName) {
    // Preload component when user hovers over related elements
    return {
      onMouseEnter: () => this.preload(componentName),
      onFocus: () => this.preload(componentName)
    };
  }
  
  static preloadOnIdle(componentName, timeout = 2000) {
    // Preload component when browser is idle
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => this.preload(componentName), { timeout });
    } else {
      setTimeout(() => this.preload(componentName), timeout);
    }
  }
}

// Image lazy loading utility
export class ImageLazyLoader {
  static observer = null;
  static loadedImages = new Set();
  
  static init() {
    if (!('IntersectionObserver' in window)) {
      // Fallback for browsers without IntersectionObserver
      return this.fallbackImageLoading();
    }
    
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.loadImage(entry.target);
            this.observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '50px 0px',
        threshold: 0.01
      }
    );
  }
  
  static observe(imageElement) {
    if (!this.observer) {
      this.init();
    }
    
    if (this.observer && imageElement) {
      this.observer.observe(imageElement);
    }
  }
  
  static loadImage(imageElement) {
    const src = imageElement.dataset.src;
    const srcset = imageElement.dataset.srcset;
    
    if (src && !this.loadedImages.has(src)) {
      imageElement.src = src;
      if (srcset) {
        imageElement.srcset = srcset;
      }
      
      imageElement.classList.add('loaded');
      this.loadedImages.add(src);
      
      // Remove data attributes to clean up
      delete imageElement.dataset.src;
      delete imageElement.dataset.srcset;
    }
  }
  
  static fallbackImageLoading() {
    // Fallback for browsers without IntersectionObserver
    const images = document.querySelectorAll('img[data-src]');
    images.forEach((img) => this.loadImage(img));
  }
}

// Content lazy loading for large lists
export class ContentLazyLoader {
  static createVirtualizedList(items, renderItem, containerHeight = 400, itemHeight = 100) {
    return {
      visibleItems: [],
      scrollTop: 0,
      
      updateVisibleItems(scrollTop) {
        this.scrollTop = scrollTop;
        const startIndex = Math.floor(scrollTop / itemHeight);
        const endIndex = Math.min(
          startIndex + Math.ceil(containerHeight / itemHeight) + 1,
          items.length
        );
        
        this.visibleItems = items.slice(startIndex, endIndex).map((item, index) => ({
          ...item,
          index: startIndex + index,
          top: (startIndex + index) * itemHeight
        }));
        
        return this.visibleItems;
      },
      
      getTotalHeight() {
        return items.length * itemHeight;
      }
    };
  }
}

// Bundle optimization utilities
export class BundleOptimizer {
  static analyzeBundle() {
    if (process.env.NODE_ENV === 'development') {
      // Bundle analysis in development
      const bundleInfo = {
        loadedModules: Object.keys(window.webpackChunkName || {}),
        chunkSizes: {},
        loadTimes: {}
      };
      
      console.group('Bundle Analysis');
      console.log('Loaded modules:', bundleInfo.loadedModules.length);
      console.log('Bundle info:', bundleInfo);
      console.groupEnd();
      
      return bundleInfo;
    }
  }
  
  static trackChunkLoad(chunkName) {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`Chunk '${chunkName}' loaded in ${loadTime.toFixed(2)}ms`);
      }
      
      // Send to analytics in production
      if (process.env.NODE_ENV === 'production' && window.gtag) {
        window.gtag('event', 'chunk_load', {
          chunk_name: chunkName,
          load_time: Math.round(loadTime)
        });
      }
    };
  }
}

// Service Worker utilities for caching
export class ServiceWorkerManager {
  static async register() {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
        
        // Listen for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content available
              this.showUpdateNotification();
            }
          });
        });
        
        return registration;
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }
  
  static showUpdateNotification() {
    // Show user notification about available update
    const updateBanner = document.createElement('div');
    updateBanner.className = 'update-notification';
    updateBanner.innerHTML = `
      <div class="update-content">
        <span>New version available!</span>
        <button onclick="window.location.reload()">Refresh</button>
        <button onclick="this.parentElement.parentElement.remove()">Dismiss</button>
      </div>
    `;
    
    document.body.appendChild(updateBanner);
  }
  
  static async cacheMarketplaceData(data, cacheKey) {
    if ('caches' in window) {
      try {
        const cache = await caches.open('marketplace-data-v1');
        const response = new Response(JSON.stringify(data));
        await cache.put(cacheKey, response);
      } catch (error) {
        console.error('Failed to cache data:', error);
      }
    }
  }
  
  static async getCachedData(cacheKey) {
    if ('caches' in window) {
      try {
        const cache = await caches.open('marketplace-data-v1');
        const response = await cache.match(cacheKey);
        if (response) {
          return await response.json();
        }
      } catch (error) {
        console.error('Failed to get cached data:', error);
      }
    }
    return null;
  }
}

// Performance monitoring
export class PerformanceMonitor {
  static metrics = {
    componentRenderTimes: new Map(),
    apiCallTimes: new Map(),
    userInteractions: []
  };
  
  static measureComponentRender(componentName, renderFunction) {
    const startTime = performance.now();
    const result = renderFunction();
    const endTime = performance.now();
    
    const renderTime = endTime - startTime;
    this.metrics.componentRenderTimes.set(componentName, renderTime);
    
    if (renderTime > 16) { // Longer than one frame (60fps)
      console.warn(`Slow render detected: ${componentName} took ${renderTime.toFixed(2)}ms`);
    }
    
    return result;
  }
  
  static measureApiCall(apiName, apiFunction) {
    const startTime = performance.now();
    
    return apiFunction().finally(() => {
      const endTime = performance.now();
      const callTime = endTime - startTime;
      this.metrics.apiCallTimes.set(apiName, callTime);
      
      if (callTime > 3000) { // Longer than 3 seconds
        console.warn(`Slow API call detected: ${apiName} took ${callTime.toFixed(2)}ms`);
      }
    });
  }
  
  static trackUserInteraction(interaction) {
    this.metrics.userInteractions.push({
      ...interaction,
      timestamp: Date.now()
    });
    
    // Keep only last 100 interactions
    if (this.metrics.userInteractions.length > 100) {
      this.metrics.userInteractions.shift();
    }
  }
  
  static getMetrics() {
    return {
      ...this.metrics,
      webVitals: this.getWebVitals()
    };
  }
  
  static getWebVitals() {
    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');
    
    return {
      domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart,
      firstPaint: paint.find(p => p.name === 'first-paint')?.startTime,
      firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
      memoryUsage: performance.memory ? {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit
      } : null
    };
  }
}

// Initialize lazy loading on module load
ImageLazyLoader.init();

export default {
  LazyMarketplaceHome,
  LazyItemDetail,
  LazySearchResults,
  LazyVendorDashboard,
  LazyListingManager,
  LazyRecommendationEngine,
  LazyPersonalizedHomepage,
  LazyAdminDashboard,
  withLazyLoading,
  ComponentPreloader,
  ImageLazyLoader,
  ContentLazyLoader,
  BundleOptimizer,
  ServiceWorkerManager,
  PerformanceMonitor
};