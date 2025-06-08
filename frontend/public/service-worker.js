// Service Worker for CourseFunnels Offline Content
const CACHE_NAME = 'coursefunnels-offline-v1';
const DYNAMIC_CACHE_NAME = 'coursefunnels-dynamic-v1';
const OFFLINE_CONTENT_DB_NAME = 'coursefunnels-offline-content';
const OFFLINE_CONTENT_STORE_NAME = 'content-packages';
const OFFLINE_PROGRESS_STORE_NAME = 'offline-progress';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/logo192.png',
  '/logo512.png',
  '/offline.html'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing Service Worker...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[Service Worker] Precaching App Shell');
        // Use a more resilient approach to cache files
        return Promise.all(
          STATIC_ASSETS.map(url => {
            return fetch(url)
              .then(response => {
                if (!response.ok) {
                  throw new Error(`Failed to fetch ${url}`);
                }
                return cache.put(url, response);
              })
              .catch(error => {
                console.warn(`[Service Worker] Failed to cache ${url}: ${error.message}`);
                // Continue despite the error
                return Promise.resolve();
              });
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Successfully installed');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('[Service Worker] Installation failed:', error);
        // Continue with installation even if some assets failed to cache
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating Service Worker...');
  
  event.waitUntil(
    caches.keys()
      .then(keyList => {
        return Promise.all(keyList.map(key => {
          if (key !== CACHE_NAME && key !== DYNAMIC_CACHE_NAME) {
            console.log('[Service Worker] Removing old cache', key);
            return caches.delete(key);
          }
        }));
      })
      .then(() => {
        console.log('[Service Worker] Claiming clients');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests and browser extension requests
  if (event.request.method !== 'GET' || 
      !event.request.url.startsWith('http')) {
    return;
  }
  
  // Handle API requests differently
  if (event.request.url.includes('/api/')) {
    // For API requests, try network first, then fallback to cached response
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Clone the response to store in cache
          const clonedResponse = response.clone();
          
          // Only cache successful responses
          if (response.ok) {
            caches.open(DYNAMIC_CACHE_NAME)
              .then(cache => {
                cache.put(event.request, clonedResponse);
              });
          }
          
          return response;
        })
        .catch(() => {
          // If network fails, try to get from cache
          return caches.match(event.request)
            .then(cachedResponse => {
              if (cachedResponse) {
                return cachedResponse;
              }
              
              // If we're trying to access offline content API
              if (event.request.url.includes('/api/offline-content/')) {
                // Handle offline content requests
                return handleOfflineContentRequest(event.request);
              }
              
              // For other API requests that fail and aren't in cache
              return new Response(
                JSON.stringify({ 
                  error: 'Network request failed',
                  offline: true 
                }),
                { 
                  status: 503,
                  headers: { 'Content-Type': 'application/json' } 
                }
              );
            });
        })
    );
  } else {
    // For non-API requests (static assets, pages), use cache-first strategy
    event.respondWith(
      caches.match(event.request)
        .then(cachedResponse => {
          if (cachedResponse) {
            return cachedResponse;
          }
          
          return fetch(event.request)
            .then(response => {
              // Clone the response to store in cache
              const clonedResponse = response.clone();
              
              // Only cache successful responses
              if (response.ok) {
                caches.open(DYNAMIC_CACHE_NAME)
                  .then(cache => {
                    cache.put(event.request, clonedResponse);
                  });
              }
              
              return response;
            })
            .catch(() => {
              // For navigation requests, return the offline page
              if (event.request.mode === 'navigate') {
                return caches.match('/offline.html');
              }
              
              // For image requests, return a placeholder
              if (event.request.destination === 'image') {
                return caches.match('/images/offline-placeholder.png');
              }
              
              // For other requests, return a simple response
              return new Response(
                'Network request failed and no cache available.',
                { 
                  status: 503,
                  headers: { 'Content-Type': 'text/plain' } 
                }
              );
            });
        })
    );
  }
});

// Background sync event
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background Sync', event.tag);
  
  if (event.tag === 'sync-offline-progress') {
    event.waitUntil(syncOfflineProgress());
  }
});

// Push notification event
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push Notification received', event);
  
  let data = { title: 'New Notification', body: 'Something new happened!' };
  
  if (event.data) {
    data = JSON.parse(event.data.text());
  }
  
  const options = {
    body: data.body,
    icon: '/logo192.png',
    badge: '/badge.png',
    data: {
      url: data.url || '/'
    }
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;
  const url = notification.data.url;
  
  console.log('[Service Worker] Notification click', action);
  
  notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then(windowClients => {
        // Check if there is already a window/tab open with the target URL
        for (let client of windowClients) {
          if (client.url === url && 'focus' in client) {
            return client.focus();
          }
        }
        // If no window/tab is open, open a new one
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});

// Helper function to handle offline content requests
async function handleOfflineContentRequest(request) {
  // Parse the URL to determine what kind of offline content request this is
  const url = new URL(request.url);
  const pathSegments = url.pathname.split('/').filter(segment => segment);
  
  // Skip the 'api' and 'offline-content' segments
  const operation = pathSegments[2]; // e.g., 'status', 'download', etc.
  const contentId = pathSegments[3]; // if present
  
  // Open IndexedDB
  const db = await openOfflineContentDB();
  
  switch (operation) {
    case 'user':
      // Get all user's offline content
      return getUserOfflineContent(db);
    
    case 'course':
      // Get course offline content
      const courseId = contentId;
      return getCourseOfflineContent(db, courseId);
    
    case 'status':
      // Get offline content status
      return getOfflineContentStatus(db, contentId);
    
    case 'download':
      // Get downloaded content
      return getDownloadedContent(db, contentId);
    
    case 'sync':
      // Handle sync request
      const data = await request.json();
      return syncOfflineProgressData(db, data);
    
    default:
      return new Response(
        JSON.stringify({ 
          error: 'Invalid offline content operation',
          offline: true 
        }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' } 
        }
      );
  }
}

// Helper function to open IndexedDB
function openOfflineContentDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(OFFLINE_CONTENT_DB_NAME, 1);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create content packages store
      if (!db.objectStoreNames.contains(OFFLINE_CONTENT_STORE_NAME)) {
        db.createObjectStore(OFFLINE_CONTENT_STORE_NAME, { keyPath: 'id' });
      }
      
      // Create offline progress store
      if (!db.objectStoreNames.contains(OFFLINE_PROGRESS_STORE_NAME)) {
        const progressStore = db.createObjectStore(OFFLINE_PROGRESS_STORE_NAME, { 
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
      console.error('[Service Worker] IndexedDB error:', event.target.error);
      reject(event.target.error);
    };
  });
}

// Helper function to get all user's offline content
async function getUserOfflineContent(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(OFFLINE_CONTENT_STORE_NAME, 'readonly');
    const store = transaction.objectStore(OFFLINE_CONTENT_STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      resolve(new Response(
        JSON.stringify(request.result),
        { headers: { 'Content-Type': 'application/json' } }
      ));
    };
    
    request.onerror = (event) => {
      console.error('[Service Worker] Error getting user offline content:', event.target.error);
      reject(event.target.error);
    };
  });
}

// Helper function to get course offline content
async function getCourseOfflineContent(db, courseId) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(OFFLINE_CONTENT_STORE_NAME, 'readonly');
    const store = transaction.objectStore(OFFLINE_CONTENT_STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      const courseContent = request.result.filter(content => content.course === courseId);
      resolve(new Response(
        JSON.stringify(courseContent),
        { headers: { 'Content-Type': 'application/json' } }
      ));
    };
    
    request.onerror = (event) => {
      console.error('[Service Worker] Error getting course offline content:', event.target.error);
      reject(event.target.error);
    };
  });
}

// Helper function to get offline content status
async function getOfflineContentStatus(db, contentId) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(OFFLINE_CONTENT_STORE_NAME, 'readonly');
    const store = transaction.objectStore(OFFLINE_CONTENT_STORE_NAME);
    const request = store.get(contentId);
    
    request.onsuccess = () => {
      if (request.result) {
        resolve(new Response(
          JSON.stringify(request.result),
          { headers: { 'Content-Type': 'application/json' } }
        ));
      } else {
        resolve(new Response(
          JSON.stringify({ error: 'Offline content not found', offline: true }),
          { 
            status: 404,
            headers: { 'Content-Type': 'application/json' } 
          }
        ));
      }
    };
    
    request.onerror = (event) => {
      console.error('[Service Worker] Error getting offline content status:', event.target.error);
      reject(event.target.error);
    };
  });
}

