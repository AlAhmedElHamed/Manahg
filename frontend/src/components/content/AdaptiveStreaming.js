import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { 
  FaVideo, 
  FaSave, 
  FaCog, 
  FaChartLine, 
  FaServer, 
  FaMobileAlt, 
  FaDesktop, 
  FaTabletAlt,
  FaWifi,
  FaExclamationTriangle
} from 'react-icons/fa';
import './AdaptiveStreaming.css';

const AdaptiveStreaming = ({ courseId }) => {
  const [streamingConfig, setStreamingConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const [previewQuality, setPreviewQuality] = useState('auto');

  
const fetchStreamingConfig = useCallback(async () => { {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Mock data
        const mockConfig = {
          enabled: true,
          provider: 'internal',
          hlsEnabled: true,
          dashEnabled: true,
          qualities: [
            { name: '4K', height: 2160, bitrate: 20000, enabled: true },
            { name: '1080p', height: 1080, bitrate: 5000, enabled: true },
            { name: '720p', height: 720, bitrate: 2500, enabled: true },
            { name: '480p', height: 480, bitrate: 1000, enabled: true },
            { name: '360p', height: 360, bitrate: 600, enabled: true },
            { name: '240p', height: 240, bitrate: 300, enabled: true }
          ],
          autoQualitySwitching: true,
          bufferSize: 30,
          lowLatencyMode: false,
          drm: {
            enabled: false,
            provider: 'widevine',
            licenseUrl: ''
          },
          watermark: {
            enabled: true,
            position: 'bottomRight',
            opacity: 0.7,
            text: '{username}'
          },
          analytics: {
            enabled: true,
            trackBuffering: true,
            trackQualitySwitches: true,
            trackErrors: true,
            sampleRate: 100
          },
          encryption: {
            enabled: true,
            method: 'aes-128'
          },
          adaptiveLogic: {
            startQuality: 'auto',
            aggressiveness: 'medium',
            minBufferLength: 5,
            maxBufferLength: 30
          }
        }, []);// Fetch streaming configuration
  useEffect(() => {
    let isMounted = true;
    
    
        
        if (isMounted) {
          setStreamingConfig(mockConfig);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching streaming configuration:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchStreamingConfig();
    
    return () => {
      isMounted = false;
    };
  }, [courseId, fetchStreamingConfig]);

  // Save streaming configuration
  const handleSaveConfig = async () => {
    setSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Success
      alert('Streaming configuration saved successfully');
    } catch (error) {
      console.error('Error saving streaming configuration:', error);
      alert('Error saving streaming configuration');
    } finally {
      setSaving(false);
    }
  };

  // Generate preview
  const handleGeneratePreview = async () => {
    setPreviewLoading(true);
    setPreviewError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock preview URL
      setPreviewUrl('https://coursefunnels.com/streaming/preview/sample-video');
    } catch (error) {
      console.error('Error generating preview:', error);
      setPreviewError('Failed to generate streaming preview');
    } finally {
      setPreviewLoading(false);
    }
  };

  // Handle input change
  const handleInputChange = (field, value) => {
    setStreamingConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle nested input change
  const handleNestedInputChange = (parent, field, value) => {
    setStreamingConfig(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  // Handle quality change
  const handleQualityChange = (index, field, value) => {
    setStreamingConfig(prev => {
      const updatedQualities = [...prev.qualities];
      updatedQualities[index] = {
        ...updatedQualities[index],
        [field]: value
      };
      return {
        ...prev,
        qualities: updatedQualities
      };
    });
  };

  if (loading) {
    return <div className="streaming-loading">Loading adaptive streaming configuration...</div>;
  }

  // Render general settings tab
  const renderGeneralTab = () => (
    <div className="streaming-tab-content">
      <div className="settings-section">
        <h3>Basic Configuration</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="streaming-enabled"
            checked={streamingConfig.enabled}
            onChange={(e) => handleInputChange('enabled', e.target.checked)}
          />
          <label htmlFor="streaming-enabled">Enable Adaptive Streaming</label>
        </div>
        
        <div className="form-group">
          <label>Streaming Provider</label>
          <select 
            value={streamingConfig.provider}
            onChange={(e) => handleInputChange('provider', e.target.value)}
          >
            <option value="internal">Internal (Self-hosted)</option>
            <option value="cloudflare">Cloudflare Stream</option>
            <option value="aws">AWS MediaConvert</option>
            <option value="mux">Mux</option>
            <option value="wowza">Wowza Streaming Engine</option>
          </select>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="hls-enabled"
            checked={streamingConfig.hlsEnabled}
            onChange={(e) => handleInputChange('hlsEnabled', e.target.checked)}
          />
          <label htmlFor="hls-enabled">Enable HLS (HTTP Live Streaming)</label>
          <div className="field-hint">Recommended for iOS devices and Safari</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="dash-enabled"
            checked={streamingConfig.dashEnabled}
            onChange={(e) => handleInputChange('dashEnabled', e.target.checked)}
          />
          <label htmlFor="dash-enabled">Enable DASH (Dynamic Adaptive Streaming over HTTP)</label>
          <div className="field-hint">Recommended for Android devices and Chrome</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Quality Profiles</h3>
        
        <div className="quality-profiles">
          <div className="quality-header">
            <span className="quality-name">Name</span>
            <span className="quality-resolution">Resolution</span>
            <span className="quality-bitrate">Bitrate (kbps)</span>
            <span className="quality-enabled">Enabled</span>
          </div>
          
          {streamingConfig.qualities.map((quality, index) => (
            <div className="quality-row" key={index}>
              <input 
                type="text"
                className="quality-name"
                value={quality.name}
                onChange={(e) => handleQualityChange(index, 'name', e.target.value)}
              />
              <input 
                type="number"
                className="quality-resolution"
                value={quality.height}
                onChange={(e) => handleQualityChange(index, 'height', parseInt(e.target.value))}
                min="144"
                max="2160"
                step="1"
              />
              <input 
                type="number"
                className="quality-bitrate"
                value={quality.bitrate}
                onChange={(e) => handleQualityChange(index, 'bitrate', parseInt(e.target.value))}
                min="100"
                max="50000"
                step="100"
              />
              <div className="quality-enabled">
                <input 
                  type="checkbox"
                  checked={quality.enabled}
                  onChange={(e) => handleQualityChange(index, 'enabled', e.target.checked)}
                />
              </div>
            </div>
          ))}
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="auto-quality"
            checked={streamingConfig.autoQualitySwitching}
            onChange={(e) => handleInputChange('autoQualitySwitching', e.target.checked)}
          />
          <label htmlFor="auto-quality">Enable automatic quality switching</label>
          <div className="field-hint">Automatically adjust quality based on viewer's bandwidth</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Buffer Settings</h3>
        
        <div className="form-group">
          <label>Buffer Size (seconds)</label>
          <input 
            type="number"
            value={streamingConfig.bufferSize}
            onChange={(e) => handleInputChange('bufferSize', parseInt(e.target.value))}
            min="5"
            max="120"
          />
          <div className="field-hint">How much video to buffer ahead of playback position</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="low-latency"
            checked={streamingConfig.lowLatencyMode}
            onChange={(e) => handleInputChange('lowLatencyMode', e.target.checked)}
          />
          <label htmlFor="low-latency">Enable low latency mode</label>
          <div className="field-hint">Reduces delay but may increase buffering</div>
        </div>
      </div>
    </div>
  );

  // Render advanced settings tab
  const renderAdvancedTab = () => (
    <div className="streaming-tab-content">
      <div className="settings-section">
        <h3>DRM Protection</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="drm-enabled"
            checked={streamingConfig.drm.enabled}
            onChange={(e) => handleNestedInputChange('drm', 'enabled', e.target.checked)}
          />
          <label htmlFor="drm-enabled">Enable DRM protection</label>
          <div className="field-hint">Digital Rights Management to prevent unauthorized copying</div>
        </div>
        
        <div className="form-group">
          <label>DRM Provider</label>
          <select 
            value={streamingConfig.drm.provider}
            onChange={(e) => handleNestedInputChange('drm', 'provider', e.target.value)}
            disabled={!streamingConfig.drm.enabled}
          >
            <option value="widevine">Google Widevine</option>
            <option value="playready">Microsoft PlayReady</option>
            <option value="fairplay">Apple FairPlay</option>
            <option value="multi">Multi-DRM</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>License Server URL</label>
          <input 
            type="text"
            value={streamingConfig.drm.licenseUrl}
            onChange={(e) => handleNestedInputChange('drm', 'licenseUrl', e.target.value)}
            placeholder="https://license.example.com/drm"
            disabled={!streamingConfig.drm.enabled}
          />
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Watermarking</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="watermark-enabled"
            checked={streamingConfig.watermark.enabled}
            onChange={(e) => handleNestedInputChange('watermark', 'enabled', e.target.checked)}
          />
          <label htmlFor="watermark-enabled">Enable watermarking</label>
        </div>
        
        <div className="form-group">
          <label>Watermark Position</label>
          <select 
            value={streamingConfig.watermark.position}
            onChange={(e) => handleNestedInputChange('watermark', 'position', e.target.value)}
            disabled={!streamingConfig.watermark.enabled}
          >
            <option value="topLeft">Top Left</option>
            <option value="topRight">Top Right</option>
            <option value="bottomLeft">Bottom Left</option>
            <option value="bottomRight">Bottom Right</option>
            <option value="center">Center</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Watermark Opacity</label>
          <input 
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={streamingConfig.watermark.opacity}
            onChange={(e) => handleNestedInputChange('watermark', 'opacity', parseFloat(e.target.value))}
            disabled={!streamingConfig.watermark.enabled}
          />
          <div className="range-value">{streamingConfig.watermark.opacity}</div>
        </div>
        
        <div className="form-group">
          <label>Watermark Text</label>
          <input 
            type="text"
            value={streamingConfig.watermark.text}
            onChange={(e) => handleNestedInputChange('watermark', 'text', e.target.value)}
            placeholder="{username}"
            disabled={!streamingConfig.watermark.enabled}
          />
          <div className="field-hint">Use {username} as placeholder for viewer's username</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Encryption</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="encryption-enabled"
            checked={streamingConfig.encryption.enabled}
            onChange={(e) => handleNestedInputChange('encryption', 'enabled', e.target.checked)}
          />
          <label htmlFor="encryption-enabled">Enable encryption</label>
        </div>
        
        <div className="form-group">
          <label>Encryption Method</label>
          <select 
            value={streamingConfig.encryption.method}
            onChange={(e) => handleNestedInputChange('encryption', 'method', e.target.value)}
            disabled={!streamingConfig.encryption.enabled}
          >
            <option value="aes-128">AES-128</option>
            <option value="aes-256">AES-256</option>
            <option value="sample-aes">Sample-AES</option>
          </select>
        </div>
      </div>
    </div>
  );

  // Render analytics tab
  const renderAnalyticsTab = () => (
    <div className="streaming-tab-content">
      <div className="settings-section">
        <h3>Analytics Configuration</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="analytics-enabled"
            checked={streamingConfig.analytics.enabled}
            onChange={(e) => handleNestedInputChange('analytics', 'enabled', e.target.checked)}
          />
          <label htmlFor="analytics-enabled">Enable streaming analytics</label>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="track-buffering"
            checked={streamingConfig.analytics.trackBuffering}
            onChange={(e) => handleNestedInputChange('analytics', 'trackBuffering', e.target.checked)}
            disabled={!streamingConfig.analytics.enabled}
          />
          <label htmlFor="track-buffering">Track buffering events</label>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="track-quality"
            checked={streamingConfig.analytics.trackQualitySwitches}
            onChange={(e) => handleNestedInputChange('analytics', 'trackQualitySwitches', e.target.checked)}
            disabled={!streamingConfig.analytics.enabled}
          />
          <label htmlFor="track-quality">Track quality switches</label>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="track-errors"
            checked={streamingConfig.analytics.trackErrors}
            onChange={(e) => handleNestedInputChange('analytics', 'trackErrors', e.target.checked)}
            disabled={!streamingConfig.analytics.enabled}
          />
          <label htmlFor="track-errors">Track playback errors</label>
        </div>
        
        <div className="form-group">
          <label>Sample Rate (%)</label>
          <input 
            type="number"
            value={streamingConfig.analytics.sampleRate}
            onChange={(e) => handleNestedInputChange('analytics', 'sampleRate', parseInt(e.target.value))}
            min="1"
            max="100"
            disabled={!streamingConfig.analytics.enabled}
          />
          <div className="field-hint">Percentage of viewers to collect analytics from</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Adaptive Logic</h3>
        
        <div className="form-group">
          <label>Initial Quality</label>
          <select 
            value={streamingConfig.adaptiveLogic.startQuality}
            onChange={(e) => handleNestedInputChange('adaptiveLogic', 'startQuality', e.target.value)}
          >
            <option value="auto">Auto (Bandwidth Detection)</option>
            <option value="highest">Highest Available</option>
            <option value="lowest">Lowest Available</option>
            <option value="middle">Middle Quality</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Switching Aggressiveness</label>
          <select 
            value={streamingConfig.adaptiveLogic.aggressiveness}
            onChange={(e) => handleNestedInputChange('adaptiveLogic', 'aggressiveness', e.target.value)}
          >
            <option value="conservative">Conservative (Fewer Switches)</option>
            <option value="medium">Medium</option>
            <option value="aggressive">Aggressive (Quick Adaptation)</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Minimum Buffer Length (seconds)</label>
          <input 
            type="number"
            value={streamingConfig.adaptiveLogic.minBufferLength}
            onChange={(e) => handleNestedInputChange('adaptiveLogic', 'minBufferLength', parseInt(e.target.value))}
            min="1"
            max="60"
          />
        </div>
        
        <div className="form-group">
          <label>Maximum Buffer Length (seconds)</label>
          <input 
            type="number"
            value={streamingConfig.adaptiveLogic.maxBufferLength}
            onChange={(e) => handleNestedInputChange('adaptiveLogic', 'maxBufferLength', parseInt(e.target.value))}
            min="5"
            max="300"
          />
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Preview</h3>
        
        <button 
          className="preview-button"
          onClick={handleGeneratePreview}
          disabled={previewLoading}
        >
          {previewLoading ? 'Generating...' : 'Generate Preview'}
        </button>
        
        {previewError && (
          <div className="preview-error">
            <FaExclamationTriangle /> {previewError}
          </div>
        )}
        
        {previewUrl && !previewError && (
          <div className="preview-container">
            <div className="preview-controls">
              <label>Preview Quality:</label>
              <select 
                value={previewQuality}
                onChange={(e) => setPreviewQuality(e.target.value)}
              >
                <option value="auto">Auto</option>
                {streamingConfig.qualities
                  .filter(q => q.enabled)
                  .map((quality, index) => (
                    <option key={index} value={quality.name.toLowerCase()}>
                      {quality.name} ({quality.height}p)
                    </option>
                  ))
                }
              </select>
            </div>
            
            <div className="video-container">
              <div className="video-placeholder">
                <FaVideo />
                <div className="placeholder-text">
                  Video preview would load here with the following settings:
                  <ul>
                    <li>Protocol: {streamingConfig.hlsEnabled ? 'HLS' : 'DASH'}</li>
                    <li>Quality: {previewQuality}</li>
                    <li>Buffer Size: {streamingConfig.bufferSize}s</li>
                    <li>DRM: {streamingConfig.drm.enabled ? 'Enabled' : 'Disabled'}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="adaptive-streaming">
      <div className="streaming-header">
        <h2><FaVideo /> Adaptive Streaming Configuration</h2>
        <button 
          className="save-button"
          onClick={handleSaveConfig}
          disabled={saving}
        >
          <FaSave /> {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>
      
      <div className="streaming-tabs">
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
          <FaServer /> Advanced
        </button>
        <button 
          className={activeTab === 'analytics' ? 'active' : ''}
          onClick={() => setActiveTab('analytics')}
        >
          <FaChartLine /> Analytics & Preview
        </button>
      </div>
      
      <div className="streaming-content">
        {activeTab === 'general' && renderGeneralTab()}
        {activeTab === 'advanced' && renderAdvancedTab()}
        {activeTab === 'analytics' && renderAnalyticsTab()}
      </div>
      
      <div className="device-compatibility">
        <h3>Device Compatibility</h3>
        <div className="device-list">
          <div className="device-item">
            <FaDesktop />
            <span>Desktop</span>
            <span className="compatibility-status compatible">Compatible</span>
          </div>
          <div className="device-item">
            <FaMobileAlt />
            <span>Mobile</span>
            <span className="compatibility-status compatible">Compatible</span>
          </div>
          <div className="device-item">
            <FaTabletAlt />
            <span>Tablet</span>
            <span className="compatibility-status compatible">Compatible</span>
          </div>
          <div className="device-item">
            <FaWifi />
            <span>Low Bandwidth</span>
            <span className="compatibility-status compatible">Compatible</span>
          </div>
        </div>
      </div>
    </div>
  );
};

AdaptiveStreaming.propTypes = {
  courseId: PropTypes.string
};

AdaptiveStreaming.defaultProps = {
  courseId: null
};

export default AdaptiveStreaming;
