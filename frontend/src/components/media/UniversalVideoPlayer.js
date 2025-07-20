import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import './UniversalVideoPlayer.css';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getLogoConfig } from '../../utils/logoUtils';
import VideoAccessManager from '../../services/VideoAccessManager';
 


/**
 * Universal Video Player Component
 * 
 * A provider-agnostic video player that supports YouTube, Vimeo, Wistia,
 * and self-hosted videos with a consistent interface and custom controls.
 */
const UniversalVideoPlayer = ({
  videoData,
  onProgress,
  onComplete,
  autoPlay = false,
  startTime = 0,
  allowBookmarks = true,
  allowNotes = true,
  showControls = true,
  width = '100%',
  height = '100%',
  className = '',
  showBranding = true,
  userId = null,
  courseId = null
}) => {
  // Get theme and language contexts
  const { theme } = useTheme();
  const { language } = useLanguage();
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [playerState, setPlayerState] = useState({
    isPlaying: autoPlay,
    currentTime: startTime,
    duration: videoData?.duration || 0,
    volume: 1,
    isMuted: false,
    isFullscreen: false
  });
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [currentNote, setCurrentNote] = useState('');
  const [accessVerified, setAccessVerified] = useState(false);
  const [secureEmbedUrl, setSecureEmbedUrl] = useState(null);
  
  const playerRef = useRef(null);
  const containerRef = useRef(null);
  const playerInstanceRef = useRef(null);
  const progressIntervalRef = useRef(null);
  
  // Load video data and initialize player
  useEffect(() => {
    if (!videoData) {
      setError('No video data provided');
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setAccessVerified(false);
    setSecureEmbedUrl(null);
    
    // Clean up previous interval if it exists
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    
    // Check if video has access control restrictions
    if (videoData.accessControl && videoData.accessControl.restrictedTo && 
        videoData.accessControl.restrictedTo.length > 0) {
      // Verify access before initializing player
      verifyVideoAccess();
    } else {
      // No access restrictions, initialize player directly
      initializePlayer();
    }
    
    // Load bookmarks and notes
    loadBookmarksAndNotes();
    
    // Clean up on unmount
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      destroyPlayer();
    };
  }, [videoData]);
  
  // Verify user access to video
  const verifyVideoAccess = async () => {
    try {
      if (!userId) {
        setError('Authentication required to access this video');
        setIsLoading(false);
        return;
      }
      
      const hasAccess = await VideoAccessManager.verifyAccess(
        videoData,
        userId,
        courseId
      );
      
      if (hasAccess) {
        setAccessVerified(true);
        
        // For YouTube private/unlisted videos, get secure embed URL
        if (videoData.provider === 'youtube' && 
            videoData.isPrivate || videoData.isUnlisted) {
          try {
            const embedUrl = await VideoAccessManager.getSecureYouTubeEmbedUrl(
              videoData.videoId,
              userId,
              courseId
            );
            setSecureEmbedUrl(embedUrl);
          } catch (err) {
            console.error('Error getting secure embed URL:', err);
            setError('Failed to get secure access to this video');
            setIsLoading(false);
            return;
          }
        }
        
        // Initialize player after access verification
        initializePlayer();
      } else {
        setError('You do not have access to this video');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Error verifying video access:', err);
      setError('Failed to verify video access');
      setIsLoading(false);
    }
  };
  
  // Initialize the appropriate player based on provider
  const initializePlayer = () => {
    if (!videoData || !videoData.provider) {
      setError('Invalid video data');
      setIsLoading(false);
      return;
    }
    
    try {
      switch (videoData.provider) {
        case 'youtube':
          initializeYouTubePlayer();
          break;
        case 'vimeo':
          initializeVimeoPlayer();
          break;
        case 'wistia':
          // Placeholder for Wistia implementation
          setError('Wistia player not yet implemented');
          setIsLoading(false);
          break;
        case 'self-hosted':
          initializeSelfHostedPlayer();
          break;
        default:
          setError(`Unsupported provider: ${videoData.provider}`);
          setIsLoading(false);
      }
    } catch (err) {
      console.error('Error initializing player:', err);
      setError(`Failed to initialize player: ${err.message}`);
      setIsLoading(false);
    }
  };
  
  // Initialize YouTube player
  const initializeYouTubePlayer = () => {
    // Check if YouTube API is loaded
    if (!window.YT) {
      // Load YouTube API
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      
      window.onYouTubeIframeAPIReady = () => {
        createYouTubePlayer();
      };
    } else {
      createYouTubePlayer();
    }
  };
  
  // Initialize Vimeo player
  const initializeVimeoPlayer = () => {
    // Check if Vimeo API is loaded
    if (!window.Vimeo) {
      // Load Vimeo API
      const script = document.createElement('script');
      script.src = 'https://player.vimeo.com/api/player.js';
      script.async = true;
      script.onload = () => {
        createVimeoPlayer();
      };
      document.body.appendChild(script);
    } else {
      createVimeoPlayer();
    }
  };
  
  // Create YouTube player instance
  const createYouTubePlayer = () => {
    if (!playerRef.current) return;
    
    // Destroy existing player if it exists
    if (playerInstanceRef.current) {
      destroyPlayer();
    }
    
    // Create a container for the player
    const playerContainer = document.createElement('div');
    playerContainer.className = 'youtube-player-container';
    playerRef.current.appendChild(playerContainer);
    
    // Check if we need to use secure embed for private/unlisted videos
    if (secureEmbedUrl) {
      // Create iframe for secure embed
      const iframe = document.createElement('iframe');
      iframe.src = secureEmbedUrl;
      iframe.width = '100%';
      iframe.height = '100%';
      iframe.frameBorder = '0';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      
      playerContainer.appendChild(iframe);
      playerInstanceRef.current = iframe;
      
      // Set loading to false since we can't track player state for secure embeds
      setIsLoading(false);
    } else {
      // Create standard YouTube player for public videos
      playerInstanceRef.current = new window.YT.Player(playerContainer, {
        videoId: videoData.videoId,
        width,
        height,
        playerVars: {
          autoplay: autoPlay ? 1 : 0,
          controls: showControls ? 1 : 0,
          start: startTime,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin
        },
        events: {
          onReady: onPlayerReady,
          onStateChange: onYouTubeStateChange,
          onError: (event) => {
            console.error('YouTube player error:', event.data);
            setError(`YouTube player error: ${event.data}`);
          }
        }
      });
    }
    
    // Add branding overlay if enabled
    if (showBranding) {
      addBrandingOverlay();
    }
  };
  
  // Create Vimeo player instance
  const createVimeoPlayer = () => {
    if (!playerRef.current) return;
    
    // Destroy existing player if it exists
    if (playerInstanceRef.current) {
      destroyPlayer();
    }
    
    // Create a container for the player
    const playerContainer = document.createElement('div');
    playerContainer.className = 'vimeo-player-container';
    playerRef.current.appendChild(playerContainer);
    
    // Create Vimeo player
    playerInstanceRef.current = new window.Vimeo.Player(playerContainer, {
      id: videoData.videoId,
      url: videoData.videoUrl,
      width,
      height,
      autoplay: autoPlay,
      loop: false,
      muted: false,
      background: false,
      controls: showControls,
      responsive: true,
      dnt: true,
      speed: true,
      title: false,
      byline: false,
      portrait: false,
      keyboard: true
    });
    
    // Add event listeners
    playerInstanceRef.current.on('loaded', () => {
      playerInstanceRef.current.getDuration().then(duration => {
        setPlayerState(prev => ({
          ...prev,
          duration
        }));
        setIsLoading(false);
      });
    });
    
    playerInstanceRef.current.on('play', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: true }));
    });
    
    playerInstanceRef.current.on('pause', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    });
    
    playerInstanceRef.current.on('timeupdate', data => {
      setPlayerState(prev => ({
        ...prev,
        currentTime: data.seconds
      }));
      
      // Call progress callback
      if (onProgress) {
        onProgress({
          currentTime: data.seconds,
          duration: data.duration,
          percent: (data.seconds / data.duration) * 100
        });
      }
    });
    
    playerInstanceRef.current.on('ended', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
      
      // Call complete callback
      if (onComplete) {
        onComplete();
      }
    });
    
    playerInstanceRef.current.on('error', error => {
      console.error('Vimeo player error:', error);
      setError(`Vimeo player error: ${error.message || 'Unknown error'}`);
    });
    
    // Start progress tracking interval
    progressIntervalRef.current = setInterval(() => {
      if (playerInstanceRef.current) {
        playerInstanceRef.current.getCurrentTime().then(currentTime => {
          setPlayerState(prev => ({
            ...prev,
            currentTime
          }));
        });
      }
    }, 1000);
    
    // Add branding overlay if enabled
    if (showBranding) {
      addBrandingOverlay();
    }
  };
  
  // Initialize self-hosted video player
  const initializeSelfHostedPlayer = () => {
    if (!playerRef.current) return;
    
    // Create video element
    const videoElement = document.createElement('video');
    videoElement.src = videoData.videoUrl;
    videoElement.controls = showControls;
    videoElement.autoplay = autoPlay;
    videoElement.width = width;
    videoElement.height = height;
    videoElement.currentTime = startTime;
    
    // Add event listeners
    videoElement.addEventListener('loadedmetadata', () => {
      setPlayerState(prev => ({
        ...prev,
        duration: videoElement.duration
      }));
      setIsLoading(false);
    });
    
    videoElement.addEventListener('play', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: true }));
    });
    
    videoElement.addEventListener('pause', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    });
    
    videoElement.addEventListener('timeupdate', () => {
      setPlayerState(prev => ({
        ...prev,
        currentTime: videoElement.currentTime
      }));
      
      // Call progress callback
      if (onProgress) {
        onProgress({
          currentTime: videoElement.currentTime,
          duration: videoElement.duration,
          percent: (videoElement.currentTime / videoElement.duration) * 100
        });
      }
    });
    
    videoElement.addEventListener('ended', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
      
      // Call complete callback
      if (onComplete) {
        onComplete();
      }
    });
    
    videoElement.addEventListener('error', (event) => {
      console.error('Video error:', event);
      setError('Failed to load video');
    });
    
    // Clear existing content and append video element
    if (playerRef.current) {
      playerRef.current.innerHTML = '';
      playerRef.current.appendChild(videoElement);
      playerInstanceRef.current = videoElement;
    }
    
    setIsLoading(false);
  };
  
  // YouTube player ready handler
  const onPlayerReady = (event) => {
    const player = event.target;
    
    // Update player state with video duration
    setPlayerState(prev => ({
      ...prev,
      duration: player.getDuration()
    }));
    
    // Start progress tracking interval
    progressIntervalRef.current = setInterval(() => {
      if (player && typeof player.getCurrentTime === 'function') {
        const currentTime = player.getCurrentTime();
        
        setPlayerState(prev => ({
          ...prev,
          currentTime,
          isPlaying: player.getPlayerState() === 1
        }));
        
        // Call progress callback
        if (onProgress) {
          onProgress({
            currentTime,
            duration: player.getDuration(),
            percent: (currentTime / player.getDuration()) * 100
          });
        }
      }
    }, 1000);
    
    setIsLoading(false);
  };
  
  // YouTube state change handler
  const onYouTubeStateChange = (event) => {
    // YouTube states: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
    const player = event.target;
    const playerState = player.getPlayerState();
    
    switch (playerState) {
      case 0: // ended
        setPlayerState(prev => ({ ...prev, isPlaying: false }));
        if (onComplete) {
          onComplete();
        }
        break;
      case 1: // playing
        setPlayerState(prev => ({ ...prev, isPlaying: true }));
        break;
      case 2: // paused
        setPlayerState(prev => ({ ...prev, isPlaying: false }));
        break;
      default:
        // Do nothing for other states
    }
  };
  
  // Add branding overlay to the player
  const addBrandingOverlay = () => {
    if (!playerRef.current) return;
    
    // Remove existing branding if any
    const existingBranding = playerRef.current.querySelector('.player-branding-overlay');
    if (existingBranding) {
      existingBranding.remove();
    }
    
    // Create branding overlay
    const brandingOverlay = document.createElement('div');
    brandingOverlay.className = 'player-branding-overlay';
    
    // Create logo container
    const logoContainer = document.createElement('div');
    logoContainer.className = 'branding-logo';
    
    // Create logo image with dynamic theme and language support
    const logoConfig = getLogoConfig(theme, language, 'Manahg');
    const logoImg = document.createElement('img');
    logoImg.src = logoConfig.url;
    logoImg.alt = logoConfig.alt;
    
    // Create branding text
    const brandingText = document.createElement('div');
    brandingText.className = 'branding-text';
    brandingText.textContent = 'Manahg';
    
    // Assemble branding elements
    logoContainer.appendChild(logoImg);
    brandingOverlay.appendChild(logoContainer);
    brandingOverlay.appendChild(brandingText);
    
    // Add branding overlay to player
    playerRef.current.appendChild(brandingOverlay);
    
    // Add event listener to hide branding on player interaction
    const hideTimeout = 3000; // 3 seconds
    let hideTimer;
    
    const showBranding = () => {
      brandingOverlay.style.opacity = '1';
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        brandingOverlay.style.opacity = '0';
      }, hideTimeout);
    };
    
    // Show branding initially
    showBranding();
    
    // Show branding on mouse movement
    playerRef.current.addEventListener('mousemove', showBranding);
    
    // Show branding on play/pause
    if (videoData.provider === 'youtube') {
      playerInstanceRef.current.addEventListener('onStateChange', showBranding);
    } else if (videoData.provider === 'vimeo') {
      playerInstanceRef.current.on('play', showBranding);
      playerInstanceRef.current.on('pause', showBranding);
    }
  };

  // Destroy player instance
  const destroyPlayer = () => {
    if (playerInstanceRef.current) {
      if (videoData.provider === 'youtube' && typeof playerInstanceRef.current.destroy === 'function') {
        playerInstanceRef.current.destroy();
      } else if (videoData.provider === 'vimeo' && typeof playerInstanceRef.current.destroy === 'function') {
        playerInstanceRef.current.destroy();
      }
      
      playerInstanceRef.current = null;
    }
    
    if (playerRef.current) {
      playerRef.current.innerHTML = '';
    }
  };
  
  // Load bookmarks and notes from API or local storage
  const loadBookmarksAndNotes = async () => {
    try {
      // In a real implementation, this would fetch from an API
      // For now, we'll use localStorage as a simple example
      const savedBookmarks = localStorage.getItem(`bookmarks-${videoData.videoId}`);
      const savedNotes = localStorage.getItem(`notes-${videoData.videoId}`);
      
      if (savedBookmarks) {
        setBookmarks(JSON.parse(savedBookmarks));
      }
      
      if (savedNotes) {
        setNotes(JSON.parse(savedNotes));
      }
    } catch (err) {
      console.error('Error loading bookmarks and notes:', err);
    }
  };
  
  // Save bookmarks to storage
  const saveBookmarks = (updatedBookmarks) => {
    try {
      localStorage.setItem(`bookmarks-${videoData.videoId}`, JSON.stringify(updatedBookmarks));
    } catch (err) {
      console.error('Error saving bookmarks:', err);
    }
  };
  
  // Save notes to storage
  const saveNotes = (updatedNotes) => {
    try {
      localStorage.setItem(`notes-${videoData.videoId}`, JSON.stringify(updatedNotes));
    } catch (err) {
      console.error('Error saving notes:', err);
    }
  };
  
  // Add bookmark at current time
  const addBookmark = () => {
    if (!allowBookmarks) return;
    
    // Format the current time as MM:SS
    const formatTimeToLabel = (seconds) => {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };
    
    const newBookmark = {
      id: Date.now(),
      time: playerState.currentTime,
      label: formatTimeToLabel(playerState.currentTime)
    };
    
    // Update bookmarks with the new one
    const updatedBookmarks = [...bookmarks, newBookmark];
    setBookmarks(updatedBookmarks);
    saveBookmarks(updatedBookmarks);
  };
  
  // Remove bookmark
  const removeBookmark = (bookmarkId) => {
    const updatedBookmarks = bookmarks.filter(bookmark => bookmark.id !== bookmarkId);
    setBookmarks(updatedBookmarks);
    saveBookmarks(updatedBookmarks);
  };
  
  // Add note at current time
  const addNote = () => {
    if (!currentNote.trim()) return;
    
    const newNote = {
      id: Date.now(),
      time: playerState.currentTime,
      text: currentNote,
      timestamp: formatTime(playerState.currentTime)
    };
    
    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
    setCurrentNote('');
    setShowNoteInput(false);
  };
  
  // Remove note
  const removeNote = (noteId) => {
    const updatedNotes = notes.filter(note => note.id !== noteId);
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
  };
  
  // Seek to specific time
  const seekTo = (time) => {
    if (playerInstanceRef.current) {
      if (videoData.provider === 'youtube' && typeof playerInstanceRef.current.seekTo === 'function') {
        playerInstanceRef.current.seekTo(time, true);
      } else if (videoData.provider === 'self-hosted') {
        playerInstanceRef.current.currentTime = time;
      }
    }
  };
  
  // Play/pause toggle
  const togglePlayPause = () => {
    if (!playerInstanceRef.current) return;
    
    if (videoData.provider === 'youtube') {
      if (playerState.isPlaying) {
        playerInstanceRef.current.pauseVideo();
      } else {
        playerInstanceRef.current.playVideo();
      }
    } else if (videoData.provider === 'self-hosted') {
      if (playerState.isPlaying) {
        playerInstanceRef.current.pause();
      } else {
        playerInstanceRef.current.play();
      }
    }
  };
  
  // Format time in MM:SS format
  const formatTime = (timeInSeconds) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  
  // Calculate progress bar width
  const getProgressWidth = () => {
    if (playerState.duration <= 0) return '0%';
    const percent = (playerState.currentTime / playerState.duration) * 100;
    return `${percent}%`;
  };
  
  // Handle progress bar click
  const handleProgressBarClick = (e) => {
    if (!playerInstanceRef.current || !containerRef.current) return;
    
    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    const newTime = clickPosition * playerState.duration;
    
    seekTo(newTime);
  };
  
  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };
  
  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setPlayerState(prev => ({
        ...prev,
        isFullscreen: !!document.fullscreenElement
      }));
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);
  
  return (
    <div 
      className={`universal-video-player ${className}`}
      ref={containerRef}
    >
      {isLoading && (
        <div className="video-loading">
          <div className="spinner"></div>
          <p>Loading video...</p>
        </div>
      )}
      
      {error && (
        <div className="video-error">
          <p>{error}</p>
          <button onClick={initializePlayer}>Retry</button>
        </div>
      )}
      
      <div className="video-container">
        <div ref={playerRef} className="video-player"></div>
        
        {/* Custom Controls */}
        {showControls && (
          <div className="video-controls">
            <div 
              className="progress-bar"
              onClick={handleProgressBarClick}
            >
              <div 
                className="progress-bar-fill"
                style={{ width: getProgressWidth() }}
              ></div>
              
              {/* Bookmarks on progress bar */}
              {allowBookmarks && bookmarks.map(bookmark => (
                <div
                  key={bookmark.id}
                  className="bookmark-marker"
                  style={{ 
                    left: `${(bookmark.time / playerState.duration) * 100}%` 
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    seekTo(bookmark.time);
                  }}
                  title={bookmark.label}
                ></div>
              ))}
            </div>
            
            <div className="controls-row">
              <button 
                className="control-button"
                onClick={togglePlayPause}
              >
                {playerState.isPlaying ? '❚❚' : '▶'}
              </button>
              
              <div className="time-display">
                {formatTime(playerState.currentTime)} / {formatTime(playerState.duration)}
              </div>
              
              {allowBookmarks && (
                <button 
                  className="control-button bookmark-button"
                  onClick={addBookmark}
                  title="Add bookmark"
                >
                  🔖
                </button>
              )}
              
              {allowNotes && (
                <button 
                  className="control-button note-button"
                  onClick={() => setShowNoteInput(!showNoteInput)}
                  title="Add note"
                >
                  📝
                </button>
              )}
              
              <button 
                className="control-button fullscreen-button"
                onClick={toggleFullscreen}
                title="Toggle fullscreen"
              >
                {playerState.isFullscreen ? '⤓' : '⤢'}
              </button>
            </div>
          </div>
        )}
        
        {/* Note input */}
        {showNoteInput && (
          <div className="note-input-container">
            <input
              type="text"
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              placeholder="Enter note..."
              className="note-input"
            />
            <button 
              className="note-save-button"
              onClick={addNote}
            >
              Save
            </button>
            <button 
              className="note-cancel-button"
              onClick={() => {
                setShowNoteInput(false);
                setCurrentNote('');
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
      
      {/* Bookmarks and Notes Sidebar */}
      {(allowBookmarks || allowNotes) && (bookmarks.length > 0 || notes.length > 0) && (
        <div className="video-sidebar">
          {bookmarks.length > 0 && (
            <div className="bookmarks-container">
              <h3>Bookmarks</h3>
              <ul className="bookmarks-list">
                {bookmarks.map(bookmark => (
                  <li key={bookmark.id} className="bookmark-item">
                    <button 
                      className="bookmark-jump"
                      onClick={() => seekTo(bookmark.time)}
                    >
                      {bookmark.label}
                    </button>
                    <button 
                      className="bookmark-remove"
                      onClick={() => removeBookmark(bookmark.id)}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {notes.length > 0 && (
            <div className="notes-container">
              <h3>Notes</h3>
              <ul className="notes-list">
                {notes.map(note => (
                  <li key={note.id} className="note-item">
                    <div className="note-header">
                      <button 
                        className="note-timestamp"
                        onClick={() => seekTo(note.time)}
                      >
                        {note.timestamp}
                      </button>
                      <button 
                        className="note-remove"
                        onClick={() => removeNote(note.id)}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="note-text">{note.text}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

UniversalVideoPlayer.propTypes = {
  videoData: PropTypes.shape({
    provider: PropTypes.string.isRequired,
    videoId: PropTypes.string,
    videoUrl: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    thumbnailUrl: PropTypes.string,
    duration: PropTypes.number,
    isPrivate: PropTypes.bool,
    isUnlisted: PropTypes.bool,
    accessControl: PropTypes.shape({
      restrictedTo: PropTypes.array,
      password: PropTypes.string,
      expiresAt: PropTypes.string
    })
  }).isRequired,
  onProgress: PropTypes.func,
  onComplete: PropTypes.func,
  autoPlay: PropTypes.bool,
  startTime: PropTypes.number,
  allowBookmarks: PropTypes.bool,
  allowNotes: PropTypes.bool,
  showControls: PropTypes.bool,
  width: PropTypes.string,
  height: PropTypes.string,
  className: PropTypes.string,
  showBranding: PropTypes.bool,
  userId: PropTypes.string,
  courseId: PropTypes.string
};

export default UniversalVideoPlayer;