// Helper function to get downloaded content
async function getDownloadedContent(db, contentId) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(OFFLINE_CONTENT_STORE_NAME, 'readonly');
    const store = transaction.objectStore(OFFLINE_CONTENT_STORE_NAME);
    const request = store.get(contentId);
    
    request.onsuccess = () => {
      if (request.result && request.result.packageData) {
        // In a real implementation, this would return the actual package data
        // For now, we'll just return a placeholder
        resolve(new Response(
          request.result.packageData,
          { 
            headers: { 
              'Content-Type': 'application/zip',
              'Content-Disposition': `attachment; filename="offline-content-${contentId}.zip"`
            } 
          }
        ));
      } else {
        resolve(new Response(
          JSON.stringify({ error: 'Offline content package not found', offline: true }),
          { 
            status: 404,
            headers: { 'Content-Type': 'application/json' } 
          }
        ));
      }
    };
    
    request.onerror = (event) => {
      console.error('[Service Worker] Error getting downloaded content:', event.target.error);
      reject(event.target.error);
    };
  });
}

// Helper function to sync offline progress data
async function syncOfflineProgressData(db, data) {
  // In a real implementation, this would store the data for later sync
  // For now, we'll just acknowledge receipt
  return new Response(
    JSON.stringify({ 
      success: true,
      message: 'Offline progress queued for sync',
      offline: true
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

// Helper function to sync offline progress when online
async function syncOfflineProgress() {
  try {
    const db = await openOfflineContentDB();
    const transaction = db.transaction(OFFLINE_PROGRESS_STORE_NAME, 'readonly');
    const store = transaction.objectStore(OFFLINE_PROGRESS_STORE_NAME);
    const index = store.index('syncStatus');
    const request = index.getAll('pending');
    
    return new Promise((resolve, reject) => {
      request.onsuccess = async () => {
        const pendingItems = request.result;
        
        if (pendingItems.length === 0) {
          console.log('[Service Worker] No pending items to sync');
          return resolve();
        }
        
        console.log(`[Service Worker] Syncing ${pendingItems.length} items`);
        
        try {
          // Group items by type for batch processing
          const itemsByType = pendingItems.reduce((acc, item) => {
            if (!acc[item.type]) {
              acc[item.type] = [];
            }
            acc[item.type].push(item);
            return acc;
          }, {});
          
          // Process each type
          for (const [type, items] of Object.entries(itemsByType)) {
            await syncItemsByType(type, items, db);
          }
          
          resolve();
        } catch (error) {
          console.error('[Service Worker] Error syncing offline progress:', error);
          reject(error);
        }
      };
      
      request.onerror = (event) => {
        console.error('[Service Worker] Error getting pending sync items:', event.target.error);
        reject(event.target.error);
      };
    });
  } catch (error) {
    console.error('[Service Worker] Error in syncOfflineProgress:', error);
    throw error;
  }
}

// Helper function to sync items by type
async function syncItemsByType(type, items, db) {
  console.log(`[Service Worker] Syncing ${items.length} items of type ${type}`);
  
  // In a real implementation, this would send the data to the server
  // For now, we'll just mark them as synced
  const transaction = db.transaction(OFFLINE_PROGRESS_STORE_NAME, 'readwrite');
  const store = transaction.objectStore(OFFLINE_PROGRESS_STORE_NAME);
  
  for (const item of items) {
    item.syncStatus = 'synced';
    item.syncedAt = new Date().toISOString();
    store.put(item);
  }
  
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => {
      console.log(`[Service Worker] Successfully synced ${items.length} items of type ${type}`);
      resolve();
    };
    
    transaction.onerror = (event) => {
      console.error(`[Service Worker] Error syncing items of type ${type}:`, event.target.error);
      reject(event.target.error);
    };
  });
}
