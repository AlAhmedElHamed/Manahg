import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FaPlay, FaPause, FaStop, FaDownload, FaEye, FaEdit, FaCog, FaImage, FaVideo, FaFileAlt, FaChartBar, FaShare, FaSave, FaUndo, FaRedo, FaExpand, FaCompress, FaVolumeUp, FaVolumeOff, FaClosedCaptioning } from 'react-icons/fa';
import './CoursePreviewGeneratorTool.css';

const CoursePreviewGeneratorTool = ({ courseId, onPreviewGenerated }) => {
  const { t } = useTranslation('coursePreview');
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [previewConfig, setPreviewConfig] = useState({
    duration: 60, // seconds
    quality: 'high',
    format: 'mp4',
    includeAudio: true,
    includeCaptions: false,
    watermark: true,
    transitions: true,
    introText: '',
    outroText: '',
    backgroundColor: '#ffffff',
    textColor: '#000000',
    accentColor: '#3b82f6'
  });
  const [selectedLessons, setSelectedLessons] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      // Mock API call - replace with actual API
      const mockCourse = {
        id: courseId,
        title: 'Advanced React Development',
        description: 'Master advanced React concepts and build professional applications',
        instructor: 'John Smith',
        thumbnail: '/api/placeholder/400/225',
        duration: '12 hours',
        lessons: [
          {
            id: 1,
            title: 'Introduction to Advanced React',
            duration: 480, // seconds
            type: 'video',
            thumbnail: '/api/placeholder/320/180',
            videoUrl: '/api/placeholder/video/lesson1.mp4',
            description: 'Overview of advanced React concepts'
          },
          {
            id: 2,
            title: 'State Management with Redux',
            duration: 720,
            type: 'video',
            thumbnail: '/api/placeholder/320/180',
            videoUrl: '/api/placeholder/video/lesson2.mp4',
            description: 'Deep dive into Redux state management'
          },
          {
            id: 3,
            title: 'Performance Optimization',
            duration: 600,
            type: 'video',
            thumbnail: '/api/placeholder/320/180',
            videoUrl: '/api/placeholder/video/lesson3.mp4',
            description: 'Techniques for optimizing React performance'
          },
          {
            id: 4,
            title: 'Testing React Applications',
            duration: 540,
            type: 'video',
            thumbnail: '/api/placeholder/320/180',
            videoUrl: '/api/placeholder/video/lesson4.mp4',
            description: 'Comprehensive testing strategies'
          },
          {
            id: 5,
            title: 'Deployment and Production',
            duration: 420,
            type: 'video',
            thumbnail: '/api/placeholder/320/180',
            videoUrl: '/api/placeholder/video/lesson5.mp4',
            description: 'Best practices for deployment'
          }
        ],
        category: 'Programming',
        level: 'Advanced',
        rating: 4.8,
        studentsCount: 1250
      };
      
      setCourse(mockCourse);
      setSelectedLessons(mockCourse.lessons.slice(0, 3).map(lesson => lesson.id));
    } catch (err) {
      setError('Failed to load course data');
    } finally {
      setLoading(false);
    }
  };

  const handleConfigChange = (key, value) => {
    setPreviewConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleLessonToggle = (lessonId) => {
    setSelectedLessons(prev => {
      if (prev.includes(lessonId)) {
        return prev.filter(id => id !== lessonId);
      } else {
        return [...prev, lessonId];
      }
    });
  };

  const generatePreview = async () => {
    try {
      setGenerating(true);
      setError(null);
      
      // Mock preview generation - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockPreviewData = {
        id: `preview_${Date.now()}`,
        url: '/api/placeholder/video/course-preview.mp4',
        thumbnail: '/api/placeholder/400/225',
        duration: previewConfig.duration,
        format: previewConfig.format,
        quality: previewConfig.quality,
        size: '15.2 MB',
        createdAt: new Date().toISOString(),
        config: previewConfig,
        selectedLessons: selectedLessons
      };
      
      setPreviewData(mockPreviewData);
      
      if (onPreviewGenerated) {
        onPreviewGenerated(mockPreviewData);
      }
    } catch (err) {
      setError('Failed to generate preview');
    } finally {
      setGenerating(false);
    }
  };

  const handleVideoPlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleVideoPause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleVideoStop = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const time = pos * duration;
    
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const downloadPreview = () => {
    if (previewData) {
      // Mock download - replace with actual download logic
      const link = document.createElement('a');
      link.href = previewData.url;
      link.download = `${course.title}-preview.${previewData.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getQualityOptions = () => [
    { value: 'low', label: t('quality.low', '480p') },
    { value: 'medium', label: t('quality.medium', '720p') },
    { value: 'high', label: t('quality.high', '1080p') },
    { value: 'ultra', label: t('quality.ultra', '4K') }
  ];

  const getFormatOptions = () => [
    { value: 'mp4', label: 'MP4' },
    { value: 'webm', label: 'WebM' },
    { value: 'mov', label: 'MOV' }
  ];

  if (loading) {
    return (
      <div className="course-preview-tool">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('loading', 'Loading course data...')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-preview-tool">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchCourseData} className="retry-btn">
            {t('common.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="course-preview-tool">
      <div className="tool-header">
        <h1>{t('title', 'Course Preview Generator')}</h1>
        <p>{t('subtitle', 'Create engaging previews for your course')}</p>
      </div>

      <div className="tool-content">
        <div className="course-info">
          <div className="course-thumbnail">
            <img src={course.thumbnail} alt={course.title} />
          </div>
          <div className="course-details">
            <h2>{course.title}</h2>
            <p className="course-description">{course.description}</p>
            <div className="course-meta">
              <span className="instructor">{t('instructor', 'Instructor')}: {course.instructor}</span>
              <span className="duration">{t('duration', 'Duration')}: {course.duration}</span>
              <span className="level">{t('level', 'Level')}: {course.level}</span>
            </div>
          </div>
        </div>

        <div className="preview-configuration">
          <div className="config-section">
            <h3>{t('config.basic', 'Basic Settings')}</h3>
            
            <div className="config-grid">
              <div className="config-item">
                <label>{t('config.duration', 'Preview Duration (seconds)')}</label>
                <input
                  type="range"
                  min="30"
                  max="180"
                  value={previewConfig.duration}
                  onChange={(e) => handleConfigChange('duration', parseInt(e.target.value))}
                  className="range-input"
                />
                <span className="range-value">{previewConfig.duration}s</span>
              </div>
              
              <div className="config-item">
                <label>{t('config.quality', 'Quality')}</label>
                <select
                  value={previewConfig.quality}
                  onChange={(e) => handleConfigChange('quality', e.target.value)}
                  className="config-select"
                >
                  {getQualityOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="config-item">
                <label>{t('config.format', 'Format')}</label>
                <select
                  value={previewConfig.format}
                  onChange={(e) => handleConfigChange('format', e.target.value)}
                  className="config-select"
                >
                  {getFormatOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="config-toggles">
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={previewConfig.includeAudio}
                  onChange={(e) => handleConfigChange('includeAudio', e.target.checked)}
                />
                <FaVolumeUp /> {t('config.includeAudio', 'Include Audio')}
              </label>
              
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={previewConfig.includeCaptions}
                  onChange={(e) => handleConfigChange('includeCaptions', e.target.checked)}
                />
                <FaClosedCaptioning /> {t('config.includeCaptions', 'Include Captions')}
              </label>
              
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={previewConfig.watermark}
                  onChange={(e) => handleConfigChange('watermark', e.target.checked)}
                />
                <FaImage /> {t('config.watermark', 'Add Watermark')}
              </label>
              
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={previewConfig.transitions}
                  onChange={(e) => handleConfigChange('transitions', e.target.checked)}
                />
                <FaVideo /> {t('config.transitions', 'Smooth Transitions')}
              </label>
            </div>
          </div>

          <div className="config-section">
            <h3>{t('config.customization', 'Customization')}</h3>
            
            <div className="config-grid">
              <div className="config-item">
                <label>{t('config.introText', 'Intro Text')}</label>
                <input
                  type="text"
                  value={previewConfig.introText}
                  onChange={(e) => handleConfigChange('introText', e.target.value)}
                  placeholder={t('config.introPlaceholder', 'Welcome to this course...')}
                  className="text-input"
                />
              </div>
              
              <div className="config-item">
                <label>{t('config.outroText', 'Outro Text')}</label>
                <input
                  type="text"
                  value={previewConfig.outroText}
                  onChange={(e) => handleConfigChange('outroText', e.target.value)}
                  placeholder={t('config.outroPlaceholder', 'Enroll now to continue...')}
                  className="text-input"
                />
              </div>
            </div>
            
            <div className="color-config">
              <div className="color-item">
                <label>{t('config.backgroundColor', 'Background Color')}</label>
                <input
                  type="color"
                  value={previewConfig.backgroundColor}
                  onChange={(e) => handleConfigChange('backgroundColor', e.target.value)}
                  className="color-input"
                />
              </div>
              
              <div className="color-item">
                <label>{t('config.textColor', 'Text Color')}</label>
                <input
                  type="color"
                  value={previewConfig.textColor}
                  onChange={(e) => handleConfigChange('textColor', e.target.value)}
                  className="color-input"
                />
              </div>
              
              <div className="color-item">
                <label>{t('config.accentColor', 'Accent Color')}</label>
                <input
                  type="color"
                  value={previewConfig.accentColor}
                  onChange={(e) => handleConfigChange('accentColor', e.target.value)}
                  className="color-input"
                />
              </div>
            </div>
          </div>

          <div className="config-section">
            <h3>{t('config.lessonSelection', 'Lesson Selection')}</h3>
            <p className="section-description">
              {t('config.lessonSelectionDesc', 'Choose which lessons to include in the preview')}
            </p>
            
            <div className="lesson-list">
              {course.lessons.map(lesson => (
                <div key={lesson.id} className="lesson-item">
                  <label className="lesson-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedLessons.includes(lesson.id)}
                      onChange={() => handleLessonToggle(lesson.id)}
                    />
                    <div className="lesson-info">
                      <img src={lesson.thumbnail} alt={lesson.title} className="lesson-thumbnail" />
                      <div className="lesson-details">
                        <h4>{lesson.title}</h4>
                        <p>{lesson.description}</p>
                        <span className="lesson-duration">{formatTime(lesson.duration)}</span>
                      </div>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="preview-actions">
          <button
            onClick={generatePreview}
            disabled={generating || selectedLessons.length === 0}
            className="generate-btn"
          >
            {generating ? (
              <>
                <div className="spinner small"></div>
                {t('generating', 'Generating Preview...')}
              </>
            ) : (
              <>
                <FaVideo /> {t('generatePreview', 'Generate Preview')}
              </>
            )}
          </button>
          
          {selectedLessons.length === 0 && (
            <p className="warning-text">
              {t('selectLessonsWarning', 'Please select at least one lesson to generate a preview')}
            </p>
          )}
        </div>

        {previewData && (
          <div className="preview-result">
            <h3>{t('previewResult', 'Generated Preview')}</h3>
            
            <div className="video-player">
              <video
                ref={videoRef}
                src={previewData.url}
                poster={previewData.thumbnail}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                className="preview-video"
              />
              
              <div className="video-controls">
                <div className="control-buttons">
                  <button
                    onClick={isPlaying ? handleVideoPause : handleVideoPlay}
                    className="control-btn"
                  >
                    {isPlaying ? <FaPause /> : <FaPlay />}
                  </button>
                  
                  <button onClick={handleVideoStop} className="control-btn">
                    <FaStop />
                  </button>
                  
                  <div className="time-display">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                </div>
                
                <div className="progress-bar" onClick={handleSeek}>
                  <div 
                    className="progress-fill"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  ></div>
                </div>
                
                <div className="volume-controls">
                  <button
                    onClick={() => handleVolumeChange(volume === 0 ? 1 : 0)}
                    className="control-btn"
                  >
                    {volume === 0 ? <FaVolumeOff /> : <FaVolumeUp />}
                  </button>
                  
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="volume-slider"
                  />
                  
                  <button
                    onClick={() => setShowCaptions(!showCaptions)}
                    className={`control-btn ${showCaptions ? 'active' : ''}`}
                  >
                    <FaClosedCaptioning />
                  </button>
                  
                  <button onClick={toggleFullscreen} className="control-btn">
                    {isFullscreen ? <FaCompress /> : <FaExpand />}
                  </button>
                </div>
              </div>
            </div>
            
            <div className="preview-info">
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">{t('duration', 'Duration')}:</span>
                  <span className="info-value">{formatTime(previewData.duration)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{t('format', 'Format')}:</span>
                  <span className="info-value">{previewData.format.toUpperCase()}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{t('quality', 'Quality')}:</span>
                  <span className="info-value">{previewData.quality}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{t('size', 'File Size')}:</span>
                  <span className="info-value">{previewData.size}</span>
                </div>
              </div>
              
              <div className="preview-actions-bottom">
                <button onClick={downloadPreview} className="download-btn">
                  <FaDownload /> {t('download', 'Download Preview')}
                </button>
                
                <button className="share-btn">
                  <FaShare /> {t('share', 'Share Preview')}
                </button>
                
                <button onClick={() => setPreviewData(null)} className="regenerate-btn">
                  <FaUndo /> {t('regenerate', 'Generate New Preview')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursePreviewGeneratorTool;