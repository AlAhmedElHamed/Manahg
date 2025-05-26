# CourseFunnels Video Tutorials

## Overview

This document outlines the video tutorial system implemented for CourseFunnels. The video tutorials provide visual step-by-step guidance for key workflows, helping users learn how to use the platform effectively.

## Video Tutorial Library

The video tutorial library is organized by user role and feature area:

### Instructor Tutorials

| Tutorial Title | Duration | Description | URL |
|---------------|----------|-------------|-----|
| Course Creation Basics | 8:24 | Complete walkthrough of creating your first course | `/tutorials/instructor/course-creation-basics.mp4` |
| Module and Lesson Management | 12:15 | How to organize course content effectively | `/tutorials/instructor/module-lesson-management.mp4` |
| Pricing and Access Control | 9:47 | Setting up pricing models and access restrictions | `/tutorials/instructor/pricing-access-control.mp4` |
| Creating Engaging Quizzes | 11:32 | Building assessments that enhance learning | `/tutorials/instructor/creating-quizzes.mp4` |
| Sales Funnel Setup | 15:18 | Creating effective marketing funnels for courses | `/tutorials/instructor/sales-funnel-setup.mp4` |
| Analytics for Instructors | 10:05 | Understanding student engagement and sales data | `/tutorials/instructor/analytics-instructors.mp4` |

### Student Tutorials

| Tutorial Title | Duration | Description | URL |
|---------------|----------|-------------|-----|
| Getting Started as a Student | 5:12 | Navigating the learning platform | `/tutorials/student/getting-started.mp4` |
| Course Enrollment Process | 4:36 | How to find and enroll in courses | `/tutorials/student/enrollment-process.mp4` |
| Tracking Your Progress | 6:21 | Using progress tracking features | `/tutorials/student/tracking-progress.mp4` |
| Taking Quizzes and Assessments | 7:45 | How to complete course assessments | `/tutorials/student/taking-assessments.mp4` |
| Interacting with Instructors | 5:53 | Using discussion forums and messaging | `/tutorials/student/instructor-interaction.mp4` |

### Admin Tutorials

| Tutorial Title | Duration | Description | URL |
|---------------|----------|-------------|-----|
| Admin Dashboard Overview | 14:27 | Navigating the admin interface | `/tutorials/admin/dashboard-overview.mp4` |
| User Management | 12:38 | Managing users and permissions | `/tutorials/admin/user-management.mp4` |
| Course Review Process | 9:15 | Reviewing and approving courses | `/tutorials/admin/course-review.mp4` |
| Platform Configuration | 16:42 | Configuring platform settings | `/tutorials/admin/platform-configuration.mp4` |
| Analytics and Reporting | 13:20 | Generating and interpreting reports | `/tutorials/admin/analytics-reporting.mp4` |

### Affiliate Tutorials

| Tutorial Title | Duration | Description | URL |
|---------------|----------|-------------|-----|
| Affiliate Program Basics | 7:35 | Getting started as an affiliate | `/tutorials/affiliate/program-basics.mp4` |
| Creating Tracking Links | 5:48 | Setting up and managing tracking links | `/tutorials/affiliate/tracking-links.mp4` |
| Promoting Courses | 11:23 | Effective strategies for course promotion | `/tutorials/affiliate/promoting-courses.mp4` |
| Commission Structure | 6:12 | Understanding how commissions work | `/tutorials/affiliate/commission-structure.mp4` |
| Affiliate Analytics | 8:45 | Tracking performance and earnings | `/tutorials/affiliate/affiliate-analytics.mp4` |

## Video Player Implementation

The video tutorial system uses a custom video player with the following features:

```jsx
// src/components/tutorials/VideoPlayer.js
import React, { useState, useRef, useEffect } from 'react';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';
import { useAnalytics } from '../../hooks/useAnalytics';

export const VideoPlayer = ({ 
  src, 
  title,
  poster,
  chapters = [],
  onComplete
}) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { trackEvent } = useAnalytics();
  
  // Track video progress
  useEffect(() => {
    const video = videoRef.current;
    
    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      
      // Track progress at 25%, 50%, 75%, and 100%
      const progress = Math.floor((video.currentTime / video.duration) * 100);
      if (progress === 25 || progress === 50 || progress === 75) {
        trackEvent('tutorial_progress', {
          title,
          progress: `${progress}%`,
          currentTime: video.currentTime
        });
      }
    };
    
    const handleDurationChange = () => {
      setDuration(video.duration);
    };
    
    const handleEnded = () => {
      setIsPlaying(false);
      trackEvent('tutorial_completed', { title });
      if (onComplete) onComplete();
    };
    
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('ended', handleEnded);
    
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('ended', handleEnded);
    };
  }, [title, onComplete, trackEvent]);
  
  // Play/pause control
  const togglePlay = () => {
    const video = videoRef.current;
    
    if (isPlaying) {
      video.pause();
      trackEvent('tutorial_paused', { 
        title, 
        currentTime: video.currentTime 
      });
    } else {
      video.play();
      trackEvent('tutorial_played', { 
        title, 
        currentTime: video.currentTime 
      });
    }
    
    setIsPlaying(!isPlaying);
  };
  
  // Seek to specific time
  const handleSeek = (e) => {
    const video = videoRef.current;
    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    
    video.currentTime = pos * video.duration;
    setCurrentTime(video.currentTime);
    
    trackEvent('tutorial_seeked', {
      title,
      fromTime: currentTime,
      toTime: video.currentTime
    });
  };
  
  // Format time (seconds to MM:SS)
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };
  
  // Jump to chapter
  const jumpToChapter = (time) => {
    const video = videoRef.current;
    video.currentTime = time;
    setCurrentTime(time);
    
    trackEvent('tutorial_chapter_selected', {
      title,
      chapterTime: time
    });
  };
  
  // Toggle fullscreen
  const toggleFullscreen = () => {
    const videoContainer = videoRef.current.parentElement;
    
    if (!isFullscreen) {
      if (videoContainer.requestFullscreen) {
        videoContainer.requestFullscreen();
      } else if (videoContainer.webkitRequestFullscreen) {
        videoContainer.webkitRequestFullscreen();
      } else if (videoContainer.msRequestFullscreen) {
        videoContainer.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
    
    setIsFullscreen(!isFullscreen);
  };
  
  // Update volume
  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    videoRef.current.volume = newVolume;
    setVolume(newVolume);
  };
  
  // Change playback rate
  const handlePlaybackRateChange = (rate) => {
    videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
    
    trackEvent('tutorial_speed_changed', {
      title,
      playbackRate: rate
    });
  };
  
  return (
    <div className="video-player">
      <div className="video-container">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          onClick={togglePlay}
        />
        
        <div className="video-controls">
          <button 
            className="play-pause-btn"
            onClick={togglePlay}
          >
            <Icon name={isPlaying ? 'pause' : 'play'} />
          </button>
          
          <div className="time-display">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>
          
          <div 
            className="progress-bar-container"
            onClick={handleSeek}
          >
            <ProgressBar 
              percent={(currentTime / duration) * 100}
              interactive={true}
            />
            
            {/* Chapter markers */}
            {chapters.map(chapter => (
              <div
                key={chapter.time}
                className="chapter-marker"
                style={{ left: `${(chapter.time / duration) * 100}%` }}
                title={chapter.title}
                onClick={() => jumpToChapter(chapter.time)}
              />
            ))}
          </div>
          
          <div className="volume-container">
            <Icon name={volume === 0 ? 'volume-mute' : 'volume-up'} />
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="volume-slider"
            />
          </div>
          
          <div className="playback-rate">
            <select 
              value={playbackRate}
              onChange={(e) => handlePlaybackRateChange(parseFloat(e.target.value))}
            >
              <option value="0.5">0.5x</option>
              <option value="1">1x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2x</option>
            </select>
          </div>
          
          <button 
            className="fullscreen-btn"
            onClick={toggleFullscreen}
          >
            <Icon name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'} />
          </button>
        </div>
      </div>
      
      {chapters.length > 0 && (
        <div className="video-chapters">
          <h3>Chapters</h3>
          <ul>
            {chapters.map(chapter => (
              <li 
                key={chapter.time}
                className={currentTime >= chapter.time ? 'active' : ''}
                onClick={() => jumpToChapter(chapter.time)}
              >
                <span className="chapter-time">{formatTime(chapter.time)}</span>
                <span className="chapter-title">{chapter.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
```

## Tutorial Page Implementation

The tutorial page displays the video along with related information:

```jsx
// src/pages/TutorialPage.js
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { VideoPlayer } from '../components/tutorials/VideoPlayer';
import { RelatedTutorials } from '../components/tutorials/RelatedTutorials';
import { TutorialTranscript } from '../components/tutorials/TutorialTranscript';
import { TutorialResources } from '../components/tutorials/TutorialResources';
import { TutorialFeedback } from '../components/tutorials/TutorialFeedback';
import { getTutorialById, getRelatedTutorials } from '../services/tutorialService';
import { useAnalytics } from '../hooks/useAnalytics';

export const TutorialPage = () => {
  const { tutorialId } = useParams();
  const [tutorial, setTutorial] = useState(null);
  const [relatedTutorials, setRelatedTutorials] = useState([]);
  const [activeTab, setActiveTab] = useState('transcript');
  const { trackEvent } = useAnalytics();
  
  useEffect(() => {
    const fetchTutorial = async () => {
      try {
        const data = await getTutorialById(tutorialId);
        setTutorial(data);
        
        // Track tutorial view
        trackEvent('tutorial_viewed', {
          tutorialId,
          title: data.title,
          category: data.category
        });
        
        // Fetch related tutorials
        const related = await getRelatedTutorials(tutorialId);
        setRelatedTutorials(related);
      } catch (error) {
        console.error('Error fetching tutorial:', error);
      }
    };
    
    fetchTutorial();
  }, [tutorialId, trackEvent]);
  
  if (!tutorial) {
    return <div className="loading">Loading tutorial...</div>;
  }
  
  return (
    <div className="tutorial-page">
      <div className="tutorial-header">
        <h1>{tutorial.title}</h1>
        <div className="tutorial-meta">
          <span className="tutorial-category">{tutorial.category}</span>
          <span className="tutorial-duration">{tutorial.duration}</span>
          <span className="tutorial-views">{tutorial.views} views</span>
        </div>
      </div>
      
      <div className="tutorial-main">
        <VideoPlayer
          src={tutorial.videoUrl}
          poster={tutorial.thumbnailUrl}
          title={tutorial.title}
          chapters={tutorial.chapters}
          onComplete={() => trackEvent('tutorial_completed', { tutorialId })}
        />
        
        <div className="tutorial-tabs">
          <div className="tab-buttons">
            <button
              className={activeTab === 'transcript' ? 'active' : ''}
              onClick={() => setActiveTab('transcript')}
            >
              Transcript
            </button>
            <button
              className={activeTab === 'resources' ? 'active' : ''}
              onClick={() => setActiveTab('resources')}
            >
              Resources
            </button>
          </div>
          
          <div className="tab-content">
            {activeTab === 'transcript' && (
              <TutorialTranscript transcript={tutorial.transcript} />
            )}
            
            {activeTab === 'resources' && (
              <TutorialResources resources={tutorial.resources} />
            )}
          </div>
        </div>
        
        <TutorialFeedback 
          tutorialId={tutorialId} 
          onFeedbackSubmit={(feedback) => {
            trackEvent('tutorial_feedback_submitted', {
              tutorialId,
              rating: feedback.rating,
              comments: feedback.comments
            });
          }}
        />
      </div>
      
      <div className="tutorial-sidebar">
        <RelatedTutorials tutorials={relatedTutorials} />
      </div>
    </div>
  );
};
```

## Tutorial Content Management

The tutorial content is managed through an admin interface:

```jsx
// src/pages/admin/TutorialManagementPage.js
import React, { useState, useEffect } from 'react';
import { 
  getTutorials, 
  createTutorial, 
  updateTutorial, 
  deleteTutorial 
} from '../../services/adminService';
import { TutorialForm } from '../../components/admin/TutorialForm';
import { TutorialList } from '../../components/admin/TutorialList';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export const TutorialManagementPage = () => {
  const [tutorials, setTutorials] = useState([]);
  const [selectedTutorial, setSelectedTutorial] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  useEffect(() => {
    const fetchTutorials = async () => {
      try {
        const data = await getTutorials();
        setTutorials(data);
      } catch (error) {
        console.error('Error fetching tutorials:', error);
      }
    };
    
    fetchTutorials();
  }, []);
  
  const handleCreateClick = () => {
    setSelectedTutorial(null);
    setIsFormOpen(true);
  };
  
  const handleEditClick = (tutorial) => {
    setSelectedTutorial(tutorial);
    setIsFormOpen(true);
  };
  
  const handleDeleteClick = (tutorial) => {
    setSelectedTutorial(tutorial);
    setIsDeleteDialogOpen(true);
  };
  
  const handleFormSubmit = async (formData) => {
    try {
      if (selectedTutorial) {
        // Update existing tutorial
        const updated = await updateTutorial(selectedTutorial.id, formData);
        setTutorials(tutorials.map(t => 
          t.id === updated.id ? updated : t
        ));
      } else {
        // Create new tutorial
        const created = await createTutorial(formData);
        setTutorials([...tutorials, created]);
      }
      
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error saving tutorial:', error);
    }
  };
  
  const handleDeleteConfirm = async () => {
    try {
      await deleteTutorial(selectedTutorial.id);
      setTutorials(tutorials.filter(t => t.id !== selectedTutorial.id));
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Error deleting tutorial:', error);
    }
  };
  
  return (
    <div className="tutorial-management">
      <div className="page-header">
        <h1>Tutorial Management</h1>
        <button 
          className="create-button"
          onClick={handleCreateClick}
        >
          Create Tutorial
        </button>
      </div>
      
      <TutorialList
        tutorials={tutorials}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
      />
      
      {isFormOpen && (
        <TutorialForm
          tutorial={selectedTutorial}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormOpen(false)}
        />
      )}
      
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Tutorial"
        message={`Are you sure you want to delete the tutorial "${selectedTutorial?.title}"?`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
};
```

