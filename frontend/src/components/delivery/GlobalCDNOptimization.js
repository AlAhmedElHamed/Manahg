import React, {useState, useEffect, useCallback} from 'react';
import { FaGlobe, FaNetworkWired, FaServer, FaClock, FaChartLine, FaEdit, FaSave, FaUndo, FaSync } from 'react-icons/fa';
import './GlobalCDNOptimization.css';
 


const GlobalCDNOptimization = () => {
  const [cdnSettings, setCdnSettings] = useState({});
  const [edgeLocations, setEdgeLocations] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editedSettings, setEditedSettings] = useState({});
  const [selectedRegion, setSelectedRegion] = useState('global');
  
  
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
        }, []);// Fetch CDN settings, edge locations, and performance metrics
  useEffect(() => {
    // Mocconst mockCdnSettings = mockData.GlobalCDNOptimization_mockCdnSettings;zation: trueconst mockEdgeLocations = mockData.GlobalCDNOptimization_mockEdgeLocations;ve', latencyconst mockPerformanceMetrics = mockData.GlobalCDNOptimization_mockPerformanceMetrics;18, 35, 32, 28, 22]
        }
      }
    };
    
    setCdnSettings(mockCdnSettings);
    setEdgeLocations(mockEdgeLocations);
    setPerformanceMetrics(mockPerformanceMetrics);
    setEditedSettings(mockCdnSettings);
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
    setCdnSettings(editedSettings);
    setIsEditing(false);
    // In a real app, this would make an API call to save the settings
  };
  
  // Cancel editing
  const cancelEditing = () => {
    setEditedSettings(cdnSettings);
    setIsEditing(false);
  };
  
  // Format time
  const formatTime = (seconds) => {
    if (seconds < 60) {
      return `${seconds} seconds`;
    }
    if (seconds < 3600) {
      return `${Math.floor(seconds / 60)} minutes`;
    }
    if (seconds < 86400) {
      return `${Math.floor(seconds / 3600)} hours`;
    }
    return `${Math.floor(seconds / 86400)} days`;
  };
  
  // Get current region metrics
  const getCurrentRegionMetrics = () => {
    return performanceMetrics[selectedRegion] || performanceMetrics.global;
  };
  
  return (
    <div className="global-cdn-optimization">
      <div className="cdn-header">
        <h2>Global CDN Optimization</h2>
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
            <h3>CDN Configuration</h3>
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
                <label>CDN Status</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="cdn-status" 
                      checked={editedSettings.enabled || false} 
                      onChange={(e) => handleSettingChange('enabled', e.target.checked)}
                    />
                    <label htmlFor="cdn-status"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {cdnSettings.enabled ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>CDN Provider</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.provider || 'CloudFront'} 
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
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Default TTL</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.defaultTTL || 86400} 
                    onChange={(e) => handleSettingChange('defaultTTL', parseInt(e.target.value))}
                  >
                    <option value="300">5 minutes</option>
                    <option value="3600">1 hour</option>
                    <option value="86400">1 day</option>
                    <option value="604800">1 week</option>
                    <option value="2592000">30 days</option>
                  </select>
                ) : (
                  <div className="setting-value">{formatTime(cdnSettings.defaultTTL)}</div>
                )}
              </div>
              
              <div className="form-group">
                <label>Price Class</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.priceClass || 'standard'} 
                    onChange={(e) => handleSettingChange('priceClass', e.target.value)}
                  >
                    <option value="economy">Economy (North America and Europe only)</option>
                    <option value="standard">Standard (North America, Europe, Asia, Middle East)</option>
                    <option value="premium">Premium (All Edge Locations)</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {cdnSettings.priceClass === 'economy' && 'Economy (North America and Europe only)'}
                    {cdnSettings.priceClass === 'standard' && 'Standard (North America, Europe, Asia, Middle East)'}
                    {cdnSettings.priceClass === 'premium' && 'Premium (All Edge Locations)'}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4>Security Settings</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>HTTPS Only</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="https-only" 
                        checked={editedSettings.securitySettings?.httpsOnly || false} 
                        onChange={(e) => handleSettingChange('securitySettings.httpsOnly', e.target.checked)}
                      />
                      <label htmlFor="https-only"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.securitySettings?.httpsOnly ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Modern TLS Only</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="modern-tls" 
                        checked={editedSettings.securitySettings?.modernTlsOnly || false} 
                        onChange={(e) => handleSettingChange('securitySettings.modernTlsOnly', e.target.checked)}
                      />
                      <label htmlFor="modern-tls"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.securitySettings?.modernTlsOnly ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Web Application Firewall</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="waf-enabled" 
                        checked={editedSettings.securitySettings?.wafEnabled || false} 
                        onChange={(e) => handleSettingChange('securitySettings.wafEnabled', e.target.checked)}
                      />
                      <label htmlFor="waf-enabled"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.securitySettings?.wafEnabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>Optimization Settings</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>HTTP Version</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.httpVersion || 'http2'} 
                      onChange={(e) => handleSettingChange('httpVersion', e.target.value)}
                    >
                      <option value="http1.1">HTTP/1.1</option>
                      <option value="http2">HTTP/2</option>
                      <option value="http3">HTTP/3 (QUIC)</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.httpVersion === 'http1.1' && 'HTTP/1.1'}
                      {cdnSettings.httpVersion === 'http2' && 'HTTP/2'}
                      {cdnSettings.httpVersion === 'http3' && 'HTTP/3 (QUIC)'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Compression</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="compression" 
                        checked={editedSettings.compressionEnabled || false} 
                        onChange={(e) => handleSettingChange('compressionEnabled', e.target.checked)}
                      />
                      <label htmlFor="compression"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.compressionEnabled ? 'Enabled' : 'Disabled'}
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
                      {cdnSettings.originShieldEnabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Smart Routing</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="smart-routing" 
                        checked={editedSettings.smartRouting || false} 
                        onChange={(e) => handleSettingChange('smartRouting', e.target.checked)}
                      />
                      <label htmlFor="smart-routing"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.smartRouting ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>Geoblocking</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Geoblocking Status</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="geoblocking" 
                        checked={editedSettings.geoblocking?.enabled || false} 
                        onChange={(e) => handleSettingChange('geoblocking.enabled', e.target.checked)}
                      />
                      <label htmlFor="geoblocking"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {cdnSettings.geoblocking?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
              
              {(isEditing && editedSettings.geoblocking?.enabled) || (!isEditing && cdnSettings.geoblocking?.enabled) ? (
                <div className="blocked-countries">
                  {isEditing ? (
                    <div className="countries-edit">
                      <select 
                        multiple
                        value={editedSettings.geoblocking?.blockedCountries || []}
                        onChange={(e) => {
                          const selected = Array.from(e.target.selectedOptions, option => option.value);
                          handleSettingChange('geoblocking.blockedCountries', selected);
                        }}
                      >
                        <option value="AF">Afghanistan</option>
                        <option value="AL">Albania</option>
                        <option value="DZ">Algeria</option>
                        {/* More countries would be listed here */}
                      </select>
                      <div className="help-text">Hold Ctrl/Cmd to select multiple countries</div>
                    </div>
                  ) : (
                    <div className="countries-list">
                      {cdnSettings.geoblocking?.blockedCountries?.length > 0 ? (
                        cdnSettings.geoblocking.blockedCountries.map((country, index) => (
                          <div key={index} className="country-item">{country}</div>
                        ))
                      ) : (
                        <div className="empty-message">No countries blocked</div>
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        
        <div className="edge-locations-panel">
          <div className="panel-header">
            <h3>Edge Locations</h3>
            <div className="region-filter">
              <select 
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
              >
                <option value="global">Global (All Regions)</option>
                {edgeLocations.map(region => (
                  <option key={region.region} value={region.region}>{region.region}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="world-map">
            <div className="map-placeholder">
              <div className="map-message">Interactive world map with edge locations would be displayed here</div>
            </div>
          </div>
          
          <div className="edge-locations-list">
            {selectedRegion === 'global' ? (
              edgeLocations.map(region => (
                <div key={region.region} className="region-group">
                  <h4>{region.region}</h4>
                  <table className="locations-table">
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Latency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {region.locations.map(location => (
                        <tr key={location.id}>
                          <td>{location.name}</td>
                          <td>
                            <span className={`status-badge ${location.status}`}>
                              {location.status === 'active' ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>{location.latency ? `${location.latency} ms` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            ) : (
              <div className="region-group">
                <h4>{selectedRegion}</h4>
                <table className="locations-table">
                  <thead>
                    <tr>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Latency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {edgeLocations.find(r => r.region === selectedRegion)?.locations.map(location => (
                      <tr key={location.id}>
                        <td>{location.name}</td>
                        <td>
                          <span className={`status-badge ${location.status}`}>
                            {location.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>{location.latency ? `${location.latency} ms` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        
        <div className="performance-metrics-panel">
          <div className="panel-header">
            <h3>Performance Metrics</h3>
            <div className="metrics-actions">
              <button className="sync-button">
                <FaSync /> Refresh Metrics
              </button>
            </div>
          </div>
          
          <div className="metrics-summary">
            <div className="metrics-cards">
              <div className="metric-card">
                <div className="metric-icon">
                  <FaClock />
                </div>
                <div className="metric-value">{getCurrentRegionMetrics().averageLatency} ms</div>
                <div className="metric-label">Avg. Latency</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaServer />
                </div>
                <div className="metric-value">{getCurrentRegionMetrics().cacheHitRate}%</div>
                <div className="metric-label">Cache Hit Rate</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaNetworkWired />
                </div>
                <div className="metric-value">{getCurrentRegionMetrics().bandwidthUsage} TB</div>
                <div className="metric-label">Bandwidth Usage</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaGlobe />
                </div>
                <div className="metric-value">{getCurrentRegionMetrics().requestsPerSecond}</div>
                <div className="metric-label">Requests/Second</div>
              </div>
            </div>
            
            <div className="charts-container">
              <div className="chart-card">
                <h4>Latency Over Time</h4>
                <div className="chart-placeholder">
                  <div className="chart-message">Line chart showing latency over time would be displayed here</div>
                </div>
              </div>
              
              <div className="chart-card">
                <h4>Requests Over Time</h4>
                <div className="chart-placeholder">
                  <div className="chart-message">Line chart showing requests over time would be displayed here</div>
                </div>
              </div>
            </div>
            
            {selectedRegion === 'global' && (
              <div className="traffic-distribution">
                <h4>Traffic Distribution by Region</h4>
                <div className="distribution-chart">
                  {getCurrentRegionMetrics().trafficDistribution?.map((item, index) => (
                    <div key={index} className="distribution-item">
                      <div className="distribution-label">{item.region}</div>
                      <div className="distribution-bar-container">
                        <div 
                          className="distribution-bar" 
                          style={{ width: `${item.percentage}%` }}
                        >
                          {item.percentage}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalCDNOptimization;
