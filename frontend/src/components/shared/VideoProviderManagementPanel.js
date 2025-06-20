import React, { useState, useEffect, useRef } from 'react';
import './VideoProviderManagementPanel.css';

const VideoProviderManagementPanel = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [activeTab, setActiveTab] = useState('providers'); // providers, settings, analytics, integrations
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const fileInputRef = useRef(null);

  // Mock data for video providers
  const mockProviders = [
    {
      id: 1,
      name: 'YouTube',
      type: 'youtube',
      status: 'active',
      apiKey: 'AIzaSyC4YoVhKQH1234567890abcdef',
      channelId: 'UCAbCdEfGhIjKlMnOpQrStUv',
      description: 'Primary YouTube channel for course videos',
      createdAt: '2024-01-15',
      lastSync: '2024-01-25T10:30:00Z',
      videoCount: 245,
      totalViews: 125000,
      totalDuration: '1250:30:45',
      bandwidth: '2.5 TB',
      settings: {
        autoUpload: true,
        quality: '1080p',
        privacy: 'unlisted',
        enableComments: false,
        enableRatings: true,
        category: 'Education'
      },
      webhookUrl: 'https://api.coursefunnels.com/webhooks/youtube',
      isDefault: true
    },
    {
      id: 2,
      name: 'Vimeo Pro',
      type: 'vimeo',
      status: 'active',
      apiKey: 'vimeo_access_token_1234567890',
      channelId: '',
      description: 'High-quality video hosting for premium courses',
      createdAt: '2024-01-16',
      lastSync: '2024-01-25T09:15:00Z',
      videoCount: 89,
      totalViews: 45000,
      totalDuration: '445:20:15',
      bandwidth: '890 GB',
      settings: {
        autoUpload: false,
        quality: '4K',
        privacy: 'password',
        enableComments: true,
        enableRatings: false,
        category: 'Education'
      },
      webhookUrl: 'https://api.coursefunnels.com/webhooks/vimeo',
      isDefault: false
    },
    {
      id: 3,
      name: 'Wistia Business',
      type: 'wistia',
      status: 'active',
      apiKey: 'wistia_api_token_abcdef123456',
      channelId: '',
      description: 'Business video hosting with advanced analytics',
      createdAt: '2024-01-17',
      lastSync: '2024-01-25T08:45:00Z',
      videoCount: 156,
      totalViews: 78000,
      totalDuration: '780:15:30',
      bandwidth: '1.2 TB',
      settings: {
        autoUpload: true,
        quality: '1080p',
        privacy: 'private',
        enableComments: false,
        enableRatings: false,
        category: 'Business'
      },
      webhookUrl: 'https://api.coursefunnels.com/webhooks/wistia',
      isDefault: false
    },
    {
      id: 4,
      name: 'AWS S3 + CloudFront',
      type: 'aws',
      status: 'inactive',
      apiKey: 'AKIAIOSFODNN7EXAMPLE',
      secretKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      bucketName: 'coursefunnels-videos',
      region: 'us-east-1',
      description: 'Self-hosted video solution with CDN',
      createdAt: '2024-01-18',
      lastSync: '2024-01-20T15:20:00Z',
      videoCount: 0,
      totalViews: 0,
      totalDuration: '0:00:00',
      bandwidth: '0 GB',
      settings: {
        autoUpload: false,
        quality: '1080p',
        privacy: 'private',
        enableComments: false,
        enableRatings: false,
        category: 'Education'
      },
      webhookUrl: '',
      isDefault: false
    },
    {
      id: 5,
      name: 'JW Player',
      type: 'jwplayer',
      status: 'error',
      apiKey: 'jwplayer_api_key_xyz789',
      secretKey: 'jwplayer_secret_abc123',
      description: 'Professional video player and hosting',
      createdAt: '2024-01-19',
      lastSync: '2024-01-24T12:00:00Z',
      videoCount: 23,
      totalViews: 5600,
      totalDuration: '115:45:20',
      bandwidth: '230 GB',
      settings: {
        autoUpload: false,
        quality: '720p',
        privacy: 'public',
        enableComments: true,
        enableRatings: true,
        category: 'Education'
      },
      webhookUrl: 'https://api.coursefunnels.com/webhooks/jwplayer',
      isDefault: false,
      errorMessage: 'API key expired. Please update credentials.'
    }
  ];

  const providerTypes = [
    { value: 'youtube', label: 'YouTube', icon: '📺' },
    { value: 'vimeo', label: 'Vimeo', icon: '🎬' },
    { value: 'wistia', label: 'Wistia', icon: '📹' },
    { value: 'aws', label: 'AWS S3', icon: '☁️' },
    { value: 'jwplayer', label: 'JW Player', icon: '▶️' },
    { value: 'brightcove', label: 'Brightcove', icon: '🎥' },
    { value: 'kaltura', label: 'Kaltura', icon: '📽️' },
    { value: 'custom', label: 'Custom', icon: '⚙️' }
  ];

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProviders(mockProviders);
    } catch (err) {
      setError('Failed to load video providers');
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedProviders = providers
    .filter(provider => {
      const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           provider.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || provider.status === filterStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'videos':
          return b.videoCount - a.videoCount;
        case 'views':
          return b.totalViews - a.totalViews;
        case 'created':
          return new Date(b.createdAt) - new Date(a.createdAt);
        default:
          return 0;
      }
    });

  const handleAddProvider = () => {
    setSelectedProvider(null);
    setShowAddModal(true);
  };

  const handleEditProvider = (provider) => {
    setSelectedProvider(provider);
    setShowEditModal(true);
  };

  const handleDeleteProvider = (provider) => {
    setSelectedProvider(provider);
    setShowDeleteModal(true);
  };

  const handleTestConnection = async (provider) => {
    setSelectedProvider(provider);
    setShowTestModal(true);
    setTestResults(null);
    
    // Simulate connection test
    setTimeout(() => {
      const isSuccess = Math.random() > 0.3; // 70% success rate
      setTestResults({
        success: isSuccess,
        message: isSuccess 
          ? 'Connection successful! All API endpoints are responding correctly.'
          : 'Connection failed. Please check your API credentials and try again.',
        details: {
          apiConnection: isSuccess,
          uploadPermission: isSuccess,
          webhookSetup: isSuccess && provider.webhookUrl,
          bandwidth: isSuccess ? 'Available' : 'Unavailable',
          responseTime: isSuccess ? `${Math.floor(Math.random() * 200 + 50)}ms` : 'Timeout'
        }
      });
    }, 2000);
  };

  const handleSetDefault = (provider) => {
    setProviders(providers.map(p => ({
      ...p,
      isDefault: p.id === provider.id
    })));
  };

  const handleSyncProvider = async (provider) => {
    const updatedProviders = providers.map(p => 
      p.id === provider.id 
        ? { ...p, lastSync: new Date().toISOString() }
        : p
    );
    setProviders(updatedProviders);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'error': return '#dc3545';
      case 'syncing': return '#ffc107';
      default: return '#6c757d';
    }
  };

  const getProviderIcon = (type) => {
    const provider = providerTypes.find(p => p.value === type);
    return provider ? provider.icon : '📹';
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (duration) => {
    return duration || '0:00:00';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="video-provider-panel loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading video providers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-provider-panel error">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={loadProviders}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="video-provider-panel">
      {/* Header */}
      <div className="panel-header">
        <div className="header-left">
          <h1>Video Provider Management</h1>
          <p>Manage your video hosting providers and integrations</p>
        </div>
        <div className="header-actions">
          <button className="btn-add" onClick={handleAddProvider}>
            <span>➕</span>
            Add Provider
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="nav-tabs">
        <button 
          className={activeTab === 'providers' ? 'active' : ''}
          onClick={() => setActiveTab('providers')}
        >
          📹 Providers
        </button>
        <button 
          className={activeTab === 'settings' ? 'active' : ''}
          onClick={() => setActiveTab('settings')}
        >
          ⚙️ Settings
        </button>
        <button 
          className={activeTab === 'analytics' ? 'active' : ''}
          onClick={() => setActiveTab('analytics')}
        >
          📊 Analytics
        </button>
        <button 
          className={activeTab === 'integrations' ? 'active' : ''}
          onClick={() => setActiveTab('integrations')}
        >
          🔗 Integrations
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'providers' && (
          <div className="providers-tab">
            {/* Toolbar */}
            <div className="toolbar">
              <div className="toolbar-left">
                <div className="search-box">
                  <span className="search-icon">🔍</span>
                  <input
                    type="text"
                    placeholder="Search providers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <select 
                  value={filterStatus} 
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="error">Error</option>
                  <option value="syncing">Syncing</option>
                </select>
                
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="name">Name</option>
                  <option value="type">Type</option>
                  <option value="status">Status</option>
                  <option value="videos">Video Count</option>
                  <option value="views">Total Views</option>
                  <option value="created">Created Date</option>
                </select>
              </div>
              
              <div className="toolbar-right">
                <button className="sync-all-btn" onClick={() => {
                  providers.forEach(provider => {
                    if (provider.status === 'active') {
                      handleSyncProvider(provider);
                    }
                  });
                }}>
                  🔄 Sync All
                </button>
              </div>
            </div>

            {/* Providers Grid */}
            <div className="providers-grid">
              {filteredAndSortedProviders.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📹</div>
                  <h3>No video providers found</h3>
                  <p>Add your first video provider to get started</p>
                  <button className="btn-add" onClick={handleAddProvider}>
                    Add Provider
                  </button>
                </div>
              ) : (
                filteredAndSortedProviders.map((provider) => (
                  <div key={provider.id} className="provider-card">
                    <div className="card-header">
                      <div className="provider-info">
                        <span className="provider-icon">{getProviderIcon(provider.type)}</span>
                        <div className="provider-details">
                          <h3>{provider.name}</h3>
                          <p>{provider.description}</p>
                        </div>
                      </div>
                      <div className="provider-status">
                        <span 
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(provider.status) }}
                        >
                          {provider.status}
                        </span>
                        {provider.isDefault && (
                          <span className="default-badge">Default</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="card-stats">
                      <div className="stat">
                        <span className="stat-value">{provider.videoCount}</span>
                        <span className="stat-label">Videos</span>
                      </div>
                      <div className="stat">
                        <span className="stat-value">{provider.totalViews.toLocaleString()}</span>
                        <span className="stat-label">Views</span>
                      </div>
                      <div className="stat">
                        <span className="stat-value">{provider.bandwidth}</span>
                        <span className="stat-label">Bandwidth</span>
                      </div>
                    </div>
                    
                    <div className="card-meta">
                      <span>📅 Created {formatDate(provider.createdAt)}</span>
                      <span>🔄 Last sync {formatDateTime(provider.lastSync)}</span>
                    </div>
                    
                    {provider.status === 'error' && provider.errorMessage && (
                      <div className="error-info">
                        <span>⚠️ {provider.errorMessage}</span>
                      </div>
                    )}
                    
                    <div className="card-actions">
                      <button 
                        onClick={() => handleTestConnection(provider)}
                        className="btn-test"
                        disabled={provider.status === 'inactive'}
                      >
                        🔍 Test
                      </button>
                      <button 
                        onClick={() => handleSyncProvider(provider)}
                        className="btn-sync"
                        disabled={provider.status !== 'active'}
                      >
                        🔄 Sync
                      </button>
                      <button 
                        onClick={() => handleEditProvider(provider)}
                        className="btn-edit"
                      >
                        ✏️ Edit
                      </button>
                      {!provider.isDefault && (
                        <button 
                          onClick={() => handleSetDefault(provider)}
                          className="btn-default"
                        >
                          ⭐ Set Default
                        </button>
                      )}
                      <button 
                        onClick={() => handleDeleteProvider(provider)}
                        className="btn-delete"
                        disabled={provider.isDefault}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-tab">
            <div className="settings-content">
              <h3>Global Settings</h3>
              <div className="settings-grid">
                <div className="setting-group">
                  <h4>Default Upload Settings</h4>
                  <div className="setting-item">
                    <label>Default Quality</label>
                    <select defaultValue="1080p">
                      <option value="720p">720p HD</option>
                      <option value="1080p">1080p Full HD</option>
                      <option value="4K">4K Ultra HD</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label>Default Privacy</label>
                    <select defaultValue="unlisted">
                      <option value="public">Public</option>
                      <option value="unlisted">Unlisted</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label>Auto-generate Thumbnails</label>
                    <input type="checkbox" defaultChecked />
                  </div>
                </div>
                
                <div className="setting-group">
                  <h4>Sync Settings</h4>
                  <div className="setting-item">
                    <label>Auto Sync Interval</label>
                    <select defaultValue="hourly">
                      <option value="manual">Manual Only</option>
                      <option value="hourly">Every Hour</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label>Sync Metadata</label>
                    <input type="checkbox" defaultChecked />
                  </div>
                  <div className="setting-item">
                    <label>Sync Analytics</label>
                    <input type="checkbox" defaultChecked />
                  </div>
                </div>
                
                <div className="setting-group">
                  <h4>Webhook Settings</h4>
                  <div className="setting-item">
                    <label>Global Webhook URL</label>
                    <input type="url" placeholder="https://api.coursefunnels.com/webhooks" />
                  </div>
                  <div className="setting-item">
                    <label>Enable Webhook Notifications</label>
                    <input type="checkbox" defaultChecked />
                  </div>
                  <div className="setting-item">
                    <label>Webhook Secret</label>
                    <input type="password" placeholder="Enter webhook secret" />
                  </div>
                </div>
              </div>
              
              <div className="settings-actions">
                <button className="btn-save">Save Settings</button>
                <button className="btn-reset">Reset to Defaults</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <div className="analytics-content">
              <h3>Video Analytics Overview</h3>
              <div className="analytics-summary">
                <div className="summary-card">
                  <h4>Total Videos</h4>
                  <span className="summary-value">{providers.reduce((sum, p) => sum + p.videoCount, 0)}</span>
                </div>
                <div className="summary-card">
                  <h4>Total Views</h4>
                  <span className="summary-value">{providers.reduce((sum, p) => sum + p.totalViews, 0).toLocaleString()}</span>
                </div>
                <div className="summary-card">
                  <h4>Total Bandwidth</h4>
                  <span className="summary-value">4.58 TB</span>
                </div>
                <div className="summary-card">
                  <h4>Active Providers</h4>
                  <span className="summary-value">{providers.filter(p => p.status === 'active').length}</span>
                </div>
              </div>
              
              <div className="analytics-charts">
                <div className="chart-placeholder">
                  <h4>Video Views by Provider</h4>
                  <div className="chart-content">
                    <p>📊 Chart visualization would be implemented here</p>
                  </div>
                </div>
                <div className="chart-placeholder">
                  <h4>Bandwidth Usage Over Time</h4>
                  <div className="chart-content">
                    <p>📈 Chart visualization would be implemented here</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'integrations' && (
          <div className="integrations-tab">
            <div className="integrations-content">
              <h3>Available Integrations</h3>
              <div className="integrations-grid">
                {providerTypes.map((type) => (
                  <div key={type.value} className="integration-card">
                    <div className="integration-icon">{type.icon}</div>
                    <h4>{type.label}</h4>
                    <p>Connect your {type.label} account to manage videos</p>
                    <button 
                      className="btn-connect"
                      onClick={() => {
                        setSelectedProvider({ type: type.value });
                        setShowAddModal(true);
                      }}
                    >
                      Connect
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Provider Modal */}
      {(showAddModal || showEditModal) && (
        <div className="modal-overlay">
          <div className="provider-modal">
            <div className="modal-header">
              <h3>{showAddModal ? 'Add Video Provider' : 'Edit Provider'}</h3>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  setSelectedProvider(null);
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-content">
              <form className="provider-form">
                <div className="form-group">
                  <label>Provider Type</label>
                  <select defaultValue={selectedProvider?.type || 'youtube'}>
                    {providerTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Provider Name</label>
                  <input 
                    type="text" 
                    defaultValue={selectedProvider?.name || ''}
                    placeholder="Enter provider name"
                  />
                </div>
                
                <div className="form-group">
                  <label>Description</label>
                  <textarea 
                    defaultValue={selectedProvider?.description || ''}
                    placeholder="Enter provider description"
                    rows="3"
                  ></textarea>
                </div>
                
                <div className="form-group">
                  <label>API Key</label>
                  <input 
                    type="password" 
                    defaultValue={selectedProvider?.apiKey || ''}
                    placeholder="Enter API key"
                  />
                </div>
                
                <div className="form-group">
                  <label>Webhook URL</label>
                  <input 
                    type="url" 
                    defaultValue={selectedProvider?.webhookUrl || ''}
                    placeholder="Enter webhook URL"
                  />
                </div>
                
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                    setSelectedProvider(null);
                  }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    {showAddModal ? 'Add Provider' : 'Update Provider'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Test Connection Modal */}
      {showTestModal && (
        <div className="modal-overlay">
          <div className="test-modal">
            <div className="modal-header">
              <h3>Test Connection - {selectedProvider?.name}</h3>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowTestModal(false);
                  setSelectedProvider(null);
                  setTestResults(null);
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-content">
              {!testResults ? (
                <div className="testing-state">
                  <div className="spinner"></div>
                  <p>Testing connection to {selectedProvider?.name}...</p>
                </div>
              ) : (
                <div className="test-results">
                  <div className={`result-header ${testResults.success ? 'success' : 'error'}`}>
                    <span className="result-icon">
                      {testResults.success ? '✅' : '❌'}
                    </span>
                    <span className="result-message">{testResults.message}</span>
                  </div>
                  
                  <div className="result-details">
                    <h4>Connection Details</h4>
                    <div className="detail-item">
                      <span>API Connection:</span>
                      <span className={testResults.details.apiConnection ? 'success' : 'error'}>
                        {testResults.details.apiConnection ? '✅ Connected' : '❌ Failed'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span>Upload Permission:</span>
                      <span className={testResults.details.uploadPermission ? 'success' : 'error'}>
                        {testResults.details.uploadPermission ? '✅ Granted' : '❌ Denied'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span>Webhook Setup:</span>
                      <span className={testResults.details.webhookSetup ? 'success' : 'warning'}>
                        {testResults.details.webhookSetup ? '✅ Configured' : '⚠️ Not configured'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span>Bandwidth:</span>
                      <span>{testResults.details.bandwidth}</span>
                    </div>
                    <div className="detail-item">
                      <span>Response Time:</span>
                      <span>{testResults.details.responseTime}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="delete-modal">
            <div className="modal-header">
              <h3>Delete Provider</h3>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedProvider(null);
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-content">
              <p>Are you sure you want to delete "{selectedProvider?.name}"?</p>
              <p className="warning">This action cannot be undone. All associated video data will be removed.</p>
              <div className="form-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedProvider(null);
                  }}
                >
                  Cancel
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => {
                    setProviders(providers.filter(p => p.id !== selectedProvider.id));
                    setShowDeleteModal(false);
                    setSelectedProvider(null);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoProviderManagementPanel;