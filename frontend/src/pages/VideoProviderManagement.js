import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import VideoProviderSelector from '../components/media/VideoProviderSelector';
import VideoMigrationAssistant from '../components/media/VideoMigrationAssistant';
import './VideoProviderManagement.css';

/**
 * Video Provider Management Page
 * 
 * Central hub for managing video providers and migrating videos between them
 * based on the user's subscription tier.
 */
const VideoProviderManagement = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [currentProvider, setCurrentProvider] = useState('youtube');
  const [videos, setVideos] = useState([]);
  const [videoStats, setVideoStats] = useState({});
  const [showMigrationAssistant, setShowMigrationAssistant] = useState(false);
  const [migrationTarget, setMigrationTarget] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch user profile and video data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // In a real implementation, these would be API calls
        // For now, we'll simulate the responses
        const profileData = await simulateProfileFetch();
        const videosData = await simulateVideosFetch(profileData.defaultProvider);
        const statsData = await simulateStatsData(profileData.defaultProvider);
        
        setUserProfile(profileData);
        setCurrentProvider(profileData.defaultProvider);
        setVideos(videosData);
        setVideoStats(statsData);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load provider data');
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Simulate fetching user profile
  const simulateProfileFetch = async () => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      id: 'user123',
      name: 'John Doe',
      email: 'john@example.com',
      subscriptionTier: 'professional', // basic, professional, enterprise
      defaultProvider: 'youtube',
      storageUsed: {
        youtube: 0,
        vimeo: 0,
        wistia: 0,
        'self-hosted': 2.5 // GB
      },
      storageLimit: {
        basic: 1, // GB
        professional: 50, // GB
        enterprise: 500 // GB
      }
    };
  };

  // Simulate fetching videos
  const simulateVideosFetch = async (provider) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate random videos based on provider
    const count = Math.floor(Math.random() * 10) + 5; // 5-15 videos
    const videos = [];
    
    for (let i = 0; i < count; i++) {
      videos.push({
        id: `video-${provider}-${i}`,
        title: `${provider.charAt(0).toUpperCase() + provider.slice(1)} Video ${i + 1}`,
        description: `This is a sample video hosted on ${provider}.`,
        videoUrl: `https://${provider}.example.com/videos/${Math.random().toString(36).substring(7)}`,
        thumbnailUrl: `https://picsum.photos/seed/${provider}${i}/300/200`,
        duration: Math.floor(Math.random() * 600) + 60, // 1-10 minutes
        views: Math.floor(Math.random() * 1000),
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString()
      });
    }
    
    return videos;
  };

  // Simulate fetching video stats
  const simulateStatsData = async (provider) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 700));
    
    return {
      totalVideos: Math.floor(Math.random() * 50) + 10,
      totalViews: Math.floor(Math.random() * 10000) + 1000,
      totalWatchTime: Math.floor(Math.random() * 100000) + 10000, // minutes
      averageEngagement: Math.random() * 0.7 + 0.3, // 30-100%
      topVideos: [
        { title: 'Introduction to Course', views: Math.floor(Math.random() * 1000) + 500 },
        { title: 'Advanced Techniques', views: Math.floor(Math.random() * 800) + 300 },
        { title: 'Final Project', views: Math.floor(Math.random() * 600) + 200 }
      ]
    };
  };

  // Handle provider change
  const handleProviderChange = async (newProvider) => {
    try {
      setLoading(true);
      
      // In a real implementation, this would be an API call to update the user's default provider
      // For now, we'll simulate the response
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update state
      setCurrentProvider(newProvider);
      setUserProfile(prev => ({
        ...prev,
        defaultProvider: newProvider
      }));
      
      // Fetch videos for the new provider
      const videosData = await simulateVideosFetch(newProvider);
      const statsData = await simulateStatsData(newProvider);
      
      setVideos(videosData);
      setVideoStats(statsData);
      
      setLoading(false);
    } catch (err) {
      console.error('Error changing provider:', err);
      setError('Failed to change video provider');
      setLoading(false);
    }
  };

  // Start migration process
  const startMigration = (targetProvider) => {
    setMigrationTarget(targetProvider);
    setShowMigrationAssistant(true);
  };

  // Handle migration completion
  const handleMigrationComplete = (results) => {
    console.log('Migration completed:', results);
    setShowMigrationAssistant(false);
    
    // In a real implementation, we would refresh the videos list
    // For now, we'll simulate changing to the target provider
    handleProviderChange(results.targetProvider);
  };

  // Format duration in HH:MM:SS format
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    return [
      hours > 0 ? hours.toString().padStart(2, '0') : null,
      minutes.toString().padStart(2, '0'),
      remainingSeconds.toString().padStart(2, '0')
    ].filter(Boolean).join(':');
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Render loading state
  if (loading && !userProfile) {
    return (
      <div className="video-provider-management loading">
        <div className="spinner"></div>
        <p>Loading video provider management...</p>
      </div>
    );
  }

  // Render error state
  if (error && !userProfile) {
    return (
      <div className="video-provider-management error">
        <h2>Error</h2>
        <p className="error-message">{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="video-provider-management">
      <div className="page-header">
        <h1>Video Provider Management</h1>
        <div className="header-actions">
          <p className="subscription-badge">
            {userProfile?.subscriptionTier.charAt(0).toUpperCase() + userProfile?.subscriptionTier.slice(1)} Plan
          </p>
          <button 
            className="demo-button"
            onClick={() => navigate('/instructor/videos/interactive-player')}
          >
            Try Interactive Player Demo
          </button>
        </div>
      </div>
      
      {/* Provider Selector */}
      <div className="provider-selector-container">
        <VideoProviderSelector
          currentProvider={currentProvider}
          onProviderSelect={handleProviderChange}
          subscriptionTier={userProfile?.subscriptionTier}
          showComparison={true}
        />
      </div>
      
      {/* Migration Assistant */}
      {showMigrationAssistant && (
        <div className="migration-assistant-container">
          <VideoMigrationAssistant
            sourceProvider={currentProvider}
            targetProvider={migrationTarget}
            videos={videos}
            onMigrationComplete={handleMigrationComplete}
            onCancel={() => setShowMigrationAssistant(false)}
          />
        </div>
      )}
      
      {/* Main Content */}
      <div className="provider-content">
        {/* Tabs */}
        <div className="content-tabs">
          <button 
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab-button ${activeTab === 'videos' ? 'active' : ''}`}
            onClick={() => setActiveTab('videos')}
          >
            Videos
          </button>
          <button 
            className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
          <button 
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>
        
        {/* Tab Content */}
        <div className="tab-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="overview-tab">
              <div className="stats-cards">
                <div className="stat-card">
                  <div className="stat-value">{videoStats.totalVideos || 0}</div>
                  <div className="stat-label">Total Videos</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{videoStats.totalViews?.toLocaleString() || 0}</div>
                  <div className="stat-label">Total Views</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">
                    {Math.floor((videoStats.totalWatchTime || 0) / 60)} hrs
                  </div>
                  <div className="stat-label">Watch Time</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">
                    {Math.round((videoStats.averageEngagement || 0) * 100)}%
                  </div>
                  <div className="stat-label">Avg. Engagement</div>
                </div>
              </div>
              
              <div className="overview-sections">
                <div className="overview-section">
                  <h3>Storage Usage</h3>
                  <div className="storage-usage">
                    <div className="storage-bar">
                      <div 
                        className="storage-fill"
                        style={{ 
                          width: `${Math.min(100, (userProfile?.storageUsed['self-hosted'] / userProfile?.storageLimit[userProfile?.subscriptionTier]) * 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="storage-text">
                      {userProfile?.storageUsed['self-hosted']} GB / {userProfile?.storageLimit[userProfile?.subscriptionTier]} GB
                    </div>
                  </div>
                  <p className="storage-note">
                    {currentProvider === 'self-hosted' 
                      ? 'Self-hosted videos count towards your storage limit.' 
                      : `${currentProvider.charAt(0).toUpperCase() + currentProvider.slice(1)} videos don't count towards your storage limit.`}
                  </p>
                </div>
                
                <div className="overview-section">
                  <h3>Top Performing Videos</h3>
                  <div className="top-videos">
                    {videoStats.topVideos?.map((video, index) => (
                      <div key={index} className="top-video-item">
                        <div className="top-video-rank">{index + 1}</div>
                        <div className="top-video-title">{video.title}</div>
                        <div className="top-video-views">{video.views.toLocaleString()} views</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="migration-section">
                <h3>Migrate Videos</h3>
                <p>
                  Want to move your videos to a different provider? Use our migration assistant to easily transfer your content.
                </p>
                <div className="migration-options">
                  {currentProvider !== 'youtube' && (
                    <button 
                      className="migration-button youtube"
                      onClick={() => startMigration('youtube')}
                    >
                      Migrate to YouTube
                    </button>
                  )}
                  {currentProvider !== 'vimeo' && userProfile?.subscriptionTier !== 'basic' && (
                    <button 
                      className="migration-button vimeo"
                      onClick={() => startMigration('vimeo')}
                    >
                      Migrate to Vimeo
                    </button>
                  )}
                  {currentProvider !== 'wistia' && userProfile?.subscriptionTier === 'enterprise' && (
                    <button 
                      className="migration-button wistia"
                      onClick={() => startMigration('wistia')}
                    >
                      Migrate to Wistia
                    </button>
                  )}
                  {currentProvider !== 'self-hosted' && (
                    <button 
                      className="migration-button self-hosted"
                      onClick={() => startMigration('self-hosted')}
                    >
                      Migrate to Self-Hosted
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Videos Tab */}
          {activeTab === 'videos' && (
            <div className="videos-tab">
              <div className="videos-header">
                <h3>Your Videos</h3>
                <button className="add-video-button">
                  Upload New Video
                </button>
              </div>
              
              <div className="videos-list">
                <div className="videos-list-header">
                  <div className="video-col thumbnail">Thumbnail</div>
                  <div className="video-col title">Title</div>
                  <div className="video-col duration">Duration</div>
                  <div className="video-col views">Views</div>
                  <div className="video-col date">Date Added</div>
                  <div className="video-col actions">Actions</div>
                </div>
                
                <div className="videos-list-body">
                  {videos.map(video => (
                    <div key={video.id} className="video-item">
                      <div className="video-col thumbnail">
                        <img src={video.thumbnailUrl} alt={video.title} />
                      </div>
                      <div className="video-col title">
                        <div className="video-title">{video.title}</div>
                        <div className="video-description">{video.description}</div>
                      </div>
                      <div className="video-col duration">
                        {formatDuration(video.duration)}
                      </div>
                      <div className="video-col views">
                        {video.views.toLocaleString()}
                      </div>
                      <div className="video-col date">
                        {formatDate(video.createdAt)}
                      </div>
                      <div className="video-col actions">
                        <button className="video-action-button edit">Edit</button>
                        <button className="video-action-button delete">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {videos.length === 0 && !loading && (
                <div className="no-videos">
                  <p>You don't have any videos with this provider yet.</p>
                  <button className="add-video-button">
                    Upload Your First Video
                  </button>
                </div>
              )}
              
              {loading && (
                <div className="videos-loading">
                  <div className="spinner"></div>
                  <p>Loading videos...</p>
                </div>
              )}
            </div>
          )}
          
          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="analytics-tab">
              <div className="analytics-header">
                <h3>Video Analytics</h3>
                <div className="analytics-period-selector">
                  <button className="period-button active">Last 7 Days</button>
                  <button className="period-button">Last 30 Days</button>
                  <button className="period-button">Last 90 Days</button>
                  <button className="period-button">Custom</button>
                </div>
              </div>
              
              <div className="analytics-placeholder">
                <div className="analytics-message">
                  <h3>Analytics Dashboard</h3>
                  <p>
                    Detailed analytics are available for your videos. This would include charts, 
                    engagement metrics, and audience insights.
                  </p>
                  <p>
                    {currentProvider === 'youtube' && 'Basic analytics are available for YouTube videos.'}
                    {currentProvider === 'vimeo' && 'Advanced analytics are available for Vimeo videos.'}
                    {currentProvider === 'wistia' && 'Detailed engagement analytics are available for Wistia videos.'}
                    {currentProvider === 'self-hosted' && 'Analytics for self-hosted videos depend on your subscription tier.'}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="settings-tab">
              <div className="settings-section">
                <h3>Provider Settings</h3>
                <div className="settings-form">
                  <div className="form-group">
                    <label>Default Video Provider</label>
                    <select 
                      value={currentProvider}
                      onChange={(e) => handleProviderChange(e.target.value)}
                    >
                      <option value="youtube">YouTube</option>
                      {userProfile?.subscriptionTier !== 'basic' && (
                        <option value="vimeo">Vimeo</option>
                      )}
                      {userProfile?.subscriptionTier === 'enterprise' && (
                        <option value="wistia">Wistia</option>
                      )}
                      <option value="self-hosted">Self-Hosted</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Auto-Migration</label>
                    <select>
                      <option value="disabled">Disabled</option>
                      <option value="prompt">Prompt Before Migration</option>
                      <option value="automatic">Automatic Migration</option>
                    </select>
                    <p className="setting-description">
                      When upgrading your subscription, videos can be automatically migrated to the best available provider.
                    </p>
                  </div>
                  
                  <div className="form-group">
                    <label>Video Privacy</label>
                    <select>
                      <option value="public">Public</option>
                      <option value="unlisted">Unlisted</option>
                      <option value="private">Private</option>
                    </select>
                    <p className="setting-description">
                      Default privacy setting for new videos.
                    </p>
                  </div>
                  
                  <div className="form-group">
                    <label>Player Branding</label>
                    <select>
                      <option value="default">Default Provider Branding</option>
                      <option value="minimal">Minimal Branding</option>
                      <option value="custom">Custom Branding</option>
                    </select>
                    <p className="setting-description">
                      Customize how the video player appears to your students.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="settings-section">
                <h3>API Credentials</h3>
                <div className="api-credentials">
                  <div className="credential-item">
                    <div className="credential-label">YouTube API Key</div>
                    <div className="credential-value">••••••••••••••••</div>
                    <button className="credential-button">Update</button>
                  </div>
                  
                  {userProfile?.subscriptionTier !== 'basic' && (
                    <div className="credential-item">
                      <div className="credential-label">Vimeo Access Token</div>
                      <div className="credential-value">••••••••••••••••</div>
                      <button className="credential-button">Update</button>
                    </div>
                  )}
                  
                  {userProfile?.subscriptionTier === 'enterprise' && (
                    <div className="credential-item">
                      <div className="credential-label">Wistia API Key</div>
                      <div className="credential-value">••••••••••••••••</div>
                      <button className="credential-button">Update</button>
                    </div>
                  )}
                </div>
                <p className="settings-note">
                  API credentials are securely stored and used to manage your videos across different providers.
                </p>
              </div>
              
              <div className="settings-actions">
                <button className="save-settings-button">Save Settings</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoProviderManagement;
