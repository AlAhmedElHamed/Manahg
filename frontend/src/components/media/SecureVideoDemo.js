import React, { useState, useEffect } from 'react';
import UniversalVideoPlayer from './UniversalVideoPlayer';
import './SecureVideoDemo.css';


// Demo component for private/unlisted YouTube videos with secure access
function SecureVideoDemo() {
  const [accessToken, setAccessToken] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [videoType, setVideoType] = useState('public');
  
  // Get video data from mockData
  const videoData = mockData.SecureVideoDemo_videoData || {
    public: { id: 'dQw4w9WgXcQ', title: 'Public Video Example' },
    private: { id: 'xxxxxxxxxxx', title: 'Private Video Example' },
    unlisted: { id: 'xxxxxxxxxxx', title: 'Unlisted Video Example' }
  };
  
  // Generate a demo token that expires in 7 days
  const generateDemoToken = () => {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 7);
    return `demo-${Math.random().toString(36).substring(2, 10)}-${expiry.getTime()}`;
  };
  
  // Validate the token format and expiry
  const validateToken = (token) => {
    if (!token) return false;
    
    // Check if it's our demo token format
    const parts = token.split('-');
    if (parts.length !== 3 || parts[0] !== 'demo') return false;
    
    // Check if the token has expired
    const expiryTime = parseInt(parts[2], 10);
    const now = new Date().getTime();
    
    return !isNaN(expiryTime) && expiryTime > now;
  };
  
  // Handle token submission
  const handleTokenSubmit = (e) => {
    e.preventDefault();
    
    if (validateToken(tokenInput)) {
      setAccessToken(tokenInput);
      setIsTokenValid(true);
      setErrorMessage('');
      localStorage.setItem('secureVideoToken', tokenInput);
    } else {
      setIsTokenValid(false);
      setErrorMessage('Invalid or expired token');
    }
  };
  
  // Generate a new demo token
  const handleGenerateToken = () => {
    const newToken = generateDemoToken();
    setTokenInput(newToken);
  };
  
  // Change video type
  const handleVideoTypeChange = (type) => {
    setVideoType(type);
    
    // Reset token validation for private/unlisted videos
    if (type !== 'public') {
      const storedToken = localStorage.getItem('secureVideoToken');
      if (storedToken && validateToken(storedToken)) {
        setAccessToken(storedToken);
        setIsTokenValid(true);
      } else {
        setIsTokenValid(false);
        setShowTokenInput(true);
      }
    } else {
      setShowTokenInput(false);
    }
  };
  
  // Check for stored token on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem('secureVideoToken');
    if (storedToken && validateToken(storedToken)) {
      setAccessToken(storedToken);
      setIsTokenValid(true);
    }
  }, []);
  
  return (
    <div className="secure-video-demo">
      <h1>Private/Unlisted YouTube Video Support</h1>
      
      <div className="video-type-selector">
        <button 
          className={videoType === 'public' ? 'active' : ''} 
          onClick={() => handleVideoTypeChange('public')}
        >
          Public Video
        </button>
        <button 
          className={videoType === 'private' ? 'active' : ''} 
          onClick={() => handleVideoTypeChange('private')}
        >
          Private Video
        </button>
        <button 
          className={videoType === 'unlisted' ? 'active' : ''} 
          onClick={() => handleVideoTypeChange('unlisted')}
        >
          Unlisted Video
        </button>
      </div>
      
      {videoType !== 'public' && !isTokenValid && (
        <div className="token-access-container">
          <h2>Access Required</h2>
          <p>This {videoType} video requires an access token to view.</p>
          
          {showTokenInput ? (
            <form onSubmit={handleTokenSubmit} className="token-form">
              <div className="input-group">
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Enter your access token"
                />
                <button type="button" onClick={handleGenerateToken}>
                  Generate Demo Token
                </button>
              </div>
              <button type="submit">Submit Token</button>
              {errorMessage && <p className="error-message">{errorMessage}</p>}
            </form>
          ) : (
            <button onClick={() => setShowTokenInput(true)}>Enter Access Token</button>
          )}
        </div>
      )}
      
      {(videoType === 'public' || isTokenValid) && (
        <div className="video-container">
          <h2>{videoData[videoType]?.title || `${videoType.charAt(0).toUpperCase() + videoType.slice(1)} Video`}</h2>
          <UniversalVideoPlayer
            videoId={videoData[videoType]?.id || 'dQw4w9WgXcQ'}
            provider="youtube"
            accessToken={videoType !== 'public' ? accessToken : undefined}
          />
        </div>
      )}
    </div>
  );
}

export default SecureVideoDemo;
