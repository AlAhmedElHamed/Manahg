import axios from 'axios';


/**
 * Service for managing offline content access and synchronization
 */
class OfflineContentService {
  /**
   * Initialize the service
   */
  constructor() {
    this.baseUrl = '/api/offline-content';
    this.db = null;
    this.dbName = 'coursefunnels-offline-content';
    this.contentStoreName = 'content-packages';
    this.progressStoreName = 'offline-progress';
    this.dbVersion = 1;
    
    // Initialize IndexedDB
    this.initIndexedDB();
    
    // Register service worker
    this.registerServiceWorker();
  }

  /**
   * Initialize IndexedDB
   */
  async initIndexedDB() {
    if (!('indexedDB' in window)) {
      console.error('IndexedDB not supported in this browser');
      return;
    }

    try {
      const db = await this.openDatabase();
      this.db = db;
    } catch (error) {
      console.error('Error initializing IndexedDB:', error);
    }
  }

  /**
   * Open IndexedDB database
   */
  openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create content packages store
        if (!db.objectStoreNames.contains(this.contentStoreName)) {
          db.createObjectStore(this.contentStoreName, { keyPath: 'id' });
        }

        // Create offline progress store
        if (!db.objectStoreNames.contains(this.progressStoreName)) {
          const progressStore = db.createObjectStore(this.progressStoreName, {
            keyPath: 'id',
            autoIncrement: true
          });
          progressStore.createIndex('contentId', 'contentId', { unique: false });
          progressStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        console.error('Error opening IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Register service worker
   */
  async registerServiceWorker() {
    console.log('Service Worker registration temporarily disabled to prevent refresh loops');
    // Temporarily disabled to fix infinite refresh loop
    return;
    
    /* Original implementation - disabled until refresh loop is fixed
    if ('serviceWorker' in navigator) {
      try {
        // Check if the service worker is already registered to prevent duplicate registrations
        const existingRegistration = await navigator.serviceWorker.getRegistration();
        if (existingRegistration && existingRegistration.active) {
          console.log('Service Worker already registered, skipping registration');
          return; // Skip registration if already active
        }
        
        const registration = await navigator.serviceWorker.register('/service-worker.js', {
          // Set updateViaCache to none to prevent problematic caching behavior
          updateViaCache: 'none'
        });
        console.log('Service Worker registered with scope:', registration.scope);
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
    */
  }

  /**
   * Check if the browser supports offline features
   */
  isOfflineSupported() {
    return 'indexedDB' in window && 'serviceWorker' in navigator;
  }

  /**
   * Request content to be packaged for offline access
   * @param {Object} params - Parameters for the request
   * @param {String} params.courseId - Course ID
   * @param {String} params.contentType - Type of content (course, module, lesson)
   * @param {String} params.contentId - ID of the specific content
   * @param {Number} params.expirationDays - Number of days until content expires
   */
  async requestOfflineContent(params) {
    try {
      const response = await axios.post(`${this.baseUrl}/request`, params);
      
      // Store the request in IndexedDB
      await this.storeOfflineContentRequest(response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error requesting offline content:', error);
      throw error;
    }
  }

  /**
   * Store offline content request in IndexedDB
   * @param {Object} data - Offline content request data
   */
  async storeOfflineContentRequest(data) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readwrite');
      const store = transaction.objectStore(this.contentStoreName);
      
      // Add the request to IndexedDB
      const request = store.put({
        id: data.offlineContentId,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      request.onsuccess = () => {
        resolve();
      };
      
      request.onerror = (event) => {
        console.error('Error storing offline content request:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Get offline content status
   * @param {String} offlineContentId - Offline content ID
   */
  async getOfflineContentStatus(offlineContentId) {
    try {
      // Try to get from server first
      try {
        const response = await axios.get(`${this.baseUrl}/status/${offlineContentId}`);
        
        // Update local cache
        await this.updateOfflineContentStatus(response.data);
        
        return response.data;
      } catch (error) {
        // If server request fails, try to get from IndexedDB
        if (error.response && error.response.status === 404) {
          throw error; // Content not found, don't try IndexedDB
        }
        
        console.log('Server request failed, trying IndexedDB');
        return await this.getOfflineContentStatusFromIndexedDB(offlineContentId);
      }
    } catch (error) {
      console.error('Error getting offline content status:', error);
      throw error;
    }
  }

  /**
   * Get offline content status from IndexedDB
   * @param {String} offlineContentId - Offline content ID
   */
  async getOfflineContentStatusFromIndexedDB(offlineContentId) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readonly');
      const store = transaction.objectStore(this.contentStoreName);
      const request = store.get(offlineContentId);
      
      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result);
        } else {
          reject(new Error('Offline content not found in IndexedDB'));
        }
      };
      
      request.onerror = (event) => {
        console.error('Error getting offline content from IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Update offline content status in IndexedDB
   * @param {Object} data - Offline content data
   */
  async updateOfflineContentStatus(data) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readwrite');
      const store = transaction.objectStore(this.contentStoreName);
      
      // Get existing data first
      const getRequest = store.get(data.id);
      
      getRequest.onsuccess = () => {
        const existingData = getRequest.result || {};
        
        // Merge existing data with new data
        const updatedData = {
          ...existingData,
          ...data,
          updatedAt: new Date().toISOString()
        };
        
        // Update the data in IndexedDB
        const putRequest = store.put(updatedData);
        
        putRequest.onsuccess = () => {
          resolve();
        };
        
        putRequest.onerror = (event) => {
          console.error('Error updating offline content in IndexedDB:', event.target.error);
          reject(event.target.error);
        };
      };
      
      getRequest.onerror = (event) => {
        console.error('Error getting existing offline content from IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Get all offline content for a user
   */
  async getUserOfflineContent() {
    try {
      // Try to get from server first
      try {
        const response = await axios.get(`${this.baseUrl}/user`);
        
        // Update local cache
        await Promise.all(response.data.map(item => this.updateOfflineContentStatus(item)));
        
        return response.data;
      } catch (error) {
        // If server request fails, try to get from IndexedDB
        console.log('Server request failed, trying IndexedDB');
        return await this.getUserOfflineContentFromIndexedDB();
      }
    } catch (error) {
      console.error('Error getting user offline content:', error);
      throw error;
    }
  }

  /**
   * Get all offline content for a user from IndexedDB
   */
  async getUserOfflineContentFromIndexedDB() {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readonly');
      const store = transaction.objectStore(this.contentStoreName);
      const request = store.getAll();
      
      request.onsuccess = () => {
        resolve(request.result || []);
      };
      
      request.onerror = (event) => {
        console.error('Error getting user offline content from IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Get offline content for a specific course
   * @param {String} courseId - Course ID
   */
  async getCourseOfflineContent(courseId) {
    try {
      // Try to get from server first
      try {
        const response = await axios.get(`${this.baseUrl}/course/${courseId}`);
        
        // Update local cache
        await Promise.all(response.data.map(item => this.updateOfflineContentStatus(item)));
        
        return response.data;
      } catch (error) {
        // If server request fails, try to get from IndexedDB
        console.log('Server request failed, trying IndexedDB');
        return await this.getCourseOfflineContentFromIndexedDB(courseId);
      }
    } catch (error) {
      console.error('Error getting course offline content:', error);
      throw error;
    }
  }

  /**
   * Get offline content for a specific course from IndexedDB
   * @param {String} courseId - Course ID
   */
  async getCourseOfflineContentFromIndexedDB(courseId) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readonly');
      const store = transaction.objectStore(this.contentStoreName);
      const request = store.getAll();
      
      request.onsuccess = () => {
        const courseContent = (request.result || []).filter(
          content => content.course === courseId
        );
        resolve(courseContent);
      };
      
      request.onerror = (event) => {
        console.error('Error getting course offline content from IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Download offline content package
   * @param {String} offlineContentId - Offline content ID
   */
  async downloadOfflineContent(offlineContentId) {
    try {
      // Check if content is already downloaded
      const status = await this.getOfflineContentStatus(offlineContentId);
      
      if (status.downloadStatus === 'completed' && status.packageData) {
        console.log('Content already downloaded, using cached version');
        return status;
      }
      
      // Update status to downloading
      await this.updateOfflineContentStatus({
        id: offlineContentId,
        downloadStatus: 'downloading',
        downloadProgress: 0
      });
      
      // Download the package
      const response = await axios.get(`${this.baseUrl}/download/${offlineContentId}`, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          
          // Update download progress
          this.updateOfflineContentStatus({
            id: offlineContentId,
            downloadProgress: percentCompleted
          }).catch(err => {
            console.error('Error updating download progress:', err);
          });
        }
      });
      
      // Store the package in IndexedDB
      await this.storeOfflineContentPackage(offlineContentId, response.data);
      
      // Update status to completed
      const updatedStatus = {
        id: offlineContentId,
        downloadStatus: 'completed',
        downloadProgress: 100,
        downloadedAt: new Date().toISOString()
      };
      
      await this.updateOfflineContentStatus(updatedStatus);
      return updatedStatus;
    } catch (error) {
      console.error('Error downloading offline content:', error);
      
      // Update status to failed
      await this.updateOfflineContentStatus({
        id: offlineContentId,
        downloadStatus: 'failed',
        error: error.message
      });
      
      throw error;
    }
  }

  /**
   * Store offline content package in IndexedDB
   * @param {String} offlineContentId - Offline content ID
   * @param {Blob} packageData - Package data blob
   */
  async storeOfflineContentPackage(offlineContentId, packageData) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readwrite');
      const store = transaction.objectStore(this.contentStoreName);
      
      // Get existing data first
      const getRequest = store.get(offlineContentId);
      
      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        
        if (!existingData) {
          reject(new Error('Offline content not found in IndexedDB'));
          return;
        }
        
        // Update with package data
        existingData.packageData = packageData;
        existingData.packageSize = packageData.size;
        existingData.updatedAt = new Date().toISOString();
        
        // Store updated data
        const putRequest = store.put(existingData);
        
        putRequest.onsuccess = () => {
          resolve();
        };
        
        putRequest.onerror = (event) => {
          console.error('Error storing offline content package:', event.target.error);
          reject(event.target.error);
        };
      };
      
      getRequest.onerror = (event) => {
        console.error('Error getting existing offline content:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Delete offline content
   * @param {String} offlineContentId - Offline content ID
   */
  async deleteOfflineContent(offlineContentId) {
    try {
      // Try to delete from server first
      try {
        await axios.delete(`${this.baseUrl}/${offlineContentId}`);
      } catch (error) {
        console.log('Server delete failed, continuing with local delete');
      }
      
      // Delete from IndexedDB
      await this.deleteOfflineContentFromIndexedDB(offlineContentId);
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting offline content:', error);
      throw error;
    }
  }

  /**
   * Delete offline content from IndexedDB
   * @param {String} offlineContentId - Offline content ID
   */
  async deleteOfflineContentFromIndexedDB(offlineContentId) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readwrite');
      const store = transaction.objectStore(this.contentStoreName);
      const request = store.delete(offlineContentId);
      
      request.onsuccess = () => {
        resolve();
      };
      
      request.onerror = (event) => {
        console.error('Error deleting offline content from IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Record offline progress
   * @param {Object} progressData - Progress data
   * @param {String} progressData.type - Type of progress (lesson-progress, quiz-attempt, note)
   * @param {String} progressData.contentId - Content ID
   * @param {Object} progressData.data - Progress data
   */
  async recordOfflineProgress(progressData) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.progressStoreName, 'readwrite');
      const store = transaction.objectStore(this.progressStoreName);
      
      // Add progress data to IndexedDB
      const request = store.add({
        ...progressData,
        timestamp: new Date().toISOString(),
        syncStatus: 'pending'
      });
      
      request.onsuccess = () => {
        // Trigger background sync if available
        if ('serviceWorker' in navigator && 'SyncManager' in window) {
          navigator.serviceWorker.ready.then(registration => {
            registration.sync.register('sync-offline-progress')
              .then(() => console.log('Background sync registered'))
              .catch(err => console.error('Background sync registration failed:', err));
          });
        }
        
        resolve();
      };
      
      request.onerror = (event) => {
        console.error('Error recording offline progress:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Sync offline progress
   */
  async syncOfflineProgress() {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.progressStoreName, 'readonly');
      const store = transaction.objectStore(this.progressStoreName);
      const index = store.index('syncStatus');
      const request = index.getAll('pending');
      
      request.onsuccess = async () => {
        const pendingItems = request.result;
        
        if (pendingItems.length === 0) {
          console.log('No pending items to sync');
          return resolve({ success: true, message: 'No items to sync' });
        }
        
        console.log(`Syncing ${pendingItems.length} items`);
        
        try {
          // Send to server
          const response = await axios.post(`${this.baseUrl}/sync`, {
            items: pendingItems
          });
          
          // Mark items as synced
          await this.markItemsAsSynced(pendingItems);
          
          resolve(response.data);
        } catch (error) {
          console.error('Error syncing offline progress:', error);
          reject(error);
        }
      };
      
      request.onerror = (event) => {
        console.error('Error getting pending sync items:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Mark items as synced
   * @param {Array} items - Items to mark as synced
   */
  async markItemsAsSynced(items) {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.progressStoreName, 'readwrite');
      const store = transaction.objectStore(this.progressStoreName);
      
      let completed = 0;
      
      for (const item of items) {
        item.syncStatus = 'synced';
        item.syncedAt = new Date().toISOString();
        
        const request = store.put(item);
        
        request.onsuccess = () => {
          completed++;
          
          if (completed === items.length) {
            resolve();
          }
        };
        
        request.onerror = (event) => {
          console.error('Error marking item as synced:', event.target.error);
          reject(event.target.error);
        };
      }
    });
  }

  /**
   * Get storage usage and quota
   */
  async getStorageInfo() {
    try {
      // Try to get from server first
      try {
        const response = await axios.get(`${this.baseUrl}/storage`);
        return response.data;
      } catch (error) {
        // If server request fails, estimate from IndexedDB
        console.log('Server request failed, estimating from IndexedDB');
        return await this.estimateStorageUsage();
      }
    } catch (error) {
      console.error('Error getting storage info:', error);
      throw error;
    }
  }

  /**
   * Estimate storage usage from IndexedDB
   */
  async estimateStorageUsage() {
    if (!this.db) {
      await this.initIndexedDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.contentStoreName, 'readonly');
      const store = transaction.objectStore(this.contentStoreName);
      const request = store.getAll();
      
      request.onsuccess = () => {
        const items = request.result || [];
        
        // Calculate total size
        const storageUsed = items.reduce((total, item) => {
          return total + (item.packageSize || 0);
        }, 0);
        
        // Default quota (100MB)
        const storageQuota = 100 * 1024 * 1024;
        
        resolve({
          storageUsed,
          storageQuota,
          storagePercentage: Math.round((storageUsed / storageQuota) * 100)
        });
      };
      
      request.onerror = (event) => {
        console.error('Error estimating storage usage:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  /**
   * Check if content is available offline
   * @param {String} contentId - Content ID
   * @param {String} contentType - Content type (course, module, lesson)
   */
  async isContentAvailableOffline(contentId, contentType) {
    try {
      const offlineContents = await this.getUserOfflineContent();
      
      const matchingContent = offlineContents.find(content => 
        content.contentId === contentId && 
        content.contentType === contentType &&
        content.downloadStatus === 'completed'
      );
      
      return !!matchingContent;
    } catch (error) {
      console.error('Error checking if content is available offline:', error);
      return false;
    }
  }
}

export default new OfflineContentService();
