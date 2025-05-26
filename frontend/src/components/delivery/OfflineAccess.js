import React, {useState, useEffect, useCallback} from 'react';
import { FaDownload, FaTrash, FaSync, FaCloudDownloadAlt, FaDatabase, FaMobileAlt, FaInfoCircle, FaEdit, FaSave, FaUndo, FaCheck } from 'react-icons/fa';
import './OfflineAccess.css';

const OfflineAccess = () => {
  const [offlineSettings, setOfflineSettings] = useState({});
  const [downloadedContent, setDownloadedContent] = useState([]);
  const [storageMetrics, setStorageMetrics] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editedSettings, setEditedSettings] = useState({});
  const [showContentDetails, setShowContentDetails] = useState(null);
  
  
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
        }, []);// Fetch offline settings, downloaded content, and storage metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockOfflineSettings = {
      offlineAccessEnabled: true,
      autoDownloadEnabled: true,
      downloadQuality: 'medium', // low, medium, high
      downloadNetworkRestriction: 'wifi', // any, wifi
      maxStorageSpace: 2, // GB
      autoDeleteAfterDays: 30,
      autoSyncEnabled: true,
      syncFrequency: 'daily', // daily, weekly, monthly
      contentTypes: {
        videos: true,
        documents: true,
        quizzes: false,
        assignments: false
      }
    };
    
    const mockDownloadedContent = [
      {
        id: 1,
        title: 'Introduction to JavaScript',
        type: 'course',
        size: 345.8, // MB
        downloadDate: '2025-05-20T14:30:00',
        lastAccessed: '2025-05-22T10:15:00',
        progress: 35, // percentage
        status: 'completed',
        items: [
          {
            id: 101,
            title: 'JavaScript Basics',
            type: 'video',
            size: 120.5,
            duration: '45:20',
            status: 'completed'
          },
          {
            id: 102,
            title: 'Variables and Data Types',
            type: 'video',
            size: 98.3,
            duration: '38:15',
            status: 'completed'
          },
          {
            id: 103,
            title: 'Functions and Scope',
            type: 'video',
            size: 115.2,
            duration: '42:30',
            status: 'completed'
          },
          {
            id: 104,
            title: 'JavaScript Course Materials',
            type: 'document',
            size: 11.8,
            status: 'completed'
          }
        ]
      },
      {
        id: 2,
        title: 'Advanced CSS Techniques',
        type: 'course',
        size: 287.2, // MB
        downloadDate: '2025-05-18T09:45:00',
        lastAccessed: '2025-05-21T16:20:00',
        progress: 75, // percentage
        status: 'completed',
        items: [
          {
            id: 201,
            title: 'CSS Grid Layout',
            type: 'video',
            size: 105.8,
            duration: '40:10',
            status: 'completed'
          },
          {
            id: 202,
            title: 'Flexbox in Depth',
            type: 'video',
            size: 112.4,
            duration: '43:25',
            status: 'completed'
          },
          {
            id: 203,
            title: 'CSS Animations',
            type: 'video',
            size: 58.7,
            duration: '22:15',
            status: 'completed'
          },
          {
            id: 204,
            title: 'CSS Reference Guide',
            type: 'document',
            size: 10.3,
            status: 'completed'
          }
        ]
      },
      {
        id: 3,
        title: 'React for Beginners',
        type: 'course',
        size: 412.6, // MB
        downloadDate: '2025-05-15T11:20:00',
        lastAccessed: '2025-05-22T08:45:00',
        progress: 15, // percentage
        status: 'downloading',
        downloadProgress: 65, // percentage
        items: [
          {
            id: 301,
            title: 'React Fundamentals',
            type: 'video',
            size: 132.7,
            duration: '50:45',
            status: 'completed'
          },
          {
            id: 302,
            title: 'Components and Props',
            type: 'video',
            size: 118.9,
            duration: '45:30',
            status: 'downloading',
            downloadProgress: 75
          },
          {
            id: 303,
            title: 'State and Lifecycle',
            type: 'video',
            size: 125.3,
            duration: '48:15',
            status: 'queued'
          },
          {
            id: 304,
            title: 'React Project Files',
            type: 'document',
            size: 35.7,
            status: 'queued'
          }
        ]
      }
    ];
    
    const mockStorageMetrics = {
      totalSpace: 2048, // MB (2GB)
      usedSpace: 1045.6, // MB
      availableSpace: 1002.4, // MB
      usagePercentage: 51, // percentage
      contentTypeBreakdown: [
        { type: 'Videos', size: 987.8, percentage: 94.5 },
        { type: 'Documents', size: 57.8, percentage: 5.5 },
        { type: 'Other', size: 0, percentage: 0 }
      ],
      downloadActivity: [
        { date: '2025-05-16', size: 120.5 },
        { date: '2025-05-17', size: 0 },
        { date: '2025-05-18', size: 287.2 },
        { date: '2025-05-19', size: 0 },
        { date: '2025-05-20', size: 345.8 },
        { date: '2025-05-21', size: 0 },
        { date: '2025-05-22', size: 292.1 }
      ]
    };
    
    setOfflineSettings(mockOfflineSettings);
    setDownloadedContent(mockDownloadedContent);
    setStorageMetrics(mockStorageMetrics);
    setEditedSettings(mockOfflineSettings);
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
    setOfflineSettings(editedSettings);
    setIsEditing(false);
    // In a real app, this would make an API call to save the settings
  };
  
  // Cancel editing
  const cancelEditing = () => {
    setEditedSettings(offlineSettings);
    setIsEditing(false);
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
  
  // Delete downloaded content
  const deleteContent = (contentId) => {
    setDownloadedContent(prev => prev.filter(content => content.id !== contentId));
    // In a real app, this would make an API call to delete the content
  };
  
  // Toggle content details
  const toggleContentDetails = (contentId) => {
    if (showContentDetails === contentId) {
      setShowContentDetails(null);
    } else {
      setShowContentDetails(contentId);
    }
  };
  
  return (
    <div className="offline-access">
      <div className="offline-header">
        <h2>Offline Access</h2>
        <div className="offline-status">
          <span className={`status-indicator ${offlineSettings.offlineAccessEnabled ? 'active' : 'inactive'}`}></span>
          <span className="status-text">
            {offlineSettings.offlineAccessEnabled ? 'Offline Access Enabled' : 'Offline Access Disabled'}
          </span>
        </div>
      </div>
      
      <div className="offline-content">
        <div className="offline-settings-panel">
          <div className="panel-header">
            <h3>Offline Settings</h3>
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
                <label>Offline Access</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="offline-access" 
                      checked={editedSettings.offlineAccessEnabled || false} 
                      onChange={(e) => handleSettingChange('offlineAccessEnabled', e.target.checked)}
                    />
                    <label htmlFor="offline-access"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {offlineSettings.offlineAccessEnabled ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Auto-Download</label>
                {isEditing ? (
                  <div className="toggle-switch">
                    <input 
                      type="checkbox" 
                      id="auto-download" 
                      checked={editedSettings.autoDownloadEnabled || false} 
                      onChange={(e) => handleSettingChange('autoDownloadEnabled', e.target.checked)}
                    />
                    <label htmlFor="auto-download"></label>
                  </div>
                ) : (
                  <div className="setting-value">
                    {offlineSettings.autoDownloadEnabled ? 'Enabled' : 'Disabled'}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Download Quality</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.downloadQuality || 'medium'} 
                    onChange={(e) => handleSettingChange('downloadQuality', e.target.value)}
                  >
                    <option value="low">Low (480p)</option>
                    <option value="medium">Medium (720p)</option>
                    <option value="high">High (1080p)</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {offlineSettings.downloadQuality === 'low' && 'Low (480p)'}
                    {offlineSettings.downloadQuality === 'medium' && 'Medium (720p)'}
                    {offlineSettings.downloadQuality === 'high' && 'High (1080p)'}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Download Network</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.downloadNetworkRestriction || 'wifi'} 
                    onChange={(e) => handleSettingChange('downloadNetworkRestriction', e.target.value)}
                  >
                    <option value="any">Any Network</option>
                    <option value="wifi">Wi-Fi Only</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {offlineSettings.downloadNetworkRestriction === 'any' ? 'Any Network' : 'Wi-Fi Only'}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Max Storage Space</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.maxStorageSpace || 2} 
                    onChange={(e) => handleSettingChange('maxStorageSpace', parseFloat(e.target.value))}
                  >
                    <option value="1">1 GB</option>
                    <option value="2">2 GB</option>
                    <option value="5">5 GB</option>
                    <option value="10">10 GB</option>
                    <option value="20">20 GB</option>
                  </select>
                ) : (
                  <div className="setting-value">{offlineSettings.maxStorageSpace} GB</div>
                )}
              </div>
              
              <div className="form-group">
                <label>Auto-Delete After</label>
                {isEditing ? (
                  <select 
                    value={editedSettings.autoDeleteAfterDays || 30} 
                    onChange={(e) => handleSettingChange('autoDeleteAfterDays', parseInt(e.target.value))}
                  >
                    <option value="7">7 Days</option>
                    <option value="14">14 Days</option>
                    <option value="30">30 Days</option>
                    <option value="60">60 Days</option>
                    <option value="90">90 Days</option>
                    <option value="0">Never</option>
                  </select>
                ) : (
                  <div className="setting-value">
                    {offlineSettings.autoDeleteAfterDays === 0 ? 'Never' : `${offlineSettings.autoDeleteAfterDays} Days`}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h4>Content Types to Download</h4>
              <div className="form-row">
                <div className="form-group checkbox">
                  {isEditing ? (
                    <div className="checkbox">
                      <input 
                        type="checkbox" 
                        id="videos" 
                        checked={editedSettings.contentTypes?.videos || false} 
                        onChange={(e) => handleSettingChange('contentTypes.videos', e.target.checked)}
                      />
                      <label htmlFor="videos">Videos</label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      Videos: {offlineSettings.contentTypes?.videos ? (
                        <span className="status-enabled"><FaCheck /> Enabled</span>
                      ) : (
                        <span className="status-disabled">Disabled</span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="form-group checkbox">
                  {isEditing ? (
                    <div className="checkbox">
                      <input 
                        type="checkbox" 
                        id="documents" 
                        checked={editedSettings.contentTypes?.documents || false} 
                        onChange={(e) => handleSettingChange('contentTypes.documents', e.target.checked)}
                      />
                      <label htmlFor="documents">Documents</label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      Documents: {offlineSettings.contentTypes?.documents ? (
                        <span className="status-enabled"><FaCheck /> Enabled</span>
                      ) : (
                        <span className="status-disabled">Disabled</span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="form-group checkbox">
                  {isEditing ? (
                    <div className="checkbox">
                      <input 
                        type="checkbox" 
                        id="quizzes" 
                        checked={editedSettings.contentTypes?.quizzes || false} 
                        onChange={(e) => handleSettingChange('contentTypes.quizzes', e.target.checked)}
                      />
                      <label htmlFor="quizzes">Quizzes</label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      Quizzes: {offlineSettings.contentTypes?.quizzes ? (
                        <span className="status-enabled"><FaCheck /> Enabled</span>
                      ) : (
                        <span className="status-disabled">Disabled</span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="form-group checkbox">
                  {isEditing ? (
                    <div className="checkbox">
                      <input 
                        type="checkbox" 
                        id="assignments" 
                        checked={editedSettings.contentTypes?.assignments || false} 
                        onChange={(e) => handleSettingChange('contentTypes.assignments', e.target.checked)}
                      />
                      <label htmlFor="assignments">Assignments</label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      Assignments: {offlineSettings.contentTypes?.assignments ? (
                        <span className="status-enabled"><FaCheck /> Enabled</span>
                      ) : (
                        <span className="status-disabled">Disabled</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h4>Synchronization</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Auto-Sync</label>
                  {isEditing ? (
                    <div className="toggle-switch">
                      <input 
                        type="checkbox" 
                        id="auto-sync" 
                        checked={editedSettings.autoSyncEnabled || false} 
                        onChange={(e) => handleSettingChange('autoSyncEnabled', e.target.checked)}
                      />
                      <label htmlFor="auto-sync"></label>
                    </div>
                  ) : (
                    <div className="setting-value">
                      {offlineSettings.autoSyncEnabled ? 'Enabled' : 'Disabled'}
                    </div>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Sync Frequency</label>
                  {isEditing ? (
                    <select 
                      value={editedSettings.syncFrequency || 'daily'} 
                      onChange={(e) => handleSettingChange('syncFrequency', e.target.value)}
                      disabled={!editedSettings.autoSyncEnabled}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  ) : (
                    <div className="setting-value">
                      {offlineSettings.syncFrequency === 'daily' && 'Daily'}
                      {offlineSettings.syncFrequency === 'weekly' && 'Weekly'}
                      {offlineSettings.syncFrequency === 'monthly' && 'Monthly'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="storage-metrics-panel">
          <div className="panel-header">
            <h3>Storage Usage</h3>
            <button className="sync-button">
              <FaSync /> Sync Now
            </button>
          </div>
          
          <div className="storage-summary">
            <div className="storage-usage">
              <div className="usage-bar">
                <div 
                  className="usage-fill" 
                  style={{ width: `${storageMetrics.usagePercentage}%` }}
                >
                  {storageMetrics.usagePercentage}%
                </div>
              </div>
              <div className="usage-details">
                <span>{formatFileSize(storageMetrics.usedSpace)} used</span>
                <span>{formatFileSize(storageMetrics.availableSpace)} available</span>
              </div>
            </div>
            
            <div className="storage-breakdown">
              <h4>Storage Breakdown</h4>
              <div className="breakdown-chart">
                {storageMetrics.contentTypeBreakdown?.map((item, index) => (
                  <div key={index} className="breakdown-item">
                    <div className="breakdown-label">{item.type}</div>
                    <div className="breakdown-bar-container">
                      <div 
                        className={`breakdown-bar ${item.type.toLowerCase()}`}
                        style={{ width: `${item.percentage}%` }}
                      >
                        {formatFileSize(item.size)} ({item.percentage}%)
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="storage-actions">
            <button className="action-button">
              <FaCloudDownloadAlt /> Download Queue
            </button>
            <button className="action-button">
              <FaDatabase /> Manage Storage
            </button>
            <button className="action-button">
              <FaMobileAlt /> Device Settings
            </button>
          </div>
        </div>
        
        <div className="downloaded-content-panel">
          <div className="panel-header">
            <h3>Downloaded Content</h3>
            <div className="filter-controls">
              <select defaultValue="all">
                <option value="all">All Content</option>
                <option value="courses">Courses</option>
                <option value="videos">Videos</option>
                <option value="documents">Documents</option>
              </select>
            </div>
          </div>
          
          <div className="downloaded-content-list">
            {downloadedContent.map(content => (
              <div key={content.id} className="content-card">
                <div className="content-header">
                  <div className="content-title">
                    <h4>{content.title}</h4>
                    <span className={`content-status ${content.status}`}>
                      {content.status === 'completed' && 'Downloaded'}
                      {content.status === 'downloading' && `Downloading (${content.downloadProgress}%)`}
                      {content.status === 'queued' && 'Queued'}
                    </span>
                  </div>
                  <div className="content-actions">
                    <button 
                      className="icon-button" 
                      title="View details"
                      onClick={() => toggleContentDetails(content.id)}
                    >
                      <FaInfoCircle />
                    </button>
                    <button 
                      className="icon-button danger" 
                      title="Delete content"
                      onClick={() => deleteContent(content.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
                
                <div className="content-info">
                  <div className="info-item">
                    <span className="info-label">Size:</span>
                    <span className="info-value">{formatFileSize(content.size)}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Downloaded:</span>
                    <span className="info-value">{formatDate(content.downloadDate)}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Last Accessed:</span>
                    <span className="info-value">{formatDate(content.lastAccessed)}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Progress:</span>
                    <span className="info-value">{content.progress}% completed</span>
                  </div>
                </div>
                
                {showContentDetails === content.id && (
                  <div className="content-details">
                    <h5>Content Items</h5>
                    <table className="items-table">
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Type</th>
                          <th>Size</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {content.items.map(item => (
                          <tr key={item.id}>
                            <td>{item.title}</td>
                            <td>
                              <span className={`item-type ${item.type}`}>
                                {item.type}
                              </span>
                            </td>
                            <td>{formatFileSize(item.size)}</td>
                            <td>
                              <span className={`item-status ${item.status}`}>
                                {item.status === 'completed' && 'Downloaded'}
                                {item.status === 'downloading' && `Downloading (${item.downloadProgress}%)`}
                                {item.status === 'queued' && 'Queued'}
                              </span>
                            </td>
                            <td className="actions">
                              {item.status === 'queued' && (
                                <button className="icon-button" title="Download now">
                                  <FaDownload />
                                </button>
                              )}
                              <button className="icon-button danger" title="Delete item">
                                <FaTrash />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfflineAccess;
