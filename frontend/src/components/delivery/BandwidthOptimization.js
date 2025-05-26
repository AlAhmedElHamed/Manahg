import React, {useState, useEffect, useCallback} from 'react';
import { FaNetworkWired, FaCompress, FaImage, FaVideo, FaEdit, FaSave, FaUndo, FaChartLine, FaClock } from 'react-icons/fa';
import './BandwidthOptimization.css';

const BandwidthOptimization = () => {
  const [optimizationSettings, setOptimizationSettings] = useState({});
  const [bandwidthMetrics, setBandwidthMetrics] = useState({});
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
        }, []);// Fetch optimization settings and bandwidth metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockOptimizationSettings = {
      enabled: true,
      imageOptimization: {
        enabled: true,
        quality: 85,
        format: 'auto', // original, webp, avif, auto
        resizeOnDemand: true,
        lazyLoading: true,
        stripMetadata: true
      },
      videoOptimization: {
        enabled: true,
        quality: 'adaptive', // low, medium, high, adaptive
        format: 'auto', // original, mp4, webm, auto
        bitrate: 'auto', // specific value or auto
        frameRate: 'auto', // specific value or auto
        keyframeInterval: 'auto' // specific value or auto
      },
      textCompression: {
        enabled: true,
        method: 'gzip', // gzip, brotli, deflate
        level: 6, // 1-9
        minSizeToCompress: 1024 // bytes
      },
      preloading: {
        enabled: true,
        strategy: 'intelligent', // none, all, intelligent
        prefetchLinks: true,
        preconnect: true
      },
      bandwidthDetection: {
        enabled: true,
        adaptContent: true,
        lowBandwidthThreshold: 1000, // kbps
        highBandwidthThreshold: 5000 // kbps
      }
    };
    
    const mockBandwidthMetrics = {
      totalBandwidthSaved: 4.72, // TB
      averageBandwidthReduction: 64, // percentage
      totalRequests: 8742563,
      optimizedRequests: 7845209,
      bandwidthByContentType: [
        { type: 'Images', original: 2.8, optimized: 0.9, savings: 67.9 }, // TB
        { type: 'Videos', original: 12.4, optimized: 4.5, savings: 63.7 }, // TB
        { type: 'Text/HTML', original: 0.6, optimized: 0.2, savings: 66.7 }, // TB
        { type: 'JavaScript', original: 0.4, optimized: 0.15, savings: 62.5 }, // TB
        { type: 'CSS', original: 0.2, optimized: 0.07, savings: 65.0 }, // TB
        { type: 'Fonts', original: 0.1, optimized: 0.06, savings: 40.0 } // TB
      ],
      savingsOverTime: [
        { date: '2025-04-23', original: 0.52, optimized: 0.19 }, // TB
        { date: '2025-04-30', original: 0.58, optimized: 0.21 }, // TB
        { date: '2025-05-07', original: 0.63, optimized: 0.23 }, // TB
        { date: '2025-05-14', original: 0.72, optimized: 0.26 }, // TB
        { date: '2025-05-21', original: 0.68, optimized: 0.24 } // TB
      ],
      userExperienceImpact: {
        pageLoadTime: {
          before: 4.2, // seconds
          after: 1.8 // seconds
        },
        timeToInteractive: {
          before: 3.5, // seconds
          after: 1.5 // seconds
        },
        firstContentfulPaint: {
          before: 1.8, // seconds
          after: 0.9 // seconds
        }
      }
    };
    
    setOptimizationSettings(mockOptimizationSettings);
    setBandwidthMetrics(mockBandwidthMetrics);
    setEditedSettings(mockOptimizationSettings);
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
    setOptimizationSettings(editedSettings);
    setIsEditing(false);
    // In a real app, this would make an API call to save the settings
  };
  
  // Cancel editing
  const cancelEditing = () => {
    setEditedSettings(optimizationSettings);
    setIsEditing(false);
  };
  
  // Format file size
  const formatFileSize = (sizeInTB) => {
    if (sizeInTB < 0.001) {
      return `${(sizeInTB * 1024 * 1024).toFixed(0)} MB`;
    }
    if (sizeInTB < 0.1) {
      return `${(sizeInTB * 1024).toFixed(1)} GB`;
    }
    return `${sizeInTB.toFixed(2)} TB`;
  };
  
  return (
    <div className="bandwidth-optimization">
      <div className="bandwidth-header">
        <h2>Bandwidth Optimization</h2>
        <div className="bandwidth-status">
          <span className={`status-indicator ${optimizationSettings.enabled ? 'active' : 'inactive'}`}></span>
          <span className="status-text">
            {optimizationSettings.enabled ? 'Optimization Active' : 'Optimization Inactive'}
          </span>
        </div>
      </div>
      
      <div className="bandwidth-content">
        <div className="optimization-settings-panel">
          <div className="panel-header">
            <h3>Optimization Settings</h3>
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
                <label>Optimization Status</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="optimization-status" 
                      checked={editedSettings.enabled || false} 
                      onChange={(e) => handleSettingChange('enabled', e.target.checked)}
                    />
                    <label htmlFor="optimization-status"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {optimizationSettings.enabled ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4><FaImage /> Image Optimization</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="image-optimization" 
                        checked={editedSettings.imageOptimization?.enabled || false} 
                        onChange={(e) => handleSettingChange('imageOptimization.enabled', e.target.checked)}
                      />
                      <label htmlFor="image-optimization"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.imageOptimization?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Quality</label>
                  {isEditing ? (
                    <input 
                      type="range" 
                      min="50" 
                      max="100" 
                      value={editedSettings.imageOptimization?.quality || 85} 
                      onChange={(e) => handleSettingChange('imageOptimization.quality', parseInt(e.target.value))}
                    />
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.imageOptimization?.quality}%
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Format</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.imageOptimization?.format || 'auto'} 
                      onChange={(e) => handleSettingChange('imageOptimization.format', e.target.value)}
                    >
                      <option value="original">Original Format</option>
                      <option value="webp">WebP</option>
                      <option value="avif">AVIF</option>
                      <option value="auto">Auto (Best Format)</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.imageOptimization?.format === 'original' && 'Original Format'}
                      {optimizationSettings.imageOptimization?.format === 'webp' && 'WebP'}
                      {optimizationSettings.imageOptimization?.format === 'avif' && 'AVIF'}
                      {optimizationSettings.imageOptimization?.format === 'auto' && 'Auto (Best Format)'}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Resize on Demand</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="resize-on-demand" 
                        checked={editedSettings.imageOptimization?.resizeOnDemand || false} 
                        onChange={(e) => handleSettingChange('imageOptimization.resizeOnDemand', e.target.checked)}
                      />
                      <label htmlFor="resize-on-demand"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.imageOptimization?.resizeOnDemand ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Lazy Loading</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="lazy-loading" 
                        checked={editedSettings.imageOptimization?.lazyLoading || false} 
                        onChange={(e) => handleSettingChange('imageOptimization.lazyLoading', e.target.checked)}
                      />
                      <label htmlFor="lazy-loading"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.imageOptimization?.lazyLoading ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Strip Metadata</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="strip-metadata" 
                        checked={editedSettings.imageOptimization?.stripMetadata || false} 
                        onChange={(e) => handleSettingChange('imageOptimization.stripMetadata', e.target.checked)}
                      />
                      <label htmlFor="strip-metadata"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.imageOptimization?.stripMetadata ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4><FaVideo /> Video Optimization</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="video-optimization" 
                        checked={editedSettings.videoOptimization?.enabled || false} 
                        onChange={(e) => handleSettingChange('videoOptimization.enabled', e.target.checked)}
                      />
                      <label htmlFor="video-optimization"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.videoOptimization?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Quality</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.videoOptimization?.quality || 'adaptive'} 
                      onChange={(e) => handleSettingChange('videoOptimization.quality', e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="adaptive">Adaptive</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.videoOptimization?.quality === 'low' && 'Low'}
                      {optimizationSettings.videoOptimization?.quality === 'medium' && 'Medium'}
                      {optimizationSettings.videoOptimization?.quality === 'high' && 'High'}
                      {optimizationSettings.videoOptimization?.quality === 'adaptive' && 'Adaptive'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Format</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.videoOptimization?.format || 'auto'} 
                      onChange={(e) => handleSettingChange('videoOptimization.format', e.target.value)}
                    >
                      <option value="original">Original Format</option>
                      <option value="mp4">MP4</option>
                      <option value="webm">WebM</option>
                      <option value="auto">Auto (Best Format)</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.videoOptimization?.format === 'original' && 'Original Format'}
                      {optimizationSettings.videoOptimization?.format === 'mp4' && 'MP4'}
                      {optimizationSettings.videoOptimization?.format === 'webm' && 'WebM'}
                      {optimizationSettings.videoOptimization?.format === 'auto' && 'Auto (Best Format)'}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Bitrate</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.videoOptimization?.bitrate || 'auto'} 
                      onChange={(e) => handleSettingChange('videoOptimization.bitrate', e.target.value)}
                    >
                      <option value="1000">1 Mbps</option>
                      <option value="2500">2.5 Mbps</option>
                      <option value="5000">5 Mbps</option>
                      <option value="auto">Auto (Based on Content)</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.videoOptimization?.bitrate === 'auto' ? 'Auto (Based on Content)' : `${parseInt(optimizationSettings.videoOptimization?.bitrate) / 1000} Mbps`}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Frame Rate</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.videoOptimization?.frameRate || 'auto'} 
                      onChange={(e) => handleSettingChange('videoOptimization.frameRate', e.target.value)}
                    >
                      <option value="24">24 fps</option>
                      <option value="30">30 fps</option>
                      <option value="60">60 fps</option>
                      <option value="auto">Auto (Original)</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.videoOptimization?.frameRate === 'auto' ? 'Auto (Original)' : `${optimizationSettings.videoOptimization?.frameRate} fps`}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4><FaCompress /> Text Compression</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="text-compression" 
                        checked={editedSettings.textCompression?.enabled || false} 
                        onChange={(e) => handleSettingChange('textCompression.enabled', e.target.checked)}
                      />
                      <label htmlFor="text-compression"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.textCompression?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Method</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.textCompression?.method || 'gzip'} 
                      onChange={(e) => handleSettingChange('textCompression.method', e.target.value)}
                    >
                      <option value="gzip">Gzip</option>
                      <option value="brotli">Brotli</option>
                      <option value="deflate">Deflate</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.textCompression?.method}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Compression Level (1-9)</label>
                  {isEditing ? (
                    <input 
                      type="range" 
                      min="1" 
                      max="9" 
                      value={editedSettings.textCompression?.level || 6} 
                      onChange={(e) => handleSettingChange('textCompression.level', parseInt(e.target.value))}
                    />
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.textCompression?.level}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4><FaNetworkWired /> Preloading & Bandwidth Detection</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Preloading</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="preloading" 
                        checked={editedSettings.preloading?.enabled || false} 
                        onChange={(e) => handleSettingChange('preloading.enabled', e.target.checked)}
                      />
                      <label htmlFor="preloading"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.preloading?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Preloading Strategy</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.preloading?.strategy || 'intelligent'} 
                      onChange={(e) => handleSettingChange('preloading.strategy', e.target.value)}
                      disabled={!editedSettings.preloading?.enabled}
                    >
                      <option value="none">None</option>
                      <option value="all">All Resources</option>
                      <option value="intelligent">Intelligent (Based on User Behavior)</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.preloading?.strategy === 'none' && 'None'}
                      {optimizationSettings.preloading?.strategy === 'all' && 'All Resources'}
                      {optimizationSettings.preloading?.strategy === 'intelligent' && 'Intelligent (Based on User Behavior)'}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Bandwidth Detection</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="bandwidth-detection" 
                        checked={editedSettings.bandwidthDetection?.enabled || false} 
                        onChange={(e) => handleSettingChange('bandwidthDetection.enabled', e.target.checked)}
                      />
                      <label htmlFor="bandwidth-detection"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.bandwidthDetection?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Adapt Content Based on Bandwidth</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="adapt-content" 
                        checked={editedSettings.bandwidthDetection?.adaptContent || false} 
                        onChange={(e) => handleSettingChange('bandwidthDetection.adaptContent', e.target.checked)}
                        disabled={!editedSettings.bandwidthDetection?.enabled}
                      />
                      <label htmlFor="adapt-content"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {optimizationSettings.bandwidthDetection?.adaptContent ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bandwidth-metrics-panel">
          <div className="panel-header">
            <h3>Bandwidth Savings</h3>
            <div className="time-range">
              <select defaultValue="30days">
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
              </select>
            </div>
          </div>
          
          <div className="metrics-summary">
            <div className="metrics-cards">
              <div className="metric-card">
                <div className="metric-icon">
                  <FaNetworkWired />
                </div>
                <div className="metric-value">{formatFileSize(bandwidthMetrics.totalBandwidthSaved)}</div>
                <div className="metric-label">Total Bandwidth Saved</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaCompress />
                </div>
                <div className="metric-value">{bandwidthMetrics.averageBandwidthReduction}%</div>
                <div className="metric-label">Avg. Reduction</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaChartLine />
                </div>
                <div className="metric-value">{bandwidthMetrics.optimizedRequests?.toLocaleString()}</div>
                <div className="metric-label">Optimized Requests</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaClock />
                </div>
                <div className="metric-value">{bandwidthMetrics.userExperienceImpact?.pageLoadTime.before - bandwidthMetrics.userExperienceImpact?.pageLoadTime.after}s</div>
                <div className="metric-label">Load Time Improvement</div>
              </div>
            </div>
            
            <div className="bandwidth-charts">
              <div className="chart-card">
                <h4>Bandwidth Savings by Content Type</h4>
                <div className="content-type-savings">
                  {bandwidthMetrics.bandwidthByContentType?.map((item, index) => (
                    <div key={index} className="content-type-item">
                      <div className="content-type-header">
                        <span className="content-type-name">{item.type}</span>
                        <span className="content-type-savings">{item.savings}% Saved</span>
                      </div>
                      <div className="savings-bar-container">
                        <div className="savings-bar-original"></div>
                        <div 
                          className="savings-bar-optimized"
                          style={{ width: `${(item.optimized / item.original) * 100}%` }}
                        ></div>
                      </div>
                      <div className="savings-details">
                        <span>Original: {formatFileSize(item.original)}</span>
                        <span>Optimized: {formatFileSize(item.optimized)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="chart-card">
                <h4>Savings Over Time</h4>
                <div className="chart-placeholder">
                  <div className="chart-message">Line chart showing bandwidth savings over time would be displayed here</div>
                </div>
              </div>
            </div>
            
            <div className="user-experience-impact">
              <h4>User Experience Impact</h4>
              <div className="impact-metrics">
                <div className="impact-item">
                  <div className="impact-label">Page Load Time</div>
                  <div className="impact-bar-container">
                    <div className="impact-bar-before" style={{ width: '100%' }}>
                      {bandwidthMetrics.userExperienceImpact?.pageLoadTime.before}s
                    </div>
                    <div 
                      className="impact-bar-after"
                      style={{ 
                        width: `${(bandwidthMetrics.userExperienceImpact?.pageLoadTime.after / bandwidthMetrics.userExperienceImpact?.pageLoadTime.before) * 100}%` 
                      }}
                    >
                      {bandwidthMetrics.userExperienceImpact?.pageLoadTime.after}s
                    </div>
                  </div>
                </div>
                
                <div className="impact-item">
                  <div className="impact-label">Time to Interactive</div>
                  <div className="impact-bar-container">
                    <div className="impact-bar-before" style={{ width: '100%' }}>
                      {bandwidthMetrics.userExperienceImpact?.timeToInteractive.before}s
                    </div>
                    <div 
                      className="impact-bar-after"
                      style={{ 
                        width: `${(bandwidthMetrics.userExperienceImpact?.timeToInteractive.after / bandwidthMetrics.userExperienceImpact?.timeToInteractive.before) * 100}%` 
                      }}
                    >
                      {bandwidthMetrics.userExperienceImpact?.timeToInteractive.after}s
                    </div>
                  </div>
                </div>
                
                <div className="impact-item">
                  <div className="impact-label">First Contentful Paint</div>
                  <div className="impact-bar-container">
                    <div className="impact-bar-before" style={{ width: '100%' }}>
                      {bandwidthMetrics.userExperienceImpact?.firstContentfulPaint.before}s
                    </div>
                    <div 
                      className="impact-bar-after"
                      style={{ 
                        width: `${(bandwidthMetrics.userExperienceImpact?.firstContentfulPaint.after / bandwidthMetrics.userExperienceImpact?.firstContentfulPaint.before) * 100}%` 
                      }}
                    >
                      {bandwidthMetrics.userExperienceImpact?.firstContentfulPaint.after}s
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BandwidthOptimization;
