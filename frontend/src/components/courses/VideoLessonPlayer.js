import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import UniversalVideoPlayer from '../media/UniversalVideoPlayer';
import './VideoLessonPlayer.css';

/**
 * Video Lesson Player Component
 * 
 * This component displays a lesson with the UniversalVideoPlayer
 * and tracks student progress through the lesson.
 */
const VideoLessonPlayer = () => {
  const { courseId, lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({
    currentTime: 0,
    duration: 0,
    percent: 0,
    completed: false
  });
  const [videoData, setVideoData] = useState(null);

  // Fetch lesson data
  const fetchLesson = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`/api/courses/${courseId}/lessons/${lessonId}`);
      setLesson(response.data);
      
      // Process video data
      // In a real implementation, this would come from the enhanced lesson model
      // For now, we'll create a mock video object based on the videoUrl
      if (response.data.videoUrl) {
        processVideoUrl(response.data.videoUrl);
      } else if (response.data.video) {
        // If the enhanced lesson model is already being used
        setVideoData(response.data.video);
      } else {
        setError('No video found for this lesson');
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching lesson:', err);
      setError('Failed to load lesson');
      setLoading(false);
    }
  }, [courseId, lessonId]);

  // Process video URL to determine provider and extract video ID
  const processVideoUrl = (url) => {
    let provider = 'self-hosted';
    let videoId = '';
    
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      provider = 'youtube';
      
      if (url.includes('youtube.com/watch?v=')) {
        videoId = url.split('v=')[1];
        const ampersandPosition = videoId.indexOf('&');
        if (ampersandPosition !== -1) {
          videoId = videoId.substring(0, ampersandPosition);
        }
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1];
        const questionMarkPosition = videoId.indexOf('?');
        if (questionMarkPosition !== -1) {
          videoId = videoId.substring(0, questionMarkPosition);
        }
      }
    } else if (url.includes('vimeo.com')) {
      provider = 'vimeo';
      const vimeoRegex = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|)(\d+)(?:|\/\?)/;
      const match = url.match(vimeoRegex);
      if (match && match[1]) {
        videoId = match[1];
      }
    } else if (url.includes('wistia.com')) {
      provider = 'wistia';
      const wistiaRegex = /wistia\.com\/medias\/([a-zA-Z0-9]+)/;
      const match = url.match(wistiaRegex);
      if (match && match[1]) {
        videoId = match[1];
      }
    }
    
    setVideoData({
      provider,
      videoId,
      videoUrl: url,
      duration: 0 // This would be fetched from the API in a real implementation
    });
  };

  // Handle video progress updates
  const handleVideoProgress = (progressData) => {
    setProgress(prev => ({
      ...prev,
      currentTime: progressData.currentTime,
      duration: progressData.duration,
      percent: progressData.percent
    }));
    
    // Track progress on the server
    // In a real implementation, this would be throttled to avoid too many requests
    if (progressData.percent % 10 < 1) { // Track roughly every 10%
      trackProgress(progressData.currentTime, false);
    }
  };

  // Handle video completion
  const handleVideoComplete = () => {
    setProgress(prev => ({
      ...prev,
      completed: true
    }));
    
    // Track completion on the server
    trackProgress(progress.duration, true);
  };

  // Track progress on the server
  const trackProgress = async (currentTime, completed) => {
    try {
      await axios.post(`/api/courses/${courseId}/lessons/${lessonId}/progress`, {
        currentTime,
        completed,
        duration: progress.duration
      });
    } catch (err) {
      console.error('Error tracking progress:', err);
    }
  };

  // Load lesson on component mount
  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

  if (loading) {
    return (
      <div className="video-lesson-loading">
        <div className="spinner"></div>
        <p>Loading lesson...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-lesson-error">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={fetchLesson}>Retry</button>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="video-lesson-error">
        <h3>Lesson Not Found</h3>
        <p>The requested lesson could not be found.</p>
      </div>
    );
  }

  return (
    <div className="video-lesson-player">
      <div className="lesson-header">
        <h2>{lesson.title}</h2>
        {progress.duration > 0 && (
          <div className="lesson-progress">
            <div className="progress-bar">
              <div 
                className="progress-bar-fill"
                style={{ width: `${progress.percent}%` }}
              ></div>
            </div>
            <span className="progress-text">
              {progress.completed ? 'Completed' : `${Math.round(progress.percent)}% complete`}
            </span>
          </div>
        )}
      </div>
      
      <div className="lesson-video-container">
        {videoData ? (
          <UniversalVideoPlayer
            videoData={videoData}
            onProgress={handleVideoProgress}
            onComplete={handleVideoComplete}
            allowBookmarks={true}
            allowNotes={true}
          />
        ) : (
          <div className="no-video-message">
            <p>This lesson does not have a video.</p>
          </div>
        )}
      </div>
      
      <div className="lesson-content">
        <div 
          className="lesson-description"
          dangerouslySetInnerHTML={{ __html: lesson.content }}
        ></div>
        
        {lesson.attachments && lesson.attachments.length > 0 && (
          <div className="lesson-attachments">
            <h3>Attachments</h3>
            <ul className="attachments-list">
              {lesson.attachments.map((attachment, index) => (
                <li key={index} className="attachment-item">
                  <a 
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="attachment-link"
                  >
                    {attachment.name}
                  </a>
                  <span className="attachment-type">{attachment.type}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      <div className="lesson-navigation">
        <button className="nav-button prev-button">
          Previous Lesson
        </button>
        <button className="nav-button next-button">
          {progress.completed ? 'Next Lesson' : 'Mark as Complete'}
        </button>
      </div>
    </div>
  );
};

export default VideoLessonPlayer;
