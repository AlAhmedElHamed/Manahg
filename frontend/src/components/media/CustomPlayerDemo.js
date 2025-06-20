import React, { useState } from 'react';
import UniversalVideoPlayer from './UniversalVideoPlayer';
import './CustomPlayerDemo.css';
 


/**
 * Demo component for custom branded video players
 */
const CustomPlayerDemo = () => {
  const [selectedProvider, setSelectedProvider] = useState('youtube');
  
  const videoData = mockData.CustomPlayerDemo_videoData;o video with CourseFunnels branding'
    }
  };
  
  return (
    <div className="custom-player-demo">
      <h1>Custom Branded Video Players</h1>
      
      <div className="provider-selector">
        <button 
          className={`provider-button ${selectedProvider === 'youtube' ? 'active' : ''}`}
          onClick={() => setSelectedProvider('youtube')}
        >
          YouTube Player
        </button>
        <button 
          className={`provider-button ${selectedProvider === 'vimeo' ? 'active' : ''}`}
          onClick={() => setSelectedProvider('vimeo')}
        >
          Vimeo Player
        </button>
      </div>
      
      <div className="player-container">
        <UniversalVideoPlayer
          videoData={videoData[selectedProvider]}
          showBranding={true}
          allowBookmarks={true}
          allowNotes={true}
          showControls={true}
          autoPlay={false}
          onProgress={(progress) => console.log('Progress:', progress)}
          onComplete={() => console.log('Video completed')}
        />
      </div>
      
      <div className="player-info">
        <h2>{videoData[selectedProvider].title}</h2>
        <p>{videoData[selectedProvider].description}</p>
        <div className="feature-list">
          <h3>Features Implemented:</h3>
          <ul>
            <li>Custom CourseFunnels branding overlay</li>
            <li>Responsive design that works on all screen sizes</li>
            <li>Brand logo and text display</li>
            <li>Automatic fade-in/fade-out of branding</li>
            <li>Interactive controls with branding visibility on hover</li>
            <li>Full player API integration</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CustomPlayerDemo;
