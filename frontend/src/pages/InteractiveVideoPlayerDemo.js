import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import InteractiveVideoPlayer from '../components/media/InteractiveVideoPlayer';
import './InteractiveVideoPlayerDemo.css';

/**
 * Interactive Video Player Demo Page
 * 
 * Demonstrates the interactive video player with bookmarks and notes features.
 * Allows instructors to test the player with different video providers.
 */
const InteractiveVideoPlayerDemo = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [progress, setProgress] = useState(0);
  const [demoProvider, setDemoProvider] = useState('youtube');
  const [showFeatures, setShowFeatures] = useState({
    bookmarks: true,
    notes: true
  });

  // Fetch lesson data or use demo data
  useEffect(() => {
    const fetchLessonData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // In a real implementation, this would fetch from an API
        // For demo purposes, we'll use mock data
        if (lessonId) {
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock lesson data
          const mockLesson = await getMockLesson(lessonId);
          setLesson(mockLesson);
        } else {
          // Use demo video if no lessonId provided
          const demoLesson = getDemoLesson(demoProvider);
          setLesson(demoLesson);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching lesson:', err);
        setError('Failed to load video lesson');
        setLoading(false);
      }
    };
    
    fetchLessonData();
  }, [lessonId, demoProvider]);

  // Get mock lesson data
  const getMockLesson = async (id) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return mock lesson data
    return {
      id,
      title: `Lesson ${id}`,
      description: 'This is a sample lesson for demonstration purposes.',
      video: {
        provider: 'youtube',
        videoId: 'dQw4w9WgXcQ', // Sample YouTube video
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
        duration: 212
      }
    };
  };

  // Get demo lesson based on provider
  const getDemoLesson = (provider) => {
    const demoVideos = {
      youtube: {
        id: 'demo-youtube',
        title: 'YouTube Demo Video',
        description: 'This is a demo video from YouTube.',
        video: {
          provider: 'youtube',
          videoId: 'dQw4w9WgXcQ', // Sample YouTube video
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
          duration: 212
        }
      },
      vimeo: {
        id: 'demo-vimeo',
        title: 'Vimeo Demo Video',
        description: 'This is a demo video from Vimeo.',
        video: {
          provider: 'vimeo',
          videoId: '76979871', // Sample Vimeo video
          videoUrl: 'https://vimeo.com/76979871',
          thumbnailUrl: 'https://i.vimeocdn.com/video/452001751_1280x720.jpg',
          duration: 60
        }
      },
      wistia: {
        id: 'demo-wistia',
        title: 'Wistia Demo Video',
        description: 'This is a demo video from Wistia.',
        video: {
          provider: 'wistia',
          videoId: 'abcdef1234', // Replace with actual Wistia video ID
          videoUrl: 'https://wistia.com/medias/abcdef1234',
          thumbnailUrl: 'https://embed-ssl.wistia.com/deliveries/abcdef1234.jpg',
          duration: 180
        }
      },
      'self-hosted': {
        id: 'demo-self-hosted',
        title: 'Self-Hosted Demo Video',
        description: 'This is a demo self-hosted video.',
        video: {
          provider: 'self-hosted',
          videoId: 'sample-video',
          videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
          thumbnailUrl: 'https://sample-videos.com/img/Sample-jpg-image-500kb.jpg',
          duration: 10
        }
      }
    };
    
    return demoVideos[provider] || demoVideos.youtube;
  };

  // Handle progress update
  const handleProgressUpdate = (progressData) => {
    setProgress(progressData.percent);
  };

  // Handle video completion
  const handleVideoComplete = () => {
    console.log('Video completed!');
  };

  // Handle provider change
  const handleProviderChange = (provider) => {
    setDemoProvider(provider);
  };

  // Handle feature toggle
  const handleFeatureToggle = (feature) => {
    setShowFeatures(prev => ({
      ...prev,
      [feature]: !prev[feature]
    }));
  };

  // Render loading state
  if (loading) {
    return (
      <div className="interactive-video-demo loading">
        <div className="spinner"></div>
        <p>Loading video player...</p>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="interactive-video-demo error">
        <h2>Error</h2>
        <p className="error-message">{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="interactive-video-demo">
      <div className="demo-header">
        <h1>Interactive Video Player</h1>
        <p className="demo-description">
          Experience our enhanced video player with interactive features like bookmarks and notes.
        </p>
      </div>
      
      <div className="demo-controls">
        <div className="provider-selector">
          <label>Video Provider:</label>
          <div className="button-group">
            <button 
              className={demoProvider === 'youtube' ? 'active' : ''}
              onClick={() => handleProviderChange('youtube')}
            >
              YouTube
            </button>
            <button 
              className={demoProvider === 'vimeo' ? 'active' : ''}
              onClick={() => handleProviderChange('vimeo')}
            >
              Vimeo
            </button>
            <button 
              className={demoProvider === 'wistia' ? 'active' : ''}
              onClick={() => handleProviderChange('wistia')}
            >
              Wistia
            </button>
            <button 
              className={demoProvider === 'self-hosted' ? 'active' : ''}
              onClick={() => handleProviderChange('self-hosted')}
            >
              Self-Hosted
            </button>
          </div>
        </div>
        
        <div className="feature-toggles">
          <label>Features:</label>
          <div className="toggle-group">
            <label className="toggle">
              <input 
                type="checkbox" 
                checked={showFeatures.bookmarks}
                onChange={() => handleFeatureToggle('bookmarks')}
              />
              <span className="toggle-label">Bookmarks</span>
            </label>
            <label className="toggle">
              <input 
                type="checkbox" 
                checked={showFeatures.notes}
                onChange={() => handleFeatureToggle('notes')}
              />
              <span className="toggle-label">Notes</span>
            </label>
          </div>
        </div>
      </div>
      
      <div className="player-container">
        {lesson && (
          <InteractiveVideoPlayer
            lesson={lesson}
            onProgressUpdate={handleProgressUpdate}
            onComplete={handleVideoComplete}
            allowBookmarks={showFeatures.bookmarks}
            allowNotes={showFeatures.notes}
          />
        )}
      </div>
      
      <div className="demo-info">
        <div className="info-section">
          <h2>Interactive Features</h2>
          <div className="feature-cards">
            <div className="feature-card">
              <div className="feature-icon bookmark-icon">🔖</div>
              <h3>Bookmarks</h3>
              <p>
                Mark important moments in the video for quick reference later. 
                Click the bookmark icon in the player controls to add a bookmark at the current time.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon note-icon">📝</div>
              <h3>Notes</h3>
              <p>
                Add detailed notes at specific timestamps. 
                Click the note icon in the player controls to open the notes panel.
              </p>
            </div>
          </div>
        </div>
        
        <div className="info-section">
          <h2>How to Use</h2>
          <ol className="instructions-list">
            <li>Play the video and navigate to a point where you want to add a bookmark or note</li>
            <li>Click the bookmark or note icon in the player controls</li>
            <li>For bookmarks: Click "Add Bookmark" to mark the current timestamp</li>
            <li>For notes: Enter your note text and click "Add Note"</li>
            <li>Click on any bookmark or note marker in the progress bar to jump to that point</li>
            <li>Edit or delete your bookmarks and notes as needed</li>
          </ol>
        </div>
      </div>
      
      <div className="demo-footer">
        <button 
          className="back-button"
          onClick={() => navigate(-1)}
        >
          Back to Videos
        </button>
        <div className="progress-info">
          <div className="progress-label">Video Progress:</div>
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="progress-percentage">{Math.round(progress)}%</div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveVideoPlayerDemo;