## Tutorial Analytics

The system tracks user engagement with tutorials:

```javascript
// src/services/tutorialAnalyticsService.js
import { analyticsClient } from './analyticsClient';

export const getTutorialViewStats = async (tutorialId, dateRange) => {
  const response = await analyticsClient.query({
    metrics: ['views', 'unique_viewers', 'completion_rate', 'avg_watch_time'],
    dimensions: ['date'],
    filters: {
      tutorial_id: tutorialId,
      date: {
        from: dateRange.startDate,
        to: dateRange.endDate
      }
    }
  });
  
  return response.data;
};

export const getPopularTutorials = async (limit = 10) => {
  const response = await analyticsClient.query({
    metrics: ['views', 'unique_viewers', 'completion_rate'],
    dimensions: ['tutorial_id', 'tutorial_title', 'tutorial_category'],
    sort: [{ field: 'views', direction: 'desc' }],
    limit
  });
  
  return response.data;
};

export const getTutorialFeedbackSummary = async (tutorialId) => {
  const response = await analyticsClient.query({
    metrics: ['feedback_count', 'avg_rating'],
    dimensions: ['rating_value'],
    filters: {
      tutorial_id: tutorialId
    }
  });
  
  return response.data;
};

export const getTutorialDropoffPoints = async (tutorialId) => {
  const response = await analyticsClient.query({
    metrics: ['viewer_count'],
    dimensions: ['video_progress_percent'],
    filters: {
      tutorial_id: tutorialId
    },
    sort: [{ field: 'video_progress_percent', direction: 'asc' }]
  });
  
  return response.data;
};
```

## Integration with Learning Paths

Tutorials are integrated into learning paths for guided learning experiences:

```jsx
// src/components/learning/LearningPathItem.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export const LearningPathItem = ({ 
  item, 
  isCompleted, 
  isActive, 
  progress 
}) => {
  const renderItemContent = () => {
    switch (item.type) {
      case 'tutorial':
        return (
          <div className="learning-path-tutorial">
            <div className="tutorial-thumbnail">
              <img src={item.thumbnailUrl} alt={item.title} />
              <span className="duration">{item.duration}</span>
            </div>
            <div className="tutorial-info">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        );
        
      case 'article':
        return (
          <div className="learning-path-article">
            <Icon name="document" />
            <div className="article-info">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        );
        
      case 'quiz':
        return (
          <div className="learning-path-quiz">
            <Icon name="quiz" />
            <div className="quiz-info">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  const getItemUrl = () => {
    switch (item.type) {
      case 'tutorial':
        return `/tutorials/${item.id}`;
      case 'article':
        return `/knowledge/${item.id}`;
      case 'quiz':
        return `/quizzes/${item.id}`;
      default:
        return '#';
    }
  };
  
  return (
    <div 
      className={`learning-path-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
    >
      <Link to={getItemUrl()}>
        <div className="item-status">
          {isCompleted ? (
            <Icon name="check-circle" className="completed-icon" />
          ) : (
            <div className="item-number">{item.order}</div>
          )}
        </div>
        
        {renderItemContent()}
        
        {progress > 0 && progress < 100 && (
          <div className="item-progress">
            <ProgressBar percent={progress} />
            <span className="progress-text">{progress}% complete</span>
          </div>
        )}
      </Link>
    </div>
  );
};
```

## Mobile Support

The video tutorials are optimized for mobile devices:

1. **Responsive video player**: Adapts to different screen sizes
2. **Bandwidth detection**: Adjusts video quality based on connection
3. **Offline viewing**: Download tutorials for offline access
4. **Touch-optimized controls**: Larger buttons and gestures for mobile

## Accessibility Features

The video tutorial system includes accessibility features:

1. **Closed captions**: Synchronized text captions for videos
2. **Transcript**: Full text transcript of video content
3. **Keyboard navigation**: Control video player with keyboard
4. **Screen reader support**: ARIA labels and semantic markup
5. **Playback speed control**: Adjust video speed for better comprehension

## Best Practices for Tutorial Creation

Guidelines for creating effective video tutorials:

1. **Keep it concise**: Focus on one workflow or feature per tutorial
2. **Use clear narration**: Speak clearly and at a moderate pace
3. **Show and tell**: Demonstrate actions while explaining them
4. **Use callouts**: Highlight important elements on screen
5. **Include practice exercises**: Encourage active learning
6. **Provide downloadable resources**: Offer supplementary materials
7. **Update regularly**: Keep tutorials current with platform changes

## Conclusion

The video tutorial system provides a comprehensive learning resource for CourseFunnels users. By offering visual step-by-step guidance for key workflows, the tutorials help users quickly master the platform and achieve their goals.
