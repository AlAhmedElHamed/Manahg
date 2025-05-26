import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import './VideoMigrationAssistant.css';

/**
 * Video Migration Assistant Component
 * 
 * Helps users migrate videos between different providers
 * with progress tracking and error handling.
 */
const VideoMigrationAssistant = ({
  sourceProvider,
  targetProvider,
  videos = [],
  onMigrationComplete,
  onCancel
}) => {
  const [migrationState, setMigrationState] = useState('initial'); // initial, analyzing, migrating, completed, failed
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState({
    total: 0,
    migrated: 0,
    failed: 0,
    skipped: 0
  });
  const [videoStatuses, setVideoStatuses] = useState([]);
  const [error, setError] = useState(null);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerInterval, setTimerInterval] = useState(null);

  // Initialize video statuses when videos prop changes
  useEffect(() => {
    if (videos.length > 0) {
      const initialStatuses = videos.map(video => ({
        id: video.id,
        title: video.title,
        status: 'pending', // pending, migrating, success, failed, skipped
        message: '',
        sourceUrl: video.videoUrl,
        targetUrl: '',
        progress: 0
      }));
      
      setVideoStatuses(initialStatuses);
      setResults({
        total: videos.length,
        migrated: 0,
        failed: 0,
        skipped: 0
      });
    }
  }, [videos]);

  // Start timer when migration begins
  useEffect(() => {
    if (migrationState === 'migrating') {
      const interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
      
      setTimerInterval(interval);
      
      return () => clearInterval(interval);
    } else if (migrationState !== 'migrating' && timerInterval) {
      clearInterval(timerInterval);
    }
  }, [migrationState, timerInterval]);

  // Analyze videos before migration
  const analyzeVideos = async () => {
    try {
      setMigrationState('analyzing');
      setError(null);
      
      // In a real implementation, this would call an API to analyze the videos
      // For now, we'll simulate the analysis
      await simulateAnalysis();
      
      // Calculate estimated time based on video count and average size
      // Assuming 1 minute per video as a rough estimate
      const estimatedMinutes = videos.length;
      setEstimatedTime(estimatedMinutes * 60); // Convert to seconds
      
      setMigrationState('ready');
    } catch (err) {
      console.error('Error analyzing videos:', err);
      setError('Failed to analyze videos: ' + err.message);
      setMigrationState('failed');
    }
  };

  // Simulate video analysis
  const simulateAnalysis = async () => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Update video statuses with analysis results
    const updatedStatuses = videoStatuses.map(video => {
      // Simulate some videos being incompatible
      const isCompatible = Math.random() > 0.1; // 10% chance of incompatibility
      
      return {
        ...video,
        status: isCompatible ? 'pending' : 'incompatible',
        message: isCompatible ? '' : 'Video format not supported by target provider'
      };
    });
    
    setVideoStatuses(updatedStatuses);
    
    // Update results
    const incompatibleCount = updatedStatuses.filter(v => v.status === 'incompatible').length;
    setResults(prev => ({
      ...prev,
      skipped: incompatibleCount
    }));
  };

  // Start migration process
  const startMigration = async () => {
    try {
      setMigrationState('migrating');
      setError(null);
      setProgress(0);
      setElapsedTime(0);
      
      // Process videos one by one
      for (let i = 0; i < videoStatuses.length; i++) {
        const video = videoStatuses[i];
        
        // Skip incompatible videos
        if (video.status === 'incompatible') {
          continue;
        }
        
        // Update current video status
        updateVideoStatus(video.id, 'migrating', 'Migration in progress...');
        
        try {
          // In a real implementation, this would call an API to migrate the video
          // For now, we'll simulate the migration
          await simulateVideoMigration(video, i);
          
          // Update video status to success
          updateVideoStatus(
            video.id, 
            'success', 
            'Migration completed successfully',
            `https://${targetProvider}.example.com/videos/${Math.random().toString(36).substring(7)}`
          );
          
          // Update results
          setResults(prev => ({
            ...prev,
            migrated: prev.migrated + 1
          }));
        } catch (err) {
          console.error(`Error migrating video ${video.id}:`, err);
          
          // Update video status to failed
          updateVideoStatus(video.id, 'failed', `Migration failed: ${err.message}`);
          
          // Update results
          setResults(prev => ({
            ...prev,
            failed: prev.failed + 1
          }));
        }
        
        // Update overall progress
        setProgress(Math.round(((i + 1) / videoStatuses.length) * 100));
      }
      
      setMigrationState('completed');
      
      // Call completion callback
      if (onMigrationComplete) {
        onMigrationComplete({
          sourceProvider,
          targetProvider,
          results: {
            ...results,
            migrated: results.migrated,
            failed: results.failed,
            skipped: results.skipped
          }
        });
      }
    } catch (err) {
      console.error('Error during migration:', err);
      setError('Migration process failed: ' + err.message);
      setMigrationState('failed');
    }
  };

  // Simulate migrating a single video
  const simulateVideoMigration = async (video, index) => {
    // Simulate network delay and processing time
    // Videos later in the list take longer to simulate progress updates
    const duration = 2000 + (index * 500);
    const steps = 10;
    const stepTime = duration / steps;
    
    for (let i = 1; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, stepTime));
      
      // Update progress for this video
      const updatedStatuses = [...videoStatuses];
      const videoIndex = updatedStatuses.findIndex(v => v.id === video.id);
      
      if (videoIndex !== -1) {
        updatedStatuses[videoIndex] = {
          ...updatedStatuses[videoIndex],
          progress: (i / steps) * 100
        };
        
        setVideoStatuses(updatedStatuses);
      }
    }
    
    // Simulate random failure
    if (Math.random() < 0.05) { // 5% chance of failure
      throw new Error('Random migration failure');
    }
  };

  // Update status for a specific video
  const updateVideoStatus = (videoId, status, message, targetUrl = '') => {
    setVideoStatuses(prev => {
      const updated = [...prev];
      const index = updated.findIndex(v => v.id === videoId);
      
      if (index !== -1) {
        updated[index] = {
          ...updated[index],
          status,
          message,
          targetUrl: targetUrl || updated[index].targetUrl
        };
      }
      
      return updated;
    });
  };

  // Format time in MM:SS format
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Render initial state
  if (migrationState === 'initial') {
    return (
      <div className="video-migration-assistant">
        <div className="migration-header">
          <h3>Video Migration Assistant</h3>
          <p className="migration-description">
            Migrate your videos from {sourceProvider} to {targetProvider}.
          </p>
        </div>
        
        <div className="migration-summary">
          <p>
            <strong>Source Provider:</strong> {sourceProvider}
          </p>
          <p>
            <strong>Target Provider:</strong> {targetProvider}
          </p>
          <p>
            <strong>Videos to Migrate:</strong> {videos.length}
          </p>
        </div>
        
        <div className="migration-actions">
          <button 
            className="analyze-button"
            onClick={analyzeVideos}
            disabled={videos.length === 0}
          >
            Analyze Videos
          </button>
          <button 
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Render analyzing state
  if (migrationState === 'analyzing') {
    return (
      <div className="video-migration-assistant">
        <div className="migration-header">
          <h3>Analyzing Videos</h3>
          <p className="migration-description">
            Checking compatibility with {targetProvider}...
          </p>
        </div>
        
        <div className="analyzing-indicator">
          <div className="spinner"></div>
          <p>Analyzing {videos.length} videos...</p>
        </div>
      </div>
    );
  }

  // Render ready state
  if (migrationState === 'ready') {
    return (
      <div className="video-migration-assistant">
        <div className="migration-header">
          <h3>Ready to Migrate</h3>
          <p className="migration-description">
            Analysis complete. Ready to migrate videos from {sourceProvider} to {targetProvider}.
          </p>
        </div>
        
        <div className="migration-summary">
          <p>
            <strong>Total Videos:</strong> {results.total}
          </p>
          <p>
            <strong>Compatible Videos:</strong> {results.total - results.skipped}
          </p>
          <p>
            <strong>Incompatible Videos:</strong> {results.skipped}
          </p>
          <p>
            <strong>Estimated Time:</strong> {Math.ceil(estimatedTime / 60)} minutes
          </p>
        </div>
        
        <div className="video-list">
          <h4>Videos to Migrate</h4>
          <div className="video-items">
            {videoStatuses.map(video => (
              <div 
                key={video.id}
                className={`video-item ${video.status}`}
              >
                <div className="video-title">{video.title}</div>
                <div className="video-status">{video.status === 'incompatible' ? 'Incompatible' : 'Ready'}</div>
                {video.message && (
                  <div className="video-message">{video.message}</div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="migration-actions">
          <button 
            className="start-button"
            onClick={startMigration}
            disabled={results.total === results.skipped}
          >
            Start Migration
          </button>
          <button 
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Render migrating state
  if (migrationState === 'migrating') {
    return (
      <div className="video-migration-assistant">
        <div className="migration-header">
          <h3>Migration in Progress</h3>
          <p className="migration-description">
            Migrating videos from {sourceProvider} to {targetProvider}...
          </p>
        </div>
        
        <div className="migration-progress">
          <div className="progress-bar">
            <div 
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="progress-text">
            {progress}% Complete
          </div>
        </div>
        
        <div className="migration-stats">
          <div className="stat">
            <span className="stat-label">Elapsed Time:</span>
            <span className="stat-value">{formatTime(elapsedTime)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Estimated Time Left:</span>
            <span className="stat-value">
              {progress > 0 
                ? formatTime(Math.max(0, Math.round((elapsedTime / progress) * (100 - progress))))
                : 'Calculating...'}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Migrated:</span>
            <span className="stat-value">{results.migrated} / {results.total - results.skipped}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Failed:</span>
            <span className="stat-value">{results.failed}</span>
          </div>
        </div>
        
        <div className="video-list">
          <h4>Migration Status</h4>
          <div className="video-items">
            {videoStatuses
              .filter(video => video.status !== 'incompatible')
              .map(video => (
                <div 
                  key={video.id}
                  className={`video-item ${video.status}`}
                >
                  <div className="video-title">{video.title}</div>
                  <div className="video-status">
                    {video.status === 'pending' && 'Pending'}
                    {video.status === 'migrating' && (
                      <div className="video-progress">
                        <div className="video-progress-bar">
                          <div 
                            className="video-progress-fill"
                            style={{ width: `${video.progress}%` }}
                          ></div>
                        </div>
                        <span>{Math.round(video.progress)}%</span>
                      </div>
                    )}
                    {video.status === 'success' && 'Completed'}
                    {video.status === 'failed' && 'Failed'}
                  </div>
                  {video.message && (
                    <div className="video-message">{video.message}</div>
                  )}
                </div>
              ))}
          </div>
        </div>
        
        <div className="migration-actions">
          <button 
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel Migration
          </button>
        </div>
      </div>
    );
  }

  // Render completed state
  if (migrationState === 'completed') {
    return (
      <div className="video-migration-assistant">
        <div className="migration-header">
          <h3>Migration Complete</h3>
          <p className="migration-description">
            Your videos have been migrated from {sourceProvider} to {targetProvider}.
          </p>
        </div>
        
        <div className="migration-summary">
          <div className="summary-stat">
            <div className="stat-value">{results.total}</div>
            <div className="stat-label">Total Videos</div>
          </div>
          <div className="summary-stat success">
            <div className="stat-value">{results.migrated}</div>
            <div className="stat-label">Successfully Migrated</div>
          </div>
          <div className="summary-stat failed">
            <div className="stat-value">{results.failed}</div>
            <div className="stat-label">Failed</div>
          </div>
          <div className="summary-stat skipped">
            <div className="stat-value">{results.skipped}</div>
            <div className="stat-label">Skipped</div>
          </div>
        </div>
        
        <div className="video-list">
          <h4>Migration Results</h4>
          <div className="video-items">
            {videoStatuses.map(video => (
              <div 
                key={video.id}
                className={`video-item ${video.status}`}
              >
                <div className="video-title">{video.title}</div>
                <div className="video-status">
                  {video.status === 'success' && 'Completed'}
                  {video.status === 'failed' && 'Failed'}
                  {video.status === 'incompatible' && 'Incompatible'}
                  {video.status === 'pending' && 'Skipped'}
                </div>
                {video.message && (
                  <div className="video-message">{video.message}</div>
                )}
                {video.targetUrl && (
                  <div className="video-url">
                    <a 
                      href={video.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Migrated Video
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="migration-actions">
          <button 
            className="done-button"
            onClick={onCancel}
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  // Render failed state
  if (migrationState === 'failed') {
    return (
      <div className="video-migration-assistant">
        <div className="migration-header">
          <h3>Migration Failed</h3>
          <p className="migration-description error">
            There was an error during the migration process.
          </p>
        </div>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <div className="migration-actions">
          <button 
            className="retry-button"
            onClick={analyzeVideos}
          >
            Retry
          </button>
          <button 
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Default fallback
  return (
    <div className="video-migration-assistant">
      <p>Something went wrong. Please try again.</p>
      <button onClick={onCancel}>Close</button>
    </div>
  );
};

VideoMigrationAssistant.propTypes = {
  sourceProvider: PropTypes.string.isRequired,
  targetProvider: PropTypes.string.isRequired,
  videos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      videoUrl: PropTypes.string.isRequired
    })
  ),
  onMigrationComplete: PropTypes.func,
  onCancel: PropTypes.func.isRequired
};

export default VideoMigrationAssistant;
