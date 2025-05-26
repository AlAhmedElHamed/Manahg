import React, {useState, useEffect, useCallback} from 'react';
import { FaGlobe, FaServer, FaClock, FaChartLine, FaCheck, FaTimes, FaEdit, FaSave, FaUndo } from 'react-icons/fa';
import './CDNConfiguration.css';

const CDNConfiguration = () => {
  const [cdnSettings, setCdnSettings] = useState({});
  const [edgeLocations, setEdgeLocations] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editedSettings, setEditedSettings] = useState({});
  
  
const formatTTL = useCallback((seconds) => { {
    if (seconds === 0) return '0 seconds';
    if (seconds < 60) return `${seconds} seconds`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours`;
    if (seconds < 2592000) return `${Math.floor(seconds / 86400)} days`;
    if (seconds < 31536000) return `${Math.floor(seconds / 2592000)} months`;
    return `${Math.floor(seconds / 31536000)} years`;
  }, []);// Fetch CDN settings, edge locations, and performance metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockCdnSettings = {
      provider: 'CloudFront',
      enabled: true,
      defaultTTL: 86400, // 24 hours in seconds
      maxTTL: 31536000, // 1 year in seconds
      minTTL: 0,
      compressionEnabled: true,
      httpVersion: 'http2',
      originShieldEnabled: true,
      geoRestrictions: {
        enabled: false,
        restrictionType: 'blacklist',
        countries: []
      },
      cacheSettings: {
        queryStringForwarding: true,
        cookieForwarding: false,
        headerForwarding: ['Origin', 'Access-Control-Request-Headers', 'Access-Control-Request-Method']
      }
    };
    
    const mockEdgeLocations = [
      {
        id: 'na-east-1',
        name: 'North America (East)',
        status: 'active',
        latency: 28, // ms
        requestVolume: 42.5, // percentage
        cacheHitRate: 94.2 // percentage
      },
      {
        id: 'na-west-1',
        name: 'North America (West)',
        status: 'active',
        latency: 35,
        requestVolume: 18.7,
        cacheHitRate: 92.8
      },
      {
        id: 'eu-central-1',
        name: 'Europe (Central)',
        status: 'active',
        latency: 45,
        requestVolume: 24.3,
        cacheHitRate: 91.5
      },
      {
        id: 'ap-southeast-1',
        name: 'Asia Pacific (Southeast)',
        status: 'active',
        latency: 78,
        requestVolume: 10.2,
        cacheHitRate: 89.7
      },
      {
        id: 'sa-east-1',
        name: 'South America (East)',
        status: 'active',
        latency: 92,
        requestVolume: 4.3,
        cacheHitRate: 87.2
      }
    ];
    
    const mockPerformanceMetrics = {
      globalCacheHitRate: 92.5,
      averageLatency: 48, // ms
      bandwidthSavings: 78.3, // percentage
      errorRate: 0.12, // percentage
      totalRequests: 15782435,
      totalBandwidth: 42.7, // TB
      timeSeriesData: [
        { date: '2025-05-16', requests: 2245678, bandwidth: 6.2, cacheHitRate: 91.8 },
        { date: '2025-05-17', requests: 2102345, bandwidth: 5.8, cacheHitRate: 92.1 },
        { date: '2025-05-18', requests: 1987654, bandwidth: 5.5, cacheHitRate: 92.3 },
        { date: '2025-05-19', requests: 2356789, bandwidth: 6.5, cacheHitRate: 92.7 },
        { date: '2025-05-20', requests: 2456789, bandwidth: 6.8, cacheHitRate: 92.9 },
        { date: '2025-05-21', requests: 2345678, bandwidth: 6.4, cacheHitRate: 92.4 },
        { date: '2025-05-22', requests: 2287502, bandwidth: 6.3, cacheHitRate: 92.5 }
      ]
    };
    
    setCdnSettings(mockCdnSettings);
    setEdgeLocations(mockEdgeLocations);
    setPerformanceMetrics(mockPerformanceMetrics);
    setEditedSettings(mockCdnSettings);
  }, []);
  
  // Format seconds to human-readable time
  
  
  // Handle form field changes
  const handleSettingChange = (field, value) => {
    setEditedSettings(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        };
      }
      return {
        ...prev,
        [field]: value
      };
    });
  };
  
  // Save edited settings
  const saveSettings = () => {
    setCdnSettings(editedSettings);
    setIsEditing(false);
    // In a real app, this would make an API call to save the settings
  };
  
  // Cancel editing
  const cancelEditing = () => {
    setEditedSettings(cdnSettings);
    setIsEditing(false);
  };
  
  return (
    <div className="cdn-configuration">
      <div className="cdn-header">
        <h2>CDN Configuration</h2>
        <div className="cdn-status">
          <span className={`status-indicator ${cdnSettings.enabled ? 'active' : 'inactive'}`}></span>
          <span className="status-text">
            {cdnSettings.enabled ? 'CDN Active' : 'CDN Inactive'}
          </span>
        </div>
      </div>
      
      <div className="cdn-content">
        <div className="cdn-settings-panel">
          <div className="panel-header">
            <h3>Global CDN Settings</h3>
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
                <label>CDN Provider</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.provider || ''} 
                    onChange={(e) => handleSettingChange('provider', e.target.value)}
                  >
                    <option value="CloudFront">AWS CloudFront</option>
                    <option value="Cloudflare">Cloudflare</option>
                    <option value="Akamai">Akamai</option>
                    <option value="Fastly">Fastly</option>
                  </select>
                ) : (
                  <div className="setting-value">{cdnSettings.provider}</div>
                )}
              </div>
              
              <div className="form-group">
                <label>CDN Status</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="cdn-enabled" 
                      checked={editedSettings.enabled || false} 
                      onChange={(e) => handleSettingChange('enabled', e.target.checked)}
                    />
                    <label htmlFor="cdn-enabled"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {cdnSettings.enabled ? (
                      <span className="status-enabled"><FaCheck /> Enabled</span>
                    ) : (
                      <span className="status-disabled"><FaTimes /> Disabled</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Default TTL</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.defaultTTL || 0} 
                    onChange={(e) => handleSettingChange('defaultTTL', parseInt(e.target.value))}
                  >
                    <option value="0">No caching (0 seconds)</option>
                    <option value="60">1 minute</option>
                    <option value="300">5 minutes</option>
                    <option value="3600">1 hour</option>
                    <option value="86400">1 day</option>
                    <option value="604800">1 week</option>
                    <option value="2592000">1 month</option>
                  </select>
                ) : (
                  <div className="setting-value">{formatTTL(cdnSettings.defaultTTL)}</div>
                )}
              </div>
              
              <div className="form-group">
                <label>Maximum TTL</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.maxTTL || 0} 
                    onChange={(e) => handleSettingChange('maxTTL', parseInt(e.target.value))}
                  >
                    <option value="86400">1 day</option>
                    <option value="604800">1 week</option>
                    <option value="2592000">1 month</option>
                    <option value="31536000">1 year</option>
                  </select>
                ) : (
                  <div className="setting-value">{formatTTL(cdnSettings.maxTTL)}</div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>HTTP Version</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.httpVersion || 'http1.1'} 
                    onChange={(e) => handleSettingChange('httpVersion', e.target.value)}
                  >
                    <option value="http1.1">HTTP 1.1</option>
                    <option value="http2">HTTP 2</option>
                    <option value="http3">HTTP 3</option>
                  </select>
                ) : (
                  <div className="setting-value">{cdnSettings.httpVersion}</div>
                )}
              </div>
              
              <div className="form-group">
                <label>Compression</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="compression-enabled" 
                      checked={editedSettings.compressionEnabled || false} 
                      onChange={(e) => handleSettingChange('compressionEnabled', e.target.checked)}
                    />
                    <label htmlFor="compression-enabled"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {cdnSettings.compressionEnabled ? (
                      <span className="status-enabled"><FaCheck /> Enabled</span>
                    ) : (
                      <span className="status-disabled"><FaTimes /> Disabled</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Origin Shield</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="origin-shield" 
                      checked={editedSettings.originShieldEnabled || false} 
                      onChange={(e) => handleSettingChange('originShieldEnabled', e.target.checked)}
                    />
                    <label htmlFor="origin-shield"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {cdnSettings.originShieldEnabled ? (
                      <span className="status-enabled"><FaCheck /> Enabled</span>
                    ) : (
                      <span className="status-disabled"><FaTimes /> Disabled</span>
                    )}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Geo Restrictions</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="geo-restrictions" 
                      checked={editedSettings.geoRestrictions?.enabled || false} 
                      onChange={(e) => handleSettingChange('geoRestrictions.enabled', e.target.checked)}
                    />
                    <label htmlFor="geo-restrictions"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {cdnSettings.geoRestrictions?.enabled ? (
                      <span className="status-enabled"><FaCheck /> Enabled</span>
                    ) : (
                      <span className="status-disabled"><FaTimes /> Disabled</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4>Cache Behavior</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Query String Forwarding</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="query-forwarding" 
                        checked={editedSettings.cacheSettings?.queryStringForwarding || false} 
                        onChange={(e) => handleSettingChange('cacheSettings.queryStringForwarding', e.target.checked)}
                      />
                      <label htmlFor="query-forwarding"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.cacheSettings?.queryStringForwarding ? (
                        <span className="status-enabled"><FaCheck /> Enabled</span>
                      ) : (
                        <span className="status-disabled"><FaTimes /> Disabled</span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Cookie Forwarding</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="cookie-forwarding" 
                        checked={editedSettings.cacheSettings?.cookieForwarding || false} 
                        onChange={(e) => handleSettingChange('cacheSettings.cookieForwarding', e.target.checked)}
                      />
                      <label htmlFor="cookie-forwarding"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.cacheSettings?.cookieForwarding ? (
                        <span className="status-enabled"><FaCheck /> Enabled</span>
                      ) : (
                        <span className="status-disabled"><FaTimes /> Disabled</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="cdn-metrics-panel">
          <div className="panel-header">
            <h3>Performance Metrics</h3>
            <div className="time-range">
              <select defaultValue="7days">
                <option value="24hours">Last 24 Hours</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
              </select>
            </div>
          </div>
          
          <div className="metrics-summary">
            <div className="metric-card">
              <div className="metric-icon">
                <FaChartLine />
              </div>
              <div className="metric-value">{performanceMetrics.globalCacheHitRate}%</div>
              <div className="metric-label">Cache Hit Rate</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <FaClock />
              </div>
              <div className="metric-value">{performanceMetrics.averageLatency} ms</div>
              <div className="metric-label">Avg. Latency</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <FaServer />
              </div>
              <div className="metric-value">{performanceMetrics.bandwidthSavings}%</div>
              <div className="metric-label">Bandwidth Savings</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <FaGlobe />
              </div>
              <div className="metric-value">{performanceMetrics.totalBandwidth} TB</div>
              <div className="metric-label">Total Bandwidth</div>
            </div>
          </div>
          
          <div className="metrics-chart">
            <h4>CDN Performance Over Time</h4>
            <div className="chart-container">
              {/* In a real app, this would be a chart component */}
              <div className="placeholder-chart">
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-color requests"></span>
                    <span className="legend-label">Requests</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color bandwidth"></span>
                    <span className="legend-label">Bandwidth</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color cache-hit"></span>
                    <span className="legend-label">Cache Hit Rate</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="edge-locations-panel">
          <div className="panel-header">
            <h3>Edge Locations</h3>
            <button className="refresh-button">
              Refresh Data
            </button>
          </div>
          
          <div className="edge-locations-map">
            {/* In a real app, this would be a world map with edge locations */}
            <div className="placeholder-map">
              <div className="map-overlay">World Map with Edge Locations</div>
            </div>
          </div>
          
          <div className="edge-locations-table">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Latency</th>
                  <th>Request Volume</th>
                  <th>Cache Hit Rate</th>
                </tr>
              </thead>
              <tbody>
                {edgeLocations.map(location => (
                  <tr key={location.id}>
                    <td>{location.name}</td>
                    <td>
                      <span className={`status-badge ${location.status}`}>
                        {location.status}
                      </span>
                    </td>
                    <td>{location.latency} ms</td>
                    <td>{location.requestVolume}%</td>
                    <td>
                      <div className="hit-rate-bar">
                        <div 
                          className="hit-rate-fill" 
                          style={{ width: `${location.cacheHitRate}%` }}
                        >
                          {location.cacheHitRate}%
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CDNConfiguration;
