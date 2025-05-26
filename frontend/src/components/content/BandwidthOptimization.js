import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { 
  FaTachometerAlt, 
  FaSave, 
  FaCog, 
  FaChartLine, 
  FaNetworkWired,
  FaMobileAlt,
  FaDesktop,
  FaWifi
} from 'react-icons/fa';
import './BandwidthOptimization.css';

const BandwidthOptimization = ({ organizationId }) => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [bandwidthStats, setBandwidthStats] = useState(null);

  
const fetchConfig = useCallback(async () => { {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Mock data
        const mockConfig = {
          enabled: true,
          adaptiveBitrate: true,
          imageCompression: {
            enabled: true,
            quality: 80,
            format: 'webp',
            lazyLoading: true
          },
          videoOptimization: {
            enabled: true,
            preloadStrategy: 'metadata',
            bufferSize: 30,
            adaptiveQuality: true
          },
          caching: {
            enabled: true,
            ttl: 86400, // 24 hours
            prefetching: true
          },
          contentPrioritization: {
            enabled: true,
            criticalCss: true,
            asyncJsLoading: true,
            resourceHints: true
          },
          connectionOptimization: {
            detectSlowConnections: true,
            lowBandwidthThreshold: 1.5, // Mbps
            reducedDataMode: true
          },
          compressionSettings: {
            textCompression: true,
            brotliEnabled: true,
            gzipEnabled: true
          }
        }, []);// Fetch configuration
  useEffect(() => {
    let isMounted = true;
    
    
        
        const mockStats = {
          dataSaved: {
            total: 1250, // GB
            lastMonth: 125, // GB
            trend: '+12%'
          },
          averageLoadTime: {
            before: 3.2, // seconds
            after: 1.8, // seconds
            improvement: '44%'
          },
          bandwidthUsage: {
            monthly: [
              { month: 'Jan', withOptimization: 850, withoutOptimization: 1450 },
              { month: 'Feb', withOptimization: 920, withoutOptimization: 1580 },
              { month: 'Mar', withOptimization: 880, withoutOptimization: 1520 },
              { month: 'Apr', withOptimization: 950, withoutOptimization: 1620 },
              { month: 'May', withOptimization: 990, withoutOptimization: 1700 }
            ]
          },
          deviceBreakdown: {
            mobile: 62,
            desktop: 28,
            tablet: 10
          },
          connectionTypes: {
            '4g': 45,
            '3g': 25,
            'wifi': 28,
            'other': 2
          }
        };
        
        if (isMounted) {
          setConfig(mockConfig);
          setBandwidthStats(mockStats);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching bandwidth optimization configuration:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchConfig();
    
    return () => {
      isMounted = false;
    };
  }, [organizationId, fetchConfig]);

  // Save configuration
  const handleSaveConfig = async () => {
    setSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Success
      alert('Bandwidth optimization configuration saved successfully');
    } catch (error) {
      console.error('Error saving bandwidth optimization configuration:', error);
      alert('Error saving configuration');
    } finally {
      setSaving(false);
    }
  };

  // Handle input change
  const handleInputChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle nested input change
  const handleNestedInputChange = (parent, field, value) => {
    setConfig(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  if (loading) {
    return <div className="bandwidth-loading">Loading bandwidth optimization configuration...</div>;
  }

  // Render general settings tab
  const renderGeneralTab = () => (
    <div className="bandwidth-tab-content">
      <div className="settings-section">
        <h3>Basic Configuration</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="bandwidth-enabled"
            checked={config.enabled}
            onChange={(e) => handleInputChange('enabled', e.target.checked)}
          />
          <label htmlFor="bandwidth-enabled">Enable Bandwidth Optimization</label>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="adaptive-bitrate"
            checked={config.adaptiveBitrate}
            onChange={(e) => handleInputChange('adaptiveBitrate', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="adaptive-bitrate">Enable Adaptive Bitrate Streaming</label>
          <div className="field-hint">Automatically adjust quality based on user's connection</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Image Optimization</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="image-compression"
            checked={config.imageCompression.enabled}
            onChange={(e) => handleNestedInputChange('imageCompression', 'enabled', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="image-compression">Enable Image Compression</label>
        </div>
        
        <div className="form-group">
          <label>Image Quality (1-100)</label>
          <input 
            type="range"
            min="1"
            max="100"
            value={config.imageCompression.quality}
            onChange={(e) => handleNestedInputChange('imageCompression', 'quality', parseInt(e.target.value))}
            disabled={!config.enabled || !config.imageCompression.enabled}
          />
          <div className="range-value">{config.imageCompression.quality}%</div>
          <div className="field-hint">Lower values = smaller file size, but reduced quality</div>
        </div>
        
        <div className="form-group">
          <label>Preferred Format</label>
          <select 
            value={config.imageCompression.format}
            onChange={(e) => handleNestedInputChange('imageCompression', 'format', e.target.value)}
            disabled={!config.enabled || !config.imageCompression.enabled}
          >
            <option value="original">Original (No Conversion)</option>
            <option value="webp">WebP (Best Compression)</option>
            <option value="jpeg">JPEG (Wide Support)</option>
            <option value="avif">AVIF (Next-Gen Format)</option>
          </select>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="lazy-loading"
            checked={config.imageCompression.lazyLoading}
            onChange={(e) => handleNestedInputChange('imageCompression', 'lazyLoading', e.target.checked)}
            disabled={!config.enabled || !config.imageCompression.enabled}
          />
          <label htmlFor="lazy-loading">Enable Lazy Loading</label>
          <div className="field-hint">Only load images when they enter the viewport</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Video Optimization</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="video-optimization"
            checked={config.videoOptimization.enabled}
            onChange={(e) => handleNestedInputChange('videoOptimization', 'enabled', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="video-optimization">Enable Video Optimization</label>
        </div>
        
        <div className="form-group">
          <label>Preload Strategy</label>
          <select 
            value={config.videoOptimization.preloadStrategy}
            onChange={(e) => handleNestedInputChange('videoOptimization', 'preloadStrategy', e.target.value)}
            disabled={!config.enabled || !config.videoOptimization.enabled}
          >
            <option value="none">None (No Preloading)</option>
            <option value="metadata">Metadata Only</option>
            <option value="auto">Auto (Browser Default)</option>
          </select>
          <div className="field-hint">Controls how much of a video is preloaded</div>
        </div>
        
        <div className="form-group">
          <label>Buffer Size (seconds)</label>
          <input 
            type="number"
            value={config.videoOptimization.bufferSize}
            onChange={(e) => handleNestedInputChange('videoOptimization', 'bufferSize', parseInt(e.target.value))}
            min="5"
            max="120"
            disabled={!config.enabled || !config.videoOptimization.enabled}
          />
          <div className="field-hint">How much video to buffer ahead of playback position</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="adaptive-quality"
            checked={config.videoOptimization.adaptiveQuality}
            onChange={(e) => handleNestedInputChange('videoOptimization', 'adaptiveQuality', e.target.checked)}
            disabled={!config.enabled || !config.videoOptimization.enabled}
          />
          <label htmlFor="adaptive-quality">Enable Adaptive Quality</label>
          <div className="field-hint">Automatically adjust video quality based on connection speed</div>
        </div>
      </div>
    </div>
  );

  // Render advanced settings tab
  const renderAdvancedTab = () => (
    <div className="bandwidth-tab-content">
      <div className="settings-section">
        <h3>Caching Settings</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="caching-enabled"
            checked={config.caching.enabled}
            onChange={(e) => handleNestedInputChange('caching', 'enabled', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="caching-enabled">Enable Browser Caching</label>
        </div>
        
        <div className="form-group">
          <label>Cache TTL (seconds)</label>
          <input 
            type="number"
            value={config.caching.ttl}
            onChange={(e) => handleNestedInputChange('caching', 'ttl', parseInt(e.target.value))}
            min="300"
            max="2592000"
            disabled={!config.enabled || !config.caching.enabled}
          />
          <div className="field-hint">Time to live for cached resources</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="prefetching"
            checked={config.caching.prefetching}
            onChange={(e) => handleNestedInputChange('caching', 'prefetching', e.target.checked)}
            disabled={!config.enabled || !config.caching.enabled}
          />
          <label htmlFor="prefetching">Enable Resource Prefetching</label>
          <div className="field-hint">Preload resources that might be needed later</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Content Prioritization</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="content-prioritization"
            checked={config.contentPrioritization.enabled}
            onChange={(e) => handleNestedInputChange('contentPrioritization', 'enabled', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="content-prioritization">Enable Content Prioritization</label>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="critical-css"
            checked={config.contentPrioritization.criticalCss}
            onChange={(e) => handleNestedInputChange('contentPrioritization', 'criticalCss', e.target.checked)}
            disabled={!config.enabled || !config.contentPrioritization.enabled}
          />
          <label htmlFor="critical-css">Inline Critical CSS</label>
          <div className="field-hint">Include essential CSS directly in the HTML</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="async-js"
            checked={config.contentPrioritization.asyncJsLoading}
            onChange={(e) => handleNestedInputChange('contentPrioritization', 'asyncJsLoading', e.target.checked)}
            disabled={!config.enabled || !config.contentPrioritization.enabled}
          />
          <label htmlFor="async-js">Asynchronous JavaScript Loading</label>
          <div className="field-hint">Load JavaScript without blocking page rendering</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="resource-hints"
            checked={config.contentPrioritization.resourceHints}
            onChange={(e) => handleNestedInputChange('contentPrioritization', 'resourceHints', e.target.checked)}
            disabled={!config.enabled || !config.contentPrioritization.enabled}
          />
          <label htmlFor="resource-hints">Use Resource Hints</label>
          <div className="field-hint">Add preconnect, prefetch, and preload hints</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Connection Optimization</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="detect-slow"
            checked={config.connectionOptimization.detectSlowConnections}
            onChange={(e) => handleNestedInputChange('connectionOptimization', 'detectSlowConnections', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="detect-slow">Detect Slow Connections</label>
          <div className="field-hint">Automatically detect slow network connections</div>
        </div>
        
        <div className="form-group">
          <label>Low Bandwidth Threshold (Mbps)</label>
          <input 
            type="number"
            value={config.connectionOptimization.lowBandwidthThreshold}
            onChange={(e) => handleNestedInputChange('connectionOptimization', 'lowBandwidthThreshold', parseFloat(e.target.value))}
            min="0.1"
            max="10"
            step="0.1"
            disabled={!config.enabled || !config.connectionOptimization.detectSlowConnections}
          />
          <div className="field-hint">Connections below this threshold are considered slow</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="reduced-data"
            checked={config.connectionOptimization.reducedDataMode}
            onChange={(e) => handleNestedInputChange('connectionOptimization', 'reducedDataMode', e.target.checked)}
            disabled={!config.enabled || !config.connectionOptimization.detectSlowConnections}
          />
          <label htmlFor="reduced-data">Enable Reduced Data Mode</label>
          <div className="field-hint">Serve simplified content for slow connections</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Compression Settings</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="text-compression"
            checked={config.compressionSettings.textCompression}
            onChange={(e) => handleNestedInputChange('compressionSettings', 'textCompression', e.target.checked)}
            disabled={!config.enabled}
          />
          <label htmlFor="text-compression">Enable Text Compression</label>
          <div className="field-hint">Compress HTML, CSS, JavaScript, and other text-based resources</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="brotli-enabled"
            checked={config.compressionSettings.brotliEnabled}
            onChange={(e) => handleNestedInputChange('compressionSettings', 'brotliEnabled', e.target.checked)}
            disabled={!config.enabled || !config.compressionSettings.textCompression}
          />
          <label htmlFor="brotli-enabled">Enable Brotli Compression</label>
          <div className="field-hint">More efficient than gzip but less widely supported</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="gzip-enabled"
            checked={config.compressionSettings.gzipEnabled}
            onChange={(e) => handleNestedInputChange('compressionSettings', 'gzipEnabled', e.target.checked)}
            disabled={!config.enabled || !config.compressionSettings.textCompression}
          />
          <label htmlFor="gzip-enabled">Enable Gzip Compression</label>
          <div className="field-hint">Widely supported compression method</div>
        </div>
      </div>
    </div>
  );

  // Render analytics tab
  const renderAnalyticsTab = () => (
    <div className="bandwidth-tab-content">
      <div className="settings-section">
        <h3>Bandwidth Savings</h3>
        
        <div className="stats-card">
          <div className="stats-header">
            <h4>Total Data Saved</h4>
            <div className="trend positive">{bandwidthStats.dataSaved.trend}</div>
          </div>
          <div className="stats-value">{bandwidthStats.dataSaved.total.toLocaleString()} GB</div>
          <div className="stats-subtext">Last Month: {bandwidthStats.dataSaved.lastMonth.toLocaleString()} GB</div>
        </div>
        
        <div className="stats-card">
          <div className="stats-header">
            <h4>Average Load Time Improvement</h4>
          </div>
          <div className="stats-comparison">
            <div className="comparison-item">
              <div className="comparison-label">Before</div>
              <div className="comparison-value">{bandwidthStats.averageLoadTime.before}s</div>
            </div>
            <div className="comparison-arrow">→</div>
            <div className="comparison-item">
              <div className="comparison-label">After</div>
              <div className="comparison-value">{bandwidthStats.averageLoadTime.after}s</div>
            </div>
            <div className="comparison-improvement">
              {bandwidthStats.averageLoadTime.improvement} faster
            </div>
          </div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Usage Breakdown</h3>
        
        <div className="chart-container">
          <h4>Monthly Bandwidth Usage (GB)</h4>
          <div className="chart-placeholder">
            {/* Chart would be rendered here with a charting library */}
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color optimized"></div>
                <div>With Optimization</div>
              </div>
              <div className="legend-item">
                <div className="legend-color unoptimized"></div>
                <div>Without Optimization</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="stats-row">
          <div className="stats-column">
            <h4>Device Breakdown</h4>
            <div className="pie-chart-placeholder">
              {/* Pie chart would be rendered here */}
              <div className="pie-chart-legend">
                <div className="legend-item">
                  <div className="legend-color mobile"></div>
                  <div>Mobile: {bandwidthStats.deviceBreakdown.mobile}%</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color desktop"></div>
                  <div>Desktop: {bandwidthStats.deviceBreakdown.desktop}%</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color tablet"></div>
                  <div>Tablet: {bandwidthStats.deviceBreakdown.tablet}%</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="stats-column">
            <h4>Connection Types</h4>
            <div className="pie-chart-placeholder">
              {/* Pie chart would be rendered here */}
              <div className="pie-chart-legend">
                <div className="legend-item">
                  <div className="legend-color wifi"></div>
                  <div>WiFi: {bandwidthStats.connectionTypes.wifi}%</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color fourG"></div>
                  <div>4G: {bandwidthStats.connectionTypes['4g']}%</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color threeG"></div>
                  <div>3G: {bandwidthStats.connectionTypes['3g']}%</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color other"></div>
                  <div>Other: {bandwidthStats.connectionTypes.other}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Optimization Recommendations</h3>
        
        <div className="recommendations-list">
          <div className="recommendation-item">
            <div className="recommendation-icon">
              <FaWifi />
            </div>
            <div className="recommendation-content">
              <h4>Enable WebP Images</h4>
              <p>Using WebP format could reduce image size by up to 30% compared to JPEG.</p>
            </div>
          </div>
          
          <div className="recommendation-item">
            <div className="recommendation-icon">
              <FaDesktop />
            </div>
            <div className="recommendation-content">
              <h4>Implement HTTP/2</h4>
              <p>Switching to HTTP/2 could improve loading performance by enabling multiplexing.</p>
            </div>
          </div>
          
          <div className="recommendation-item">
            <div className="recommendation-icon">
              <FaMobileAlt />
            </div>
            <div className="recommendation-content">
              <h4>Optimize for Mobile</h4>
              <p>62% of your users are on mobile devices. Consider further mobile optimizations.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bandwidth-optimization">
      <div className="bandwidth-header">
        <h2><FaTachometerAlt /> Bandwidth Optimization</h2>
        <button 
          className="save-button"
          onClick={handleSaveConfig}
          disabled={saving}
        >
          <FaSave /> {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>
      
      <div className="bandwidth-tabs">
        <button 
          className={activeTab === 'general' ? 'active' : ''}
          onClick={() => setActiveTab('general')}
        >
          <FaCog /> General
        </button>
        <button 
          className={activeTab === 'advanced' ? 'active' : ''}
          onClick={() => setActiveTab('advanced')}
        >
          <FaNetworkWired /> Advanced
        </button>
        <button 
          className={activeTab === 'analytics' ? 'active' : ''}
          onClick={() => setActiveTab('analytics')}
        >
          <FaChartLine /> Analytics
        </button>
      </div>
      
      <div className="bandwidth-content">
        {activeTab === 'general' && renderGeneralTab()}
        {activeTab === 'advanced' && renderAdvancedTab()}
        {activeTab === 'analytics' && renderAnalyticsTab()}
      </div>
    </div>
  );
};

BandwidthOptimization.propTypes = {
  organizationId: PropTypes.string
};

BandwidthOptimization.defaultProps = {
  organizationId: null
};

export default BandwidthOptimization;
