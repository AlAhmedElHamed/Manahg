import React, { useState, useEffect } from 'react';
import UniversalVideoPlayer from './UniversalVideoPlayer';
import './SecureVideoDemo.css';

/**
 * Demo component for private/unlisted YouTube videos with secure access
 */
const SecureVideoDemo = () => {
  const [currentUser, setCurrentUser] = useState({
    id: 'user123',
    name: 'Demo User',
    role: 'student'
  });
  
  const [currentCourse, setCurrentCourse] = useState({
    id: 'course456',
    title: 'Advanced Video Course'
  });
  
  const [videoType, setVideoType] = useState('public');
  
  // Sample video data for different privacy types
  const videoData = {
    public: {
      provider: 'youtube',
      videoId: 'dQw4w9WgXcQ', // Sample public YouTube video
      title: 'Public YouTube Video',
      description: 'This is a sample public YouTube video that anyone can access',
      isPrivate: false,
      isUnlisted: false
    },
    unlisted: {
      provider: 'youtube',
      videoId: 'XYZ123', // Replace with actual unlisted video ID
      title: 'Unlisted YouTube Video',
      description: 'This is a sample unlisted YouTube video that requires secure access',
      isUnlisted: true,
      accessControl: {
        restrictedTo: ['tier1', 'tier2']
      }
    },
    private: {
      provider: 'youtube',
      videoId: 'ABC456', // Replace with actual private video ID
      title: 'Private YouTube Video',
      description: 'This is a sample private YouTube video that requires secure access',
      isPrivate: true,
      accessControl: {
        restrictedTo: ['tier1', 'tier2'],
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
      }
    }
  };
  
  return (
    <div className="secure-video-demo">
      <h1>Private/Unlisted YouTube Video Support</h1>
      
      <div className="demo-controls">
        <div className="video-type-selector">
          <h3>Select Video Type</h3>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="videoType"
                value="public"
                checked={videoType === 'public'}
                onChange={() => setVideoType('public')}
              />
              Public Video
            </label>
            <label>
              <input
                type="radio"
                name="videoType"
                value="unlisted"
                checked={videoType === 'unlisted'}
                onChange={() => setVideoType('unlisted')}
              />
              Unlisted Video
            </label>
            <label>
              <input
                type="radio"
                name="videoType"
                value="private"
                checked={videoType === 'private'}
                onChange={() => setVideoType('private')}
              />
              Private Video
            </label>
          </div>
        </div>
        
        <div className="user-info">
          <h3>Current User</h3>
          <p><strong>Name:</strong> {currentUser.name}</p>
          <p><strong>Role:</strong> {currentUser.role}</p>
          <p><strong>Course:</strong> {currentCourse.title}</p>
        </div>
      </div>
      
      <div className="video-container">
        <h2>{videoData[videoType].title}</h2>
        <div className="player-wrapper">
          <UniversalVideoPlayer
            videoData={videoData[videoType]}
            showBranding={true}
            allowBookmarks={true}
            allowNotes={true}
            showControls={true}
            autoPlay={false}
            userId={currentUser.id}
            courseId={currentCourse.id}
            onProgress={(progress) => console.log('Progress:', progress)}
            onComplete={() => console.log('Video completed')}
          />
        </div>
        <div className="video-info">
          <p className="description">{videoData[videoType].description}</p>
          <div className="access-info">
            <h3>Access Information</h3>
            {videoType === 'public' ? (
              <p>This video is public and accessible to anyone.</p>
            ) : (
              <>
                <p>This video is <strong>{videoType}</strong> and requires secure access.</p>
                <p>Restricted to subscription tiers: <strong>Tier 1, Tier 2</strong></p>
                {videoType === 'private' && (
                  <p>Access expires: <strong>{new Date(videoData.private.accessControl.expiresAt).toLocaleDateString()}</strong></p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      
      <div className="feature-explanation">
        <h2>Implemented Features</h2>
        <ul>
          <li>
            <strong>Secure Access Control:</strong> Private and unlisted videos are protected with token-based authentication
          </li>
          <li>
            <strong>Subscription-Based Restrictions:</strong> Videos can be restricted to specific subscription tiers
          </li>
          <li>
            <strong>Time-Limited Access:</strong> Access to private videos can be set to expire after a specific date
          </li>
          <li>
            <strong>Secure Embedding:</strong> Private videos are embedded through a secure proxy to prevent unauthorized access
          </li>
          <li>
            <strong>Token Caching:</strong> Access tokens are cached to improve performance and reduce API calls
          </li>
          <li>
            <strong>CourseFunnels Branding:</strong> All videos maintain consistent branding regardless of privacy settings
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SecureVideoDemo;
