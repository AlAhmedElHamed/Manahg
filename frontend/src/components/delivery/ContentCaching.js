import React, {useState, useEffect, useCallback} from 'react';
import { FaServer, FaNetworkWired, FaClock, FaHistory, FaTrash, FaSync, FaEdit, FaSave, FaUndo } from 'react-icons/fa';
import './ContentCaching.css';

const ContentCaching = () => {
  const [cachingSettings, setCachingSettings] = useState({});
  const [cacheStats, setCacheStats] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editedSettings, setEditedSettings] = useState({});
  
  
const handleSettingChange = useCallback((field, value) => { {
    setEditedSettings(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        }, []);// Fetch caching settings and stats
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockCachingSettings = {
      enabled: true,
      strategy: 'adaptive', // static, adaptive, aggressive
      ttl: 3600, // seconds
      maxCacheSize: 500, // MB
      preloadPopularContent: true,
      browserCaching: true,
      cdnCaching: true,
      serverCaching: true,
      purgeOnUpdate: true,
      excludedPaths: [
        '/api/user/*',
        '/api/admin/*',
        '/checkout/*'
      ],
      contentTypes: {
        images: true,
        videos: true,
        documents: true,
        html: true,
        css: true,
        javascript: true
      },
      customHeaders: {
        'Cache-Control': 'public, max-age=3600',
        'Surrogate-Control': 'max-age=86400'
      }
    };
    
    const mockCacheStats = {
      hitRate: 78.5, // percentage
      missRate: 21.5, // percentage
      cacheSize: 342.7, // MB
      itemsInCache: 8742,
      averageResponseTime: {
        cached: 45, // ms
        uncached: 320 // ms
      },
      bandwidthSaved: 12.8, // GB
      requestsServed: {
        fromCache: 124563,
        fromOrigin: 34128
      },
      topCachedResources: [
        { path: '/assets/images/hero.jpg', hits: 12453, size: 2.1 },
        { path: '/assets/videos/intro.mp4', hits: 8932, size: 15.7 },
        { path: '/assets/css/main.css', hits: 7845, size: 0.2 },
        { path: '/assets/js/app.js', hits: 7532, size: 1.8 },
        { path: '/course/javascript-basics', hits: 6234, size: 0.5 }
      ],
      recentPurges: [
        { path: '/course/react-advanced', timestamp: '2025-05-22T14:30:00', reason: 'Content update' },
        { path: '/assets/css/*', timestamp: '2025-05-21T09:15:00', reason: 'Style changes' },
        { path: '/api/courses/*', timestamp: '2025-05-20T16:45:00', reason: 'API update' }
      ]
    };
    
    setCachingSettings(mockCachingSettings);
    setCacheStats(mockCacheStats);
    setEditedSettings(mockCachingSettings);
  }, []);
  
  // Handle form field changes
  
      }
      return {
        ...prev,
        [field]: value
      };
    });
  };
  
  // Save edited settings
  const saveSettings = () => {
    setCachingSettings(editedSettings);
    setIsEditing(false);
    // In a real app, this would make an API call to save the settings
  };
  
  // Cancel editing
  const cancelEditing = () => {
    setEditedSettings(cachingSettings);
    setIsEditing(false);
  };
  
  // Format file size
  const formatFileSize = (sizeInMB) => {
    if (sizeInMB < 1) {
      return `${(sizeInMB * 1024).toFixed(0)} KB`;
    }
    if (sizeInMB < 1024) {
      return `${sizeInMB.toFixed(1)} MB`;
    }
    return `${(sizeInMB / 1024).toFixed(2)} GB`;
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Calculate performance improvement
  const calculatePerformanceImprovement = () => {
    if (!cacheStats.averageResponseTime) return 0;
    const { cached, uncached } = cacheStats.averageResponseTime;
    return ((uncached - cached) / uncached * 100).toFixed(1);
  };
  
  return (
    <div className="content-caching">
      <div className="caching-header">
        <h2>Content Caching</h2>
        <div className="caching-status">
          <span className={`status-indicator ${cachingSettings.enabled ? 'active' : 'inactive'}`}></span>
          <span className="status-text">
            {cachingSettings.enabled ? 'Caching Enabled' : 'Caching Disabled'}
          </span>
        </div>
      </div>
      
      <div className="caching-content">
        <div className="caching-settings-panel">
          <div className="panel-header">
            <h3>Caching Settings</h3>
            {!isEditing ? (
              <button className="edit-button" onClick={() => setIsEditing(true)}>
                <FaEdit /> Edit Settings
              </button>
            ) : (
              <div className="edit-actions">
                <button className="cancel-button" onClick={cancelEditing}>
                  <FaUndo /> Cancel
                </button>
                <button className="save-button" onClick={saveSettings}>
                  <FaSave /> Save Changes
                </button>
              </div>
            )}
          </div>
          
          <div className="settings-form">
            <div className="form-row">
              <div className="form-group">
                <label>Cache Status</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="cache-status" 
                      checked={editedSettings.enabled || false} 
                      onChange={(e) => handleSettingChange('enabled', e.target.checked)}
                    />
                    <label htmlFor="cache-status"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {cachingSettings.enabled ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Caching Strategy</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.strategy || 'adaptive'} 
                    onChange={(e) => handleSettingChange('strategy', e.target.value)}
                  >
                    <option value="static">Static (Fixed TTL)</option>
                    <option value="adaptive">Adaptive (Content-based)</option>
                    <option value="aggressive">Aggressive (Maximum caching)</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {cachingSettings.strategy === 'static' && 'Static (Fixed TTL)'}
                    {cachingSettings.strategy === 'adaptive' && 'Adaptive (Content-based)'}
                    {cachingSettings.strategy === 'aggressive' && 'Aggressive (Maximum caching)'}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Default TTL (seconds)</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.ttl || 3600} 
                    onChange={(e) => handleSettingChange('ttl', parseInt(e.target.value))}
                  >
                    <option value="300">5 minutes (300s)</option>
                    <option value="900">15 minutes (900s)</option>
                    <option value="1800">30 minutes (1800s)</option>
                    <option value="3600">1 hour (3600s)</option>
                    <option value="7200">2 hours (7200s)</option>
                    <option value="14400">4 hours (14400s)</option>
                    <option value="28800">8 hours (28800s)</option>
                    <option value="86400">1 day (86400s)</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {cachingSettings.ttl} seconds
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Max Cache Size</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.maxCacheSize || 500} 
                    onChange={(e) => handleSettingChange('maxCacheSize', parseInt(e.target.value))}
                  >
                    <option value="100">100 MB</option>
                    <option value="250">250 MB</option>
                    <option value="500">500 MB</option>
                    <option value="1000">1 GB</option>
                    <option value="2000">2 GB</option>
                    <option value="5000">5 GB</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {cachingSettings.maxCacheSize >= 1000 
                      ? `${cachingSettings.maxCacheSize / 1000} GB` 
                      : `${cachingSettings.maxCacheSize} MB`}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4>Cache Layers</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Browser Caching</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="browser-caching" 
                        checked={editedSettings.browserCaching || false} 
                        onChange={(e) => handleSettingChange('browserCaching', e.target.checked)}
                      />
                      <label htmlFor="browser-caching"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cachingSettings.browserCaching ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>CDN Caching</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="cdn-caching" 
                        checked={editedSettings.cdnCaching || false} 
                        onChange={(e) => handleSettingChange('cdnCaching', e.target.checked)}
                      />
                      <label htmlFor="cdn-caching"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cachingSettings.cdnCaching ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Server Caching</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="server-caching" 
                        checked={editedSettings.serverCaching || false} 
                        onChange={(e) => handleSettingChange('serverCaching', e.target.checked)}
                      />
                      <label htmlFor="server-caching"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cachingSettings.serverCaching ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>Advanced Options</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Preload Popular Content</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="preload-content" 
                        checked={editedSettings.preloadPopularContent || false} 
                        onChange={(e) => handleSettingChange('preloadPopularContent', e.target.checked)}
                      />
                      <label htmlFor="preload-content"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cachingSettings.preloadPopularContent ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Purge on Update</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="purge-update" 
                        checked={editedSettings.purgeOnUpdate || false} 
                        onChange={(e) => handleSettingChange('purgeOnUpdate', e.target.checked)}
                      />
                      <label htmlFor="purge-update"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cachingSettings.purgeOnUpdate ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>Content Types to Cache</h4>
              <div className="form-row content-types">
                {isEditing ? (
                  <>
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox" 
                        id="cache-images" 
                        checked={editedSettings.contentTypes?.images || false} 
                        onChange={(e) => handleSettingChange('contentTypes.images', e.target.checked)}
                      />
                      <label htmlFor="cache-images">Images</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox" 
                        id="cache-videos" 
                        checked={editedSettings.contentTypes?.videos || false} 
                        onChange={(e) => handleSettingChange('contentTypes.videos', e.target.checked)}
                      />
                      <label htmlFor="cache-videos">Videos</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox" 
                        id="cache-documents" 
                        checked={editedSettings.contentTypes?.documents || false} 
                        onChange={(e) => handleSettingChange('contentTypes.documents', e.target.checked)}
                      />
                      <label htmlFor="cache-documents">Documents</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox" 
                        id="cache-html" 
                        checked={editedSettings.contentTypes?.html || false} 
                        onChange={(e) => handleSettingChange('contentTypes.html', e.target.checked)}
                      />
                      <label htmlFor="cache-html">HTML</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox" 
                        id="cache-css" 
                        checked={editedSettings.contentTypes?.css || false} 
                        onChange={(e) => handleSettingChange('contentTypes.css', e.target.checked)}
                      />
                      <label htmlFor="cache-css">CSS</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox" 
                        id="cache-javascript" 
                        checked={editedSettings.contentTypes?.javascript || false} 
                        onChange={(e) => handleSettingChange('contentTypes.javascript', e.target.checked)}
                      />
                      <label htmlFor="cache-javascript">JavaScript</label>
                    </div>
                  </>
                ) : (
                  <div className="content-types-grid">
                    {Object.entries(cachingSettings.contentTypes || {}, [handleSettingChange]).map(([type, enabled]) => (
                      <div key={type} className="content-type-item">
                        <span className={`content-type-status ${enabled ? 'enabled' : 'disabled'}`}></span>
                        <span className="content-type-name">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4>Excluded Paths</h4>
              <div className="excluded-paths">
                {isEditing ? (
                  <div className="excluded-paths-edit">
                    <textarea 
                      value={editedSettings.excludedPaths?.join('\n') || ''} 
                      onChange={(e) => handleSettingChange('excludedPaths', e.target.value.split('\n').filter(path => path.trim() !== ''))}
                      placeholder="Enter one path per line, e.g. /api/user/*"
                      rows={4}
                    />
                    <div className="help-text">Enter one path per line. Use * for wildcards.</div>
                  </div>
                ) : (
                  <div className="excluded-paths-list">
                    {cachingSettings.excludedPaths?.map((path, index) => (
                      <div key={index} className="excluded-path-item">
                        {path}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="cache-stats-panel">
          <div className="panel-header">
            <h3>Cache Performance</h3>
            <div className="stats-actions">
              <button className="purge-button">
                <FaTrash /> Purge Cache
              </button>
              <button className="sync-button">
                <FaSync /> Refresh Stats
              </button>
            </div>
          </div>
          
          <div className="stats-summary">
            <div className="stats-cards">
              <div className="stats-card">
                <div className="stats-icon">
                  <FaServer />
                </div>
                <div className="stats-value">{cacheStats.hitRate?.toFixed(1)}%</div>
                <div className="stats-label">Cache Hit Rate</div>
              </div>
              
              <div className="stats-card">
                <div className="stats-icon">
                  <FaClock />
                </div>
                <div className="stats-value">{calculatePerformanceImprovement()}%</div>
                <div className="stats-label">Performance Improvement</div>
              </div>
              
              <div className="stats-card">
                <div className="stats-icon">
                  <FaNetworkWired />
                </div>
                <div className="stats-value">{cacheStats.bandwidthSaved} GB</div>
                <div className="stats-label">Bandwidth Saved</div>
              </div>
              
              <div className="stats-card">
                <div className="stats-icon">
                  <FaDatabase />
                </div>
                <div className="stats-value">{formatFileSize(cacheStats.cacheSize)}</div>
                <div className="stats-label">Cache Size</div>
              </div>
            </div>
            
            <div className="response-time-comparison">
              <h4>Response Time Comparison</h4>
              <div className="comparison-bars">
                <div className="comparison-item">
                  <div className="comparison-label">Cached</div>
                  <div className="comparison-bar-container">
                    <div 
                      className="comparison-bar cached" 
                      style={{ width: `${(cacheStats.averageResponseTime?.cached / cacheStats.averageResponseTime?.uncached) * 100}%` }}
                    >
                      {cacheStats.averageResponseTime?.cached} ms
                    </div>
                  </div>
                </div>
                
                <div className="comparison-item">
                  <div className="comparison-label">Uncached</div>
                  <div className="comparison-bar-container">
                    <div 
                      className="comparison-bar uncached" 
                      style={{ width: '100%' }}
                    >
                      {cacheStats.averageResponseTime?.uncached} ms
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="cache-details">
            <div className="top-resources">
              <h4>Top Cached Resources</h4>
              <table className="resources-table">
                <thead>
                  <tr>
                    <th>Resource Path</th>
                    <th>Cache Hits</th>
                    <th>Size</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cacheStats.topCachedResources?.map((resource, index) => (
                    <tr key={index}>
                      <td className="resource-path">{resource.path}</td>
                      <td>{resource.hits.toLocaleString()}</td>
                      <td>{formatFileSize(resource.size)}</td>
                      <td className="actions">
                        <button className="icon-button" title="Purge this resource">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="recent-purges">
              <h4>Recent Cache Purges</h4>
              <table className="purges-table">
                <thead>
                  <tr>
                    <th>Path</th>
                    <th>Timestamp</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {cacheStats.recentPurges?.map((purge, index) => (
                    <tr key={index}>
                      <td className="purge-path">{purge.path}</td>
                      <td>{formatDate(purge.timestamp)}</td>
                      <td>{purge.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentCaching;
