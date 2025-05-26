import React, {useState, useEffect, useCallback} from 'react';
import { FaVideo, FaCog, FaNetworkWired, FaDesktop, FaMobileAlt, FaTabletAlt, FaChartLine, FaEdit, FaSave, FaUndo } from 'react-icons/fa';
import './AdaptiveStreaming.css';

const AdaptiveStreaming = () => {
  const [streamingSettings, setStreamingSettings] = useState({});
  const [qualityProfiles, setQualityProfiles] = useState([]);
  const [streamingMetrics, setStreamingMetrics] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editedSettings, setEditedSettings] = useState({});
  const [editingProfile, setEditingProfile] = useState(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  
  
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
        }, []);// Fetch streaming settings, quality profiles, and streaming metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockStreamingSettings = {
      adaptiveStreamingEnabled: true,
      defaultQualityProfile: 'auto',
      autoQualitySwitching: true,
      bufferSize: 30, // seconds
      startupBufferSize: 5, // seconds
      maxBitrateForMobile: 2500, // kbps
      maxBitrateForTablet: 4000, // kbps
      maxBitrateForDesktop: 8000, // kbps
      preloadStrategy: 'metadata',
      lowBandwidthMode: {
        enabled: true,
        threshold: 1000, // kbps
        targetQuality: '480p'
      },
      hlsSettings: {
        segmentDuration: 6, // seconds
        playlistSize: 5 // segments
      }
    };
    
    const mockQualityProfiles = [
      {
        id: 1,
        name: '4K',
        resolution: '3840x2160',
        bitrate: 16000, // kbps
        framerate: 60,
        active: true,
        default: false
      },
      {
        id: 2,
        name: '1080p',
        resolution: '1920x1080',
        bitrate: 6000, // kbps
        framerate: 60,
        active: true,
        default: false
      },
      {
        id: 3,
        name: '720p',
        resolution: '1280x720',
        bitrate: 2500, // kbps
        framerate: 60,
        active: true,
        default: true
      },
      {
        id: 4,
        name: '480p',
        resolution: '854x480',
        bitrate: 1000, // kbps
        framerate: 30,
        active: true,
        default: false
      },
      {
        id: 5,
        name: '360p',
        resolution: '640x360',
        bitrate: 600, // kbps
        framerate: 30,
        active: true,
        default: false
      },
      {
        id: 6,
        name: '240p',
        resolution: '426x240',
        bitrate: 300, // kbps
        framerate: 30,
        active: true,
        default: false
      }
    ];
    
    const mockStreamingMetrics = {
      averageBitrate: 3245, // kbps
      averageBufferingTime: 0.8, // seconds
      qualityDistribution: [
        { name: '4K', percentage: 12 },
        { name: '1080p', percentage: 35 },
        { name: '720p', percentage: 28 },
        { name: '480p', percentage: 15 },
        { name: '360p', percentage: 7 },
        { name: '240p', percentage: 3 }
      ],
      deviceDistribution: [
        { name: 'Desktop', percentage: 65 },
        { name: 'Mobile', percentage: 25 },
        { name: 'Tablet', percentage: 10 }
      ],
      bandwidthDistribution: [
        { range: '0-1 Mbps', percentage: 5 },
        { range: '1-3 Mbps', percentage: 15 },
        { range: '3-5 Mbps', percentage: 25 },
        { range: '5-10 Mbps', percentage: 30 },
        { range: '10+ Mbps', percentage: 25 }
      ],
      bufferingEvents: {
        total: 12543,
        perSession: 0.32,
        averageDuration: 1.2 // seconds
      },
      timeToFirstFrame: 1.8 // seconds
    };
    
    setStreamingSettings(mockStreamingSettings);
    setQualityProfiles(mockQualityProfiles);
    setStreamingMetrics(mockStreamingMetrics);
    setEditedSettings(mockStreamingSettings);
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
    setStreamingSettings(editedSettings);
    setIsEditing(false);
    // In a real app, this would make an API call to save the settings
  };
  
  // Cancel editing
  const cancelEditing = () => {
    setEditedSettings(streamingSettings);
    setIsEditing(false);
  };
  
  // Handle profile form submission
  const handleProfileSubmit = (e) => {
    e.preventDefault();
    // Logic to save profile
    setShowProfileForm(false);
    setEditingProfile(null);
  };
  
  // Format bitrate
  const formatBitrate = (kbps) => {
    if (kbps < 1000) return `${kbps} Kbps`;
    return `${(kbps / 1000).toFixed(1)} Mbps`;
  };
  
  return (
    <div className="adaptive-streaming">
      <div className="streaming-header">
        <h2>Adaptive Streaming</h2>
        <div className="streaming-status">
          <span className={`status-indicator ${streamingSettings.adaptiveStreamingEnabled ? 'active' : 'inactive'}`}></span>
          <span className="status-text">
            {streamingSettings.adaptiveStreamingEnabled ? 'Adaptive Streaming Active' : 'Adaptive Streaming Inactive'}
          </span>
        </div>
      </div>
      
      <div className="streaming-content">
        <div className="streaming-settings-panel">
          <div className="panel-header">
            <h3>Streaming Settings</h3>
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
                <label>Adaptive Streaming</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="adaptive-streaming" 
                      checked={editedSettings.adaptiveStreamingEnabled || false} 
                      onChange={(e) => handleSettingChange('adaptiveStreamingEnabled', e.target.checked)}
                    />
                    <label htmlFor="adaptive-streaming"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {streamingSettings.adaptiveStreamingEnabled ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Default Quality</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.defaultQualityProfile || 'auto'} 
                    onChange={(e) => handleSettingChange('defaultQualityProfile', e.target.value)}
                  >
                    <option value="auto">Auto (Adaptive)</option>
                    {qualityProfiles.map(profile => (
                      <option key={profile.id} value={profile.name}>{profile.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="setting-value">{streamingSettings.defaultQualityProfile}</div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Auto Quality Switching</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="auto-quality" 
                      checked={editedSettings.autoQualitySwitching || false} 
                      onChange={(e) => handleSettingChange('autoQualitySwitching', e.target.checked)}
                    />
                    <label htmlFor="auto-quality"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {streamingSettings.autoQualitySwitching ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Buffer Size (seconds)</label>
                {isEditing ? (
                  <input 
                    type="number" 
                    min="5"
                    max="60"
                    value={editedSettings.bufferSize || 30} 
                    onChange={(e) => handleSettingChange('bufferSize', parseInt(e.target.value))}
                  />
                ) : (
                  <div className="setting-value">{streamingSettings.bufferSize} seconds</div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4>Device-Specific Settings</h4>
              <div className="form-row">
                <div className="form-group">
                  <label><FaDesktop /> Max Desktop Bitrate</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.maxBitrateForDesktop || 8000} 
                      onChange={(e) => handleSettingChange('maxBitrateForDesktop', parseInt(e.target.value))}
                    >
                      <option value="4000">4 Mbps</option>
                      <option value="6000">6 Mbps</option>
                      <option value="8000">8 Mbps</option>
                      <option value="12000">12 Mbps</option>
                      <option value="16000">16 Mbps</option>
                    </select>
                  ) : (
                    <div className="setting-value">{formatBitrate(streamingSettings.maxBitrateForDesktop)}</div>
                  )}
                </div>
                
                <div className="form-group">
                  <label><FaTabletAlt /> Max Tablet Bitrate</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.maxBitrateForTablet || 4000} 
                      onChange={(e) => handleSettingChange('maxBitrateForTablet', parseInt(e.target.value))}
                    >
                      <option value="2000">2 Mbps</option>
                      <option value="3000">3 Mbps</option>
                      <option value="4000">4 Mbps</option>
                      <option value="6000">6 Mbps</option>
                      <option value="8000">8 Mbps</option>
                    </select>
                  ) : (
                    <div className="setting-value">{formatBitrate(streamingSettings.maxBitrateForTablet)}</div>
                  )}
                </div>
                
                <div className="form-group">
                  <label><FaMobileAlt /> Max Mobile Bitrate</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.maxBitrateForMobile || 2500} 
                      onChange={(e) => handleSettingChange('maxBitrateForMobile', parseInt(e.target.value))}
                    >
                      <option value="1000">1 Mbps</option>
                      <option value="1500">1.5 Mbps</option>
                      <option value="2000">2 Mbps</option>
                      <option value="2500">2.5 Mbps</option>
                      <option value="3000">3 Mbps</option>
                    </select>
                  ) : (
                    <div className="setting-value">{formatBitrate(streamingSettings.maxBitrateForMobile)}</div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>Low Bandwidth Mode</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Enable Low Bandwidth Mode</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="low-bandwidth" 
                        checked={editedSettings.lowBandwidthMode?.enabled || false} 
                        onChange={(e) => handleSettingChange('lowBandwidthMode.enabled', e.target.checked)}
                      />
                      <label htmlFor="low-bandwidth"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {streamingSettings.lowBandwidthMode?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Bandwidth Threshold</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.lowBandwidthMode?.threshold || 1000} 
                      onChange={(e) => handleSettingChange('lowBandwidthMode.threshold', parseInt(e.target.value))}
                    >
                      <option value="500">500 Kbps</option>
                      <option value="750">750 Kbps</option>
                      <option value="1000">1 Mbps</option>
                      <option value="1500">1.5 Mbps</option>
                      <option value="2000">2 Mbps</option>
                    </select>
                  ) : (
                    <div className="setting-value">{formatBitrate(streamingSettings.lowBandwidthMode?.threshold)}</div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Target Quality</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.lowBandwidthMode?.targetQuality || '480p'} 
                      onChange={(e) => handleSettingChange('lowBandwidthMode.targetQuality', e.target.value)}
                    >
                      <option value="480p">480p</option>
                      <option value="360p">360p</option>
                      <option value="240p">240p</option>
                    </select>
                  ) : (
                    <div className="setting-value">{streamingSettings.lowBandwidthMode?.targetQuality}</div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>HLS Settings</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Segment Duration</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.hlsSettings?.segmentDuration || 6} 
                      onChange={(e) => handleSettingChange('hlsSettings.segmentDuration', parseInt(e.target.value))}
                    >
                      <option value="2">2 seconds</option>
                      <option value="4">4 seconds</option>
                      <option value="6">6 seconds</option>
                      <option value="8">8 seconds</option>
                      <option value="10">10 seconds</option>
                    </select>
                  ) : (
                    <div className="setting-value">{streamingSettings.hlsSettings?.segmentDuration} seconds</div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Playlist Size</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.hlsSettings?.playlistSize || 5} 
                      onChange={(e) => handleSettingChange('hlsSettings.playlistSize', parseInt(e.target.value))}
                    >
                      <option value="3">3 segments</option>
                      <option value="5">5 segments</option>
                      <option value="7">7 segments</option>
                      <option value="10">10 segments</option>
                    </select>
                  ) : (
                    <div className="setting-value">{streamingSettings.hlsSettings?.playlistSize} segments</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="quality-profiles-panel">
          <div className="panel-header">
            <h3>Quality Profiles</h3>
            <button className="add-button" onClick={() => {
              setEditingProfile(null);
              setShowProfileForm(true);
            }}>
              Add Profile
            </button>
          </div>
          
          {showProfileForm && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h3>{editingProfile ? 'Edit Quality Profile' : 'Add Quality Profile'}</h3>
                <form onSubmit={handleProfileSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Profile Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingProfile?.name || ''} 
                        placeholder="e.g., 1080p" 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Resolution</label>
                      <input 
                        type="text" 
                        defaultValue={editingProfile?.resolution || ''} 
                        placeholder="e.g., 1920x1080" 
                        required 
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Bitrate (Kbps)</label>
                      <input 
                        type="number" 
                        min="100"
                        defaultValue={editingProfile?.bitrate || 6000} 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Framerate</label>
                      <select defaultValue={editingProfile?.framerate || 30}>
                        <option value="24">24 fps</option>
                        <option value="30">30 fps</option>
                        <option value="60">60 fps</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="profile-active"
                        defaultChecked={editingProfile?.active || true}
                      />
                      <label htmlFor="profile-active">Profile Active</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="profile-default"
                        defaultChecked={editingProfile?.default || false}
                      />
                      <label htmlFor="profile-default">Set as Default</label>
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button type="button" onClick={() => setShowProfileForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="primary">
                      {editingProfile ? 'Update Profile' : 'Add Profile'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          
          <div className="quality-profiles-list">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Resolution</th>
                  <th>Bitrate</th>
                  <th>Framerate</th>
                  <th>Status</th>
                  <th>Default</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {qualityProfiles.map(profile => (
                  <tr key={profile.id}>
                    <td>{profile.name}</td>
                    <td>{profile.resolution}</td>
                    <td>{formatBitrate(profile.bitrate)}</td>
                    <td>{profile.framerate} fps</td>
                    <td>
                      <span className={`status-badge ${profile.active ? 'active' : 'inactive'}`}>
                        {profile.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      {profile.default ? (
                        <span className="default-badge">Default</span>
                      ) : '—'}
                    </td>
                    <td className="actions">
                      <button 
                        className="icon-button" 
                        title="Edit profile"
                        onClick={() => {
                          setEditingProfile(profile);
                          setShowProfileForm(true);
                        }}
                      >
                        <FaEdit />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="streaming-metrics-panel">
          <div className="panel-header">
            <h3>Streaming Analytics</h3>
            <div className="time-range">
              <select defaultValue="7days">
                <option value="24hours">Last 24 Hours</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
              </select>
            </div>
          </div>
          
          <div className="metrics-summary">
            <div className="metric-card">
              <div className="metric-icon">
                <FaNetworkWired />
              </div>
              <div className="metric-value">{formatBitrate(streamingMetrics.averageBitrate)}</div>
              <div className="metric-label">Avg. Bitrate</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <FaClock />
              </div>
              <div className="metric-value">{streamingMetrics.averageBufferingTime}s</div>
              <div className="metric-label">Avg. Buffering</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <FaVideo />
              </div>
              <div className="metric-value">{streamingMetrics.timeToFirstFrame}s</div>
              <div className="metric-label">Time to First Frame</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <FaCog />
              </div>
              <div className="metric-value">{streamingMetrics.bufferingEvents?.perSession}</div>
              <div className="metric-label">Buffering Events/Session</div>
            </div>
          </div>
          
          <div className="metrics-charts">
            <div className="chart-card">
              <h4>Quality Distribution</h4>
              <div className="distribution-chart">
                {streamingMetrics.qualityDistribution?.map((item, index) => (
                  <div key={index} className="distribution-item">
                    <div className="distribution-label">{item.name}</div>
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
            
            <div className="chart-card">
              <h4>Device Distribution</h4>
              <div className="pie-chart-placeholder">
                {/* In a real app, this would be a pie chart */}
                <div className="pie-legend">
                  {streamingMetrics.deviceDistribution?.map((item, index) => (
                    <div key={index} className="legend-item">
                      <span className={`legend-color device-${item.name.toLowerCase()}`}></span>
                      <span className="legend-label">{item.name}: {item.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="chart-card full-width">
              <h4>Bandwidth Distribution</h4>
              <div className="distribution-chart">
                {streamingMetrics.bandwidthDistribution?.map((item, index) => (
                  <div key={index} className="distribution-item">
                    <div className="distribution-label">{item.range}</div>
                    <div className="distribution-bar-container">
                      <div 
                        className="distribution-bar bandwidth" 
                        style={{ width: `${item.percentage}%` }}
                      >
                        {item.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdaptiveStreaming;
