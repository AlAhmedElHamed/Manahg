import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { FaBookmark, FaStickyNote, FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaExpand } from 'react-icons/fa';
import UniversalVideoPlayer from './UniversalVideoPlayer';
import './InteractiveVideoPlayer.css';

/**
 * Interactive Video Player Component
 * 
 * Extends the UniversalVideoPlayer with interactive features:
 * - Bookmarks: Save specific timestamps for quick reference
 * - Notes: Add text notes at specific timestamps
 * - Timestamps in notes and bookmarks
 */
const InteractiveVideoPlayer = ({
  lesson,
  onProgressUpdate,
  autoPlay = false,
  startTime = 0,
  onComplete,
  showControls = true,
  allowBookmarks = true,
  allowNotes = true
}) => {
  // Video player reference
  const playerRef = useRef(null);
  
  // State for player
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentTime, setCurrentTime] = useState(startTime);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // State for interactive features
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [activePanel, setActivePanel] = useState(null); // 'bookmarks', 'notes', or null
  const [newNoteText, setNewNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  
  // Load saved bookmarks and notes
  useEffect(() => {
    if (lesson && lesson.id) {
      // In a real implementation, these would be loaded from an API
      // For now, we'll load from localStorage
      const savedBookmarks = localStorage.getItem(`bookmarks-${lesson.id}`);
      const savedNotes = localStorage.getItem(`notes-${lesson.id}`);
      
      if (savedBookmarks) {
        try {
          setBookmarks(JSON.parse(savedBookmarks));
        } catch (e) {
          console.error('Error parsing saved bookmarks:', e);
        }
      }
      
      if (savedNotes) {
        try {
          setNotes(JSON.parse(savedNotes));
        } catch (e) {
          console.error('Error parsing saved notes:', e);
        }
      }
    }
  }, [lesson]);
  
  // Save bookmarks and notes when they change
  useEffect(() => {
    if (lesson && lesson.id) {
      localStorage.setItem(`bookmarks-${lesson.id}`, JSON.stringify(bookmarks));
    }
  }, [bookmarks, lesson]);
  
  useEffect(() => {
    if (lesson && lesson.id) {
      localStorage.setItem(`notes-${lesson.id}`, JSON.stringify(notes));
    }
  }, [notes, lesson]);
  
  // Handle video time update
  const handleTimeUpdate = (time) => {
    setCurrentTime(time);
    
    if (onProgressUpdate) {
      onProgressUpdate({
        currentTime: time,
        duration: duration,
        percent: duration > 0 ? (time / duration) * 100 : 0
      });
    }
  };
  
  // Handle video duration change
  const handleDurationChange = (newDuration) => {
    setDuration(newDuration);
  };
  
  // Handle video end
  const handleVideoEnd = () => {
    if (onComplete) {
      onComplete();
    }
  };
  
  // Format time as MM:SS
  const formatTime = (timeInSeconds) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  
  // Add a bookmark at the current time
  const addBookmark = () => {
    const newBookmark = {
      id: Date.now(),
      time: currentTime,
      label: `Bookmark at ${formatTime(currentTime)}`
    };
    
    setBookmarks([...bookmarks, newBookmark]);
  };
  
  // Remove a bookmark
  const removeBookmark = (id) => {
    setBookmarks(bookmarks.filter(bookmark => bookmark.id !== id));
  };
  
  // Add a note at the current time
  const addNote = () => {
    if (!newNoteText.trim()) return;
    
    const newNote = {
      id: Date.now(),
      time: currentTime,
      text: newNoteText,
      createdAt: new Date().toISOString()
    };
    
    setNotes([...notes, newNote]);
    setNewNoteText('');
  };
  
  // Update a note
  const updateNote = (id, text) => {
    setNotes(notes.map(note => 
      note.id === id ? { ...note, text, updatedAt: new Date().toISOString() } : note
    ));
    setEditingNoteId(null);
  };
  
  // Remove a note
  const removeNote = (id) => {
    setNotes(notes.filter(note => note.id !== id));
  };
  
  // Seek to a specific time
  const seekTo = (time) => {
    if (playerRef.current) {
      playerRef.current.seekTo(time);
    }
  };
  
  // Toggle panel visibility
  const togglePanel = (panel) => {
    setActivePanel(activePanel === panel ? null : panel);
  };
  
  // Toggle fullscreen
  const toggleFullscreen = () => {
    const container = document.querySelector('.interactive-video-player');
    
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };
  
  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);
  
  return (
    <div className={`interactive-video-player ${isFullscreen ? 'fullscreen' : ''}`}>
      <div className="video-container">
        <UniversalVideoPlayer
          ref={playerRef}
          lesson={lesson}
          onTimeUpdate={handleTimeUpdate}
          onDurationChange={handleDurationChange}
          onEnded={handleVideoEnd}
          autoPlay={autoPlay}
          startTime={startTime}
          showControls={false} // We'll use our custom controls
        />
        
        {/* Custom Video Controls */}
        {showControls && (
          <div className="custom-controls">
            <div className="progress-bar">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${(currentTime / duration) * 100}%` }}
              ></div>
              
              {/* Bookmark markers */}
              {bookmarks.map(bookmark => (
                <div
                  key={bookmark.id}
                  className="bookmark-marker"
                  style={{ left: `${(bookmark.time / duration) * 100}%` }}
                  onClick={() => seekTo(bookmark.time)}
                  title={bookmark.label}
                ></div>
              ))}
              
              {/* Note markers */}
              {notes.map(note => (
                <div
                  key={note.id}
                  className="note-marker"
                  style={{ left: `${(note.time / duration) * 100}%` }}
                  onClick={() => seekTo(note.time)}
                  title={note.text.substring(0, 30) + (note.text.length > 30 ? '...' : '')}
                ></div>
              ))}
            </div>
            
            <div className="controls-row">
              <button 
                className="control-button play-pause"
                onClick={() => {
                  if (playerRef.current) {
                    playerRef.current.togglePlay();
                  }
                  setIsPlaying(!isPlaying);
                }}
              >
                {isPlaying ? <FaPause /> : <FaPlay />}
              </button>
              
              <div className="time-display">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
              
              <div className="volume-control">
                <button 
                  className="control-button volume"
                  onClick={() => {
                    if (playerRef.current) {
                      playerRef.current.toggleMute();
                    }
                    setIsMuted(!isMuted);
                  }}
                >
                  {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
                </button>
                
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => {
                    const newVolume = parseFloat(e.target.value);
                    setVolume(newVolume);
                    if (playerRef.current) {
                      playerRef.current.setVolume(newVolume);
                    }
                    if (newVolume === 0) {
                      setIsMuted(true);
                    } else if (isMuted) {
                      setIsMuted(false);
                    }
                  }}
                  className="volume-slider"
                />
              </div>
              
              <div className="interactive-controls">
                {allowBookmarks && (
                  <button 
                    className={`control-button bookmarks ${activePanel === 'bookmarks' ? 'active' : ''}`}
                    onClick={() => togglePanel('bookmarks')}
                    title="Bookmarks"
                  >
                    <FaBookmark />
                  </button>
                )}
                
                {allowNotes && (
                  <button 
                    className={`control-button notes ${activePanel === 'notes' ? 'active' : ''}`}
                    onClick={() => togglePanel('notes')}
                    title="Notes"
                  >
                    <FaStickyNote />
                  </button>
                )}
              </div>
              
              <button 
                className="control-button fullscreen"
                onClick={toggleFullscreen}
                title="Fullscreen"
              >
                <FaExpand />
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Interactive Panels */}
      {activePanel === 'bookmarks' && (
        <div className="interactive-panel bookmarks-panel">
          <div className="panel-header">
            <h3>Bookmarks</h3>
            <button 
              className="add-button"
              onClick={addBookmark}
              title="Add bookmark at current time"
            >
              + Add Bookmark
            </button>
          </div>
          
          <div className="panel-content">
            {bookmarks.length === 0 ? (
              <p className="empty-message">No bookmarks yet. Add one at your current position.</p>
            ) : (
              <ul className="bookmarks-list">
                {bookmarks
                  .sort((a, b) => a.time - b.time)
                  .map(bookmark => (
                    <li key={bookmark.id} className="bookmark-item">
                      <div 
                        className="bookmark-time"
                        onClick={() => seekTo(bookmark.time)}
                      >
                        {formatTime(bookmark.time)}
                      </div>
                      <div className="bookmark-label">
                        <input
                          type="text"
                          value={bookmark.label}
                          onChange={(e) => {
                            const updatedBookmarks = bookmarks.map(b => 
                              b.id === bookmark.id ? { ...b, label: e.target.value } : b
                            );
                            setBookmarks(updatedBookmarks);
                          }}
                        />
                      </div>
                      <button 
                        className="remove-button"
                        onClick={() => removeBookmark(bookmark.id)}
                        title="Remove bookmark"
                      >
                        &times;
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}
      
      {activePanel === 'notes' && (
        <div className="interactive-panel notes-panel">
          <div className="panel-header">
            <h3>Notes</h3>
          </div>
          
          <div className="panel-content">
            <div className="add-note">
              <textarea
                placeholder="Add a note at the current time..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
              ></textarea>
              <button 
                className="add-button"
                onClick={addNote}
                disabled={!newNoteText.trim()}
              >
                Add Note
              </button>
            </div>
            
            {notes.length === 0 ? (
              <p className="empty-message">No notes yet. Add one at your current position.</p>
            ) : (
              <ul className="notes-list">
                {notes
                  .sort((a, b) => a.time - b.time)
                  .map(note => (
                    <li key={note.id} className="note-item">
                      <div className="note-header">
                        <div 
                          className="note-time"
                          onClick={() => seekTo(note.time)}
                        >
                          {formatTime(note.time)}
                        </div>
                        <div className="note-actions">
                          {editingNoteId === note.id ? (
                            <>
                              <button 
                                className="save-button"
                                onClick={() => updateNote(note.id, newNoteText)}
                              >
                                Save
                              </button>
                              <button 
                                className="cancel-button"
                                onClick={() => {
                                  setEditingNoteId(null);
                                  setNewNoteText('');
                                }}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                className="edit-button"
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setNewNoteText(note.text);
                                }}
                              >
                                Edit
                              </button>
                              <button 
                                className="remove-button"
                                onClick={() => removeNote(note.id)}
                              >
                                Remove
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      
                      {editingNoteId === note.id ? (
                        <textarea
                          className="edit-note-textarea"
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                        ></textarea>
                      ) : (
                        <div className="note-text">{note.text}</div>
                      )}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

InteractiveVideoPlayer.propTypes = {
  lesson: PropTypes.object.isRequired,
  onProgressUpdate: PropTypes.func,
  autoPlay: PropTypes.bool,
  startTime: PropTypes.number,
  onComplete: PropTypes.func,
  showControls: PropTypes.bool,
  allowBookmarks: PropTypes.bool,
  allowNotes: PropTypes.bool
};

export default InteractiveVideoPlayer;
