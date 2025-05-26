import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { 
  FaDownload, 
  FaSave, 
  FaCog, 
  FaMobileAlt, 
  FaDesktop, 
  FaTabletAlt,
  FaWifi,
  FaExclamationTriangle,
  FaCheck,
  FaTimes,
  FaTrash,
  FaSync,
  FaLock
} from 'react-icons/fa';
import './OfflineAccess.css';

const OfflineAccess = ({ courseId, userId }) => {
  const [offlineConfig, setOfflineConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [downloadedContent, setDownloadedContent] = useState([]);
  const [downloadProgress, setDownloadProgress] = useState({});
  const [storageUsage, setStorageUsage] = useState({
    used: 0,
    total: 0,
    percentage: 0
  });
  const [deviceList, setDeviceList] = useState([]);

  
const fetchOfflineConfig = useCallback(async () => { {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Mock data
        const mockConfig = {
          enabled: true,
          maxDownloads: 10,
          downloadExpiration: 30, // days
          allowedContentTypes: ['video', 'audio', 'pdf', 'quiz'],
          encryptDownloads: true,
          encryptionMethod: 'aes-256-gcm',
          maxOfflineStorage: 2048, // MB
          downloadQuality: {
            video: 'medium', // low, medium, high
            audio: 'high' // low, medium, high
          },
          autoSync: true,
          syncFrequency: 24, // hours
          backgroundDownloads: true,
          wifiOnlyDownloads: true,
          progressTracking: true,
          deviceLimit: 3,
          allowedDeviceTypes: ['mobile', 'tablet', 'desktop']
        }, []);// Fetch offline configuration
  useEffect(() => {
    let isMounted = true;
    
    
        
        const mockDownloadedContent = [
          {
            id: 'content_1',
            title: 'Introduction to React',
            type: 'video',
            courseId: 'course_1',
            courseName: 'Modern Web Development',
            size: 256, // MB
            downloadDate: new Date(Date.now() - 86400000 * 2).toISOString(),
            expiryDate: new Date(Date.now() + 86400000 * 28).toISOString(),
            progress: 0.35,
            lastAccessed: new Date(Date.now() - 86400000).toISOString()
          },
          {
            id: 'content_2',
            title: 'Advanced CSS Techniques',
            type: 'video',
            courseId: 'course_1',
            courseName: 'Modern Web Development',
            size: 180, // MB
            downloadDate: new Date(Date.now() - 86400000 * 5).toISOString(),
            expiryDate: new Date(Date.now() + 86400000 * 25).toISOString(),
            progress: 1.0,
            lastAccessed: new Date(Date.now() - 86400000 * 2).toISOString()
          },
          {
            id: 'content_3',
            title: 'JavaScript Fundamentals',
            type: 'pdf',
            courseId: 'course_1',
            courseName: 'Modern Web Development',
            size: 12, // MB
            downloadDate: new Date(Date.now() - 86400000 * 10).toISOString(),
            expiryDate: new Date(Date.now() + 86400000 * 20).toISOString(),
            progress: 0.7,
            lastAccessed: new Date(Date.now() - 86400000 * 3).toISOString()
          },
          {
            id: 'content_4',
            title: 'Introduction to Marketing',
            type: 'audio',
            courseId: 'course_2',
            courseName: 'Digital Marketing Essentials',
            size: 85, // MB
            downloadDate: new Date(Date.now() - 86400000 * 1).toISOString(),
            expiryDate: new Date(Date.now() + 86400000 * 29).toISOString(),
            progress: 0.2,
            lastAccessed: new Date(Date.now() - 86400000 * 1).toISOString()
          },
          {
            id: 'content_5',
            title: 'SEO Best Practices',
            type: 'quiz',
            courseId: 'course_2',
            courseName: 'Digital Marketing Essentials',
            size: 2, // MB
            downloadDate: new Date(Date.now() - 86400000 * 7).toISOString(),
            expiryDate: new Date(Date.now() + 86400000 * 23).toISOString(),
            progress: 0.5,
            lastAccessed: new Date(Date.now() - 86400000 * 4).toISOString()
          }
        ];
        
        const mockDevices = [
          {
            id: 'device_1',
            name: 'iPhone 13',
            type: 'mobile',
            os: 'iOS 15.4',
            lastSync: new Date(Date.now() - 3600000 * 2).toISOString(),
            isCurrentDevice: true
          },
          {
            id: 'device_2',
            name: 'MacBook Pro',
            type: 'desktop',
            os: 'macOS 12.3',
            lastSync: new Date(Date.now() - 86400000 * 2).toISOString(),
            isCurrentDevice: false
          },
          {
            id: 'device_3',
            name: 'iPad Air',
            type: 'tablet',
            os: 'iPadOS 15.4',
            lastSync: new Date(Date.now() - 86400000 * 5).toISOString(),
            isCurrentDevice: false
          }
        ];
        
        // Calculate storage usage
        const totalUsed = mockDownloadedContent.reduce((total, item) => total + item.size, 0);
        const mockStorageUsage = {
          used: totalUsed,
          total: mockConfig.maxOfflineStorage,
          percentage: (totalUsed / mockConfig.maxOfflineStorage) * 100
        };
        
        if (isMounted) {
          setOfflineConfig(mockConfig);
          setDownloadedContent(mockDownloadedContent);
          setStorageUsage(mockStorageUsage);
          setDeviceList(mockDevices);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching offline configuration:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchOfflineConfig();
    
    return () => {
      isMounted = false;
    };
  }, [courseId, userId, fetchOfflineConfig]);

  // Save configuration
  const handleSaveConfig = async () => {
    setSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Success
      alert('Offline access configuration saved successfully');
    } catch (error) {
      console.error('Error saving offline configuration:', error);
      alert('Error saving offline configuration');
    } finally {
      setSaving(false);
    }
  };

  // Handle input change
  const handleInputChange = (field, value) => {
    setOfflineConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle nested input change
  const handleNestedInputChange = (parent, field, value) => {
    setOfflineConfig(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  // Delete downloaded content
  const handleDeleteContent = async (contentId) => {
    if (!window.confirm('Are you sure you want to delete this downloaded content?')) {
      return;
    }
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Update state
      const updatedContent = downloadedContent.filter(item => item.id !== contentId);
      setDownloadedContent(updatedContent);
      
      // Recalculate storage usage
      const totalUsed = updatedContent.reduce((total, item) => total + item.size, 0);
      setStorageUsage({
        ...storageUsage,
        used: totalUsed,
        percentage: (totalUsed / storageUsage.total) * 100
      });
      
      // Success
      alert('Content deleted successfully');
    } catch (error) {
      console.error('Error deleting content:', error);
      alert('Error deleting content');
    }
  };

  // Start download
  const handleStartDownload = async (contentId) => {
    // Set initial progress
    setDownloadProgress(prev => ({
      ...prev,
      [contentId]: 0
    }));
    
    // Simulate download progress
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        const currentProgress = prev[contentId] || 0;
        const newProgress = Math.min(currentProgress + 0.1, 1);
        
        return {
          ...prev,
          [contentId]: newProgress
        };
      });
    }, 500);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Clear interval
    clearInterval(interval);
    
    // Reset progress
    setDownloadProgress(prev => {
      const updated = { ...prev };
      delete updated[contentId];
      return updated;
    });
    
    // Add to downloaded content
    const newContent = {
      id: contentId,
      title: 'New Downloaded Content',
      type: 'video',
      courseId: courseId,
      courseName: 'Current Course',
      size: 150, // MB
      downloadDate: new Date().toISOString(),
      expiryDate: new Date(Date.now() + 86400000 * offlineConfig.downloadExpiration).toISOString(),
      progress: 0,
      lastAccessed: new Date().toISOString()
    };
    
    setDownloadedContent(prev => [...prev, newContent]);
    
    // Update storage usage
    const newTotalUsed = storageUsage.used + newContent.size;
    setStorageUsage({
      ...storageUsage,
      used: newTotalUsed,
      percentage: (newTotalUsed / storageUsage.total) * 100
    });
    
    // Success
    alert('Content downloaded successfully');
  };

  // Remove device
  const handleRemoveDevice = async (deviceId) => {
    if (!window.confirm('Are you sure you want to remove this device?')) {
      return;
    }
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Update state
      const updatedDevices = deviceList.filter(device => device.id !== deviceId);
      setDeviceList(updatedDevices);
      
      // Success
      alert('Device removed successfully');
    } catch (error) {
      console.error('Error removing device:', error);
      alert('Error removing device');
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Format size
  const formatSize = (sizeInMB) => {
    if (sizeInMB >= 1024) {
      return `${(sizeInMB / 1024).toFixed(1)} GB`;
    }
    return `${sizeInMB} MB`;
  };

  // Format time ago
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffDays > 0) {
      return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    }
    if (diffHours > 0) {
      return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    }
    if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
    }
    return 'Just now';
  };

  if (loading) {
    return <div className="offline-loading">Loading offline access configuration...</div>;
  }

  // Render general settings tab
  const renderGeneralTab = () => (
    <div className="offline-tab-content">
      <div className="settings-section">
        <h3>Basic Configuration</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="offline-enabled"
            checked={offlineConfig.enabled}
            onChange={(e) => handleInputChange('enabled', e.target.checked)}
          />
          <label htmlFor="offline-enabled">Enable Offline Access</label>
        </div>
        
        <div className="form-group">
          <label>Maximum Downloads Per User</label>
          <input 
            type="number"
            value={offlineConfig.maxDownloads}
            onChange={(e) => handleInputChange('maxDownloads', parseInt(e.target.value))}
            min="1"
            max="100"
            disabled={!offlineConfig.enabled}
          />
          <div className="field-hint">Maximum number of items a user can download</div>
        </div>
        
        <div className="form-group">
          <label>Download Expiration (days)</label>
          <input 
            type="number"
            value={offlineConfig.downloadExpiration}
            onChange={(e) => handleInputChange('downloadExpiration', parseInt(e.target.value))}
            min="1"
            max="365"
            disabled={!offlineConfig.enabled}
          />
          <div className="field-hint">Number of days before downloaded content expires</div>
        </div>
        
        <div className="form-group">
          <label>Maximum Offline Storage (MB)</label>
          <input 
            type="number"
            value={offlineConfig.maxOfflineStorage}
            onChange={(e) => handleInputChange('maxOfflineStorage', parseInt(e.target.value))}
            min="100"
            max="10000"
            step="100"
            disabled={!offlineConfig.enabled}
          />
          <div className="field-hint">Maximum storage space for offline content per user</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Content Types</h3>
        
        <div className="form-group">
          <label>Allowed Content Types</label>
          <div className="checkbox-grid">
            {['video', 'audio', 'pdf', 'quiz', 'assignment', 'document'].map(type => (
              <div key={type} className="checkbox-item">
                <input 
                  type="checkbox" 
                  id={`content-type-${type}`}
                  checked={offlineConfig.allowedContentTypes.includes(type)}
                  onChange={(e) => {
                    const types = e.target.checked
                      ? [...offlineConfig.allowedContentTypes, type]
                      : offlineConfig.allowedContentTypes.filter(t => t !== type);
                    handleInputChange('allowedContentTypes', types);
                  }}
                  disabled={!offlineConfig.enabled}
                />
                <label htmlFor={`content-type-${type}`}>{type.charAt(0).toUpperCase() + type.slice(1)}</label>
              </div>
            ))}
          </div>
        </div>
        
        <div className="form-group">
          <label>Video Quality</label>
          <select 
            value={offlineConfig.downloadQuality.video}
            onChange={(e) => handleNestedInputChange('downloadQuality', 'video', e.target.value)}
            disabled={!offlineConfig.enabled || !offlineConfig.allowedContentTypes.includes('video')}
          >
            <option value="low">Low (480p)</option>
            <option value="medium">Medium (720p)</option>
            <option value="high">High (1080p)</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Audio Quality</label>
          <select 
            value={offlineConfig.downloadQuality.audio}
            onChange={(e) => handleNestedInputChange('downloadQuality', 'audio', e.target.value)}
            disabled={!offlineConfig.enabled || !offlineConfig.allowedContentTypes.includes('audio')}
          >
            <option value="low">Low (64 kbps)</option>
            <option value="medium">Medium (128 kbps)</option>
            <option value="high">High (256 kbps)</option>
          </select>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Security</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="encrypt-downloads"
            checked={offlineConfig.encryptDownloads}
            onChange={(e) => handleInputChange('encryptDownloads', e.target.checked)}
            disabled={!offlineConfig.enabled}
          />
          <label htmlFor="encrypt-downloads">Encrypt Downloaded Content</label>
          <div className="field-hint">Encrypt content to prevent unauthorized access</div>
        </div>
        
        <div className="form-group">
          <label>Encryption Method</label>
          <select 
            value={offlineConfig.encryptionMethod}
            onChange={(e) => handleInputChange('encryptionMethod', e.target.value)}
            disabled={!offlineConfig.enabled || !offlineConfig.encryptDownloads}
          >
            <option value="aes-128-cbc">AES-128-CBC</option>
            <option value="aes-256-cbc">AES-256-CBC</option>
            <option value="aes-256-gcm">AES-256-GCM (Recommended)</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Device Limit</label>
          <input 
            type="number"
            value={offlineConfig.deviceLimit}
            onChange={(e) => handleInputChange('deviceLimit', parseInt(e.target.value))}
            min="1"
            max="10"
            disabled={!offlineConfig.enabled}
          />
          <div className="field-hint">Maximum number of devices per user</div>
        </div>
        
        <div className="form-group">
          <label>Allowed Device Types</label>
          <div className="checkbox-grid">
            {['mobile', 'tablet', 'desktop'].map(type => (
              <div key={type} className="checkbox-item">
                <input 
                  type="checkbox" 
                  id={`device-type-${type}`}
                  checked={offlineConfig.allowedDeviceTypes.includes(type)}
                  onChange={(e) => {
                    const types = e.target.checked
                      ? [...offlineConfig.allowedDeviceTypes, type]
                      : offlineConfig.allowedDeviceTypes.filter(t => t !== type);
                    handleInputChange('allowedDeviceTypes', types);
                  }}
                  disabled={!offlineConfig.enabled}
                />
                <label htmlFor={`device-type-${type}`}>{type.charAt(0).toUpperCase() + type.slice(1)}</label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Render advanced settings tab
  const renderAdvancedTab = () => (
    <div className="offline-tab-content">
      <div className="settings-section">
        <h3>Sync Settings</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="auto-sync"
            checked={offlineConfig.autoSync}
            onChange={(e) => handleInputChange('autoSync', e.target.checked)}
            disabled={!offlineConfig.enabled}
          />
          <label htmlFor="auto-sync">Enable Automatic Sync</label>
          <div className="field-hint">Automatically sync progress and content updates</div>
        </div>
        
        <div className="form-group">
          <label>Sync Frequency (hours)</label>
          <input 
            type="number"
            value={offlineConfig.syncFrequency}
            onChange={(e) => handleInputChange('syncFrequency', parseInt(e.target.value))}
            min="1"
            max="168"
            disabled={!offlineConfig.enabled || !offlineConfig.autoSync}
          />
          <div className="field-hint">How often to sync content and progress</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="progress-tracking"
            checked={offlineConfig.progressTracking}
            onChange={(e) => handleInputChange('progressTracking', e.target.checked)}
            disabled={!offlineConfig.enabled}
          />
          <label htmlFor="progress-tracking">Track Progress Offline</label>
          <div className="field-hint">Track and sync user progress while offline</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Download Settings</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="background-downloads"
            checked={offlineConfig.backgroundDownloads}
            onChange={(e) => handleInputChange('backgroundDownloads', e.target.checked)}
            disabled={!offlineConfig.enabled}
          />
          <label htmlFor="background-downloads">Allow Background Downloads</label>
          <div className="field-hint">Continue downloads when app is in background</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="wifi-only"
            checked={offlineConfig.wifiOnlyDownloads}
            onChange={(e) => handleInputChange('wifiOnlyDownloads', e.target.checked)}
            disabled={!offlineConfig.enabled}
          />
          <label htmlFor="wifi-only">Wi-Fi Only Downloads</label>
          <div className="field-hint">Only download content when connected to Wi-Fi</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Storage Management</h3>
        
        <div className="storage-usage">
          <div className="storage-bar">
            <div 
              className="storage-used" 
              style={{ width: `${Math.min(storageUsage.percentage, 100)}%` }}
            ></div>
          </div>
          <div className="storage-info">
            <span>{formatSize(storageUsage.used)} used of {formatSize(storageUsage.total)}</span>
            <span>{storageUsage.percentage.toFixed(1)}%</span>
          </div>
        </div>
        
        <button className="clear-storage-button">
          Clear All Downloaded Content
        </button>
      </div>
    </div>
  );

  // Render downloads tab
  const renderDownloadsTab = () => (
    <div className="offline-tab-content">
      <div className="settings-section">
        <h3>Downloaded Content</h3>
        
        {downloadedContent.length === 0 ? (
          <div className="no-downloads">
            <p>No content has been downloaded yet.</p>
            <button className="download-button" onClick={() => handleStartDownload('new_content')}>
              Download Sample Content
            </button>
          </div>
        ) : (
          <div className="downloads-list">
            {downloadedContent.map(content => (
              <div className="download-item" key={content.id}>
                <div className="download-icon">
                  {content.type === 'video' && <FaDesktop />}
                  {content.type === 'audio' && <FaMobileAlt />}
                  {content.type === 'pdf' && <FaTabletAlt />}
                  {content.type === 'quiz' && <FaWifi />}
                </div>
                <div className="download-info">
                  <div className="download-title">{content.title}</div>
                  <div className="download-meta">
                    <span className="download-course">{content.courseName}</span>
                    <span className="download-type">{content.type}</span>
                    <span className="download-size">{formatSize(content.size)}</span>
                  </div>
                  <div className="download-dates">
                    <span>Downloaded: {formatDate(content.downloadDate)}</span>
                    <span>Expires: {formatDate(content.expiryDate)}</span>
                  </div>
                  <div className="download-progress-container">
                    <div className="download-progress-bar">
                      <div 
                        className="download-progress-fill" 
                        style={{ width: `${content.progress * 100}%` }}
                      ></div>
                    </div>
                    <span className="download-progress-text">
                      {Math.round(content.progress * 100)}% complete
                    </span>
                  </div>
                </div>
                <div className="download-actions">
                  <button 
                    className="delete-button"
                    onClick={() => handleDeleteContent(content.id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="settings-section">
        <h3>Devices</h3>
        
        <div className="devices-list">
          {deviceList.map(device => (
            <div className="device-item" key={device.id}>
              <div className="device-icon">
                {device.type === 'mobile' && <FaMobileAlt />}
                {device.type === 'desktop' && <FaDesktop />}
                {device.type === 'tablet' && <FaTabletAlt />}
              </div>
              <div className="device-info">
                <div className="device-name">
                  {device.name}
                  {device.isCurrentDevice && <span className="current-device-badge">Current Device</span>}
                </div>
                <div className="device-meta">
                  <span className="device-os">{device.os}</span>
                  <span className="device-type">{device.type}</span>
                </div>
                <div className="device-sync">
                  Last synced: {formatTimeAgo(device.lastSync)}
                </div>
              </div>
              <div className="device-actions">
                {device.isCurrentDevice ? (
                  <button className="sync-button">
                    <FaSync /> Sync Now
                  </button>
                ) : (
                  <button 
                    className="remove-button"
                    onClick={() => handleRemoveDevice(device.id)}
                  >
                    <FaTrash /> Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="offline-access">
      <div className="offline-header">
        <h2><FaDownload /> Offline Access Configuration</h2>
        <button 
          className="save-button"
          onClick={handleSaveConfig}
          disabled={saving}
        >
          <FaSave /> {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>
      
      <div className="offline-tabs">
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
          <FaLock /> Advanced
        </button>
        <button 
          className={activeTab === 'downloads' ? 'active' : ''}
          onClick={() => setActiveTab('downloads')}
        >
          <FaDownload /> Downloads
        </button>
      </div>
      
      <div className="offline-content">
        {activeTab === 'general' && renderGeneralTab()}
        {activeTab === 'advanced' && renderAdvancedTab()}
        {activeTab === 'downloads' && renderDownloadsTab()}
      </div>
      
      <div className="offline-footer">
        <div className="security-note">
          <FaLock />
          <p>All offline content is securely stored and encrypted. Content will automatically expire after {offlineConfig.downloadExpiration} days.</p>
        </div>
      </div>
    </div>
  );
};

OfflineAccess.propTypes = {
  courseId: PropTypes.string,
  userId: PropTypes.string
};

OfflineAccess.defaultProps = {
  courseId: null,
  userId: null
};

export default OfflineAccess;
