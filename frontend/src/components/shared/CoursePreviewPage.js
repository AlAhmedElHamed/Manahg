import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FaPlay, 
  FaPause, 
  FaVolumeUp, 
  FaVolumeMute, 
  FaExpand, 
  FaCompress,
  FaClock,
  FaUsers,
  FaStar,
  FaGraduationCap,
  FaCertificate,
  FaDownload,
  FaShare,
  FaHeart,
  FaRegHeart,
  FaChevronDown,
  FaChevronUp,
  FaCheckCircle,
  FaPlayCircle,
  FaLock,
  FaGlobe,
  FaCalendarAlt,
  FaLanguage,
  FaTag
} from 'react-icons/fa';
import './CoursePreviewPage.css';

const CoursePreviewPage = () => {
  const { t } = useTranslation();
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [expandedSections, setExpandedSections] = useState({});
  const [isFavorited, setIsFavorited] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [reviews, setReviews] = useState([]);
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Mock course data
  const mockCourse = {
    id: courseId || '1',
    title: 'Complete Web Development Bootcamp 2024',
    subtitle: 'Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB from scratch',
    description: 'This comprehensive course will take you from beginner to advanced web developer. You\'ll learn the latest technologies and best practices used in the industry today.',
    instructor: {
      name: 'John Smith',
      title: 'Senior Full Stack Developer',
      avatar: '/api/placeholder/60/60',
      rating: 4.8,
      students: 125000,
      courses: 15,
      bio: 'John is a senior full stack developer with over 10 years of experience in web development.'
    },
    thumbnail: '/api/placeholder/800/450',
    previewVideo: '/api/placeholder/video/preview.mp4',
    rating: 4.7,
    reviewCount: 8542,
    studentCount: 45230,
    duration: '42 hours',
    lessonsCount: 156,
    level: 'Beginner to Advanced',
    language: 'English',
    lastUpdated: '2024-01-15',
    price: {
      current: 89.99,
      original: 199.99,
      discount: 55
    },
    features: [
      '42 hours of on-demand video',
      '156 downloadable resources',
      'Full lifetime access',
      'Access on mobile and TV',
      'Certificate of completion',
      '30-day money-back guarantee'
    ],
    requirements: [
      'No programming experience needed',
      'A computer with internet connection',
      'Willingness to learn and practice'
    ],
    whatYouWillLearn: [
      'Build responsive websites using HTML5 and CSS3',
      'Master JavaScript fundamentals and ES6+ features',
      'Create dynamic web applications with React',
      'Build backend APIs with Node.js and Express',
      'Work with databases using MongoDB',
      'Deploy applications to production',
      'Understand version control with Git',
      'Learn modern development workflows'
    ],
    curriculum: [
      {
        id: 1,
        title: 'Introduction to Web Development',
        duration: '2 hours',
        lessons: [
          { id: 1, title: 'Course Introduction', duration: '5:30', isPreview: true },
          { id: 2, title: 'Setting Up Development Environment', duration: '15:45', isPreview: true },
          { id: 3, title: 'How the Web Works', duration: '12:20', isPreview: false },
          { id: 4, title: 'HTML Basics', duration: '25:15', isPreview: false }
        ]
      },
      {
        id: 2,
        title: 'HTML5 Fundamentals',
        duration: '6 hours',
        lessons: [
          { id: 5, title: 'HTML Document Structure', duration: '18:30', isPreview: false },
          { id: 6, title: 'Text Elements and Formatting', duration: '22:45', isPreview: false },
          { id: 7, title: 'Links and Navigation', duration: '16:20', isPreview: false },
          { id: 8, title: 'Images and Media', duration: '20:15', isPreview: false },
          { id: 9, title: 'Forms and Input Elements', duration: '35:30', isPreview: false },
          { id: 10, title: 'Semantic HTML5 Elements', duration: '28:45', isPreview: true }
        ]
      },
      {
        id: 3,
        title: 'CSS3 Styling and Layout',
        duration: '8 hours',
        lessons: [
          { id: 11, title: 'CSS Basics and Selectors', duration: '25:30', isPreview: false },
          { id: 12, title: 'Box Model and Layout', duration: '32:45', isPreview: false },
          { id: 13, title: 'Flexbox Layout', duration: '28:20', isPreview: false },
          { id: 14, title: 'CSS Grid System', duration: '35:15', isPreview: false },
          { id: 15, title: 'Responsive Design', duration: '40:30', isPreview: false },
          { id: 16, title: 'CSS Animations and Transitions', duration: '22:45', isPreview: false }
        ]
      }
    ],
    tags: ['Web Development', 'JavaScript', 'React', 'Node.js', 'HTML', 'CSS', 'MongoDB', 'Full Stack']
  };

  const mockReviews = [
    {
      id: 1,
      user: { name: 'Sarah Johnson', avatar: '/api/placeholder/40/40' },
      rating: 5,
      date: '2024-01-10',
      comment: 'Excellent course! Very comprehensive and well-structured. The instructor explains everything clearly.'
    },
    {
      id: 2,
      user: { name: 'Mike Chen', avatar: '/api/placeholder/40/40' },
      rating: 4,
      date: '2024-01-08',
      comment: 'Great content and practical examples. Helped me land my first web development job!'
    },
    {
      id: 3,
      user: { name: 'Emily Davis', avatar: '/api/placeholder/40/40' },
      rating: 5,
      date: '2024-01-05',
      comment: 'Best web development course I\'ve taken. The projects are really helpful for building a portfolio.'
    }
  ];

  useEffect(() => {
    // Simulate API call
    const fetchCourse = async () => {
      try {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setCourse(mockCourse);
        setReviews(mockReviews);
      } catch (err) {
        setError('Failed to load course data');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const handleEnroll = () => {
    setShowEnrollModal(true);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: course.title,
        text: course.subtitle,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      // Show toast notification
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar
        key={index}
        className={index < Math.floor(rating) ? 'star-filled' : 'star-empty'}
      />
    ));
  };

  const renderVideoPlayer = () => (
    <div className="video-player">
      <div className="video-container">
        <video
          className="preview-video"
          poster={course.thumbnail}
          controls={false}
        >
          <source src={course.previewVideo} type="video/mp4" />
        </video>
        
        <div className="video-overlay">
          <button 
            className="play-button"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
        </div>

        <div className="video-controls">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
          </div>
          
          <div className="controls-row">
            <div className="left-controls">
              <button onClick={() => setIsPlaying(!isPlaying)}>
                {isPlaying ? <FaPause /> : <FaPlay />}
              </button>
              <button onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="volume-slider"
              />
              <span className="time-display">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <div className="right-controls">
              <button onClick={() => setIsFullscreen(!isFullscreen)}>
                {isFullscreen ? <FaCompress /> : <FaExpand />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="course-preview-page loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('Loading course...')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-preview-page error">
        <div className="error-message">
          <h2>{t('Error')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('Try Again')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="course-preview-page">
      <div className="course-header">
        <div className="container">
          <div className="header-content">
            <div className="course-info">
              <div className="breadcrumb">
                <span onClick={() => navigate('/')}>{t('Home')}</span>
                <span>/</span>
                <span onClick={() => navigate('/courses')}>{t('Courses')}</span>
                <span>/</span>
                <span>{course.title}</span>
              </div>
              
              <h1 className="course-title">{course.title}</h1>
              <p className="course-subtitle">{course.subtitle}</p>
              
              <div className="course-meta">
                <div className="rating">
                  <span className="rating-score">{course.rating}</span>
                  <div className="stars">
                    {renderStars(course.rating)}
                  </div>
                  <span className="review-count">({course.reviewCount.toLocaleString()} {t('reviews')})</span>
                </div>
                
                <div className="meta-items">
                  <div className="meta-item">
                    <FaUsers />
                    <span>{course.studentCount.toLocaleString()} {t('students')}</span>
                  </div>
                  <div className="meta-item">
                    <FaClock />
                    <span>{course.duration}</span>
                  </div>
                  <div className="meta-item">
                    <FaGraduationCap />
                    <span>{course.level}</span>
                  </div>
                  <div className="meta-item">
                    <FaLanguage />
                    <span>{course.language}</span>
                  </div>
                  <div className="meta-item">
                    <FaCalendarAlt />
                    <span>{t('Last updated')} {new Date(course.lastUpdated).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="instructor-info">
                <img src={course.instructor.avatar} alt={course.instructor.name} />
                <div>
                  <p className="instructor-name">{course.instructor.name}</p>
                  <p className="instructor-title">{course.instructor.title}</p>
                </div>
              </div>
            </div>
            
            <div className="course-preview">
              {renderVideoPlayer()}
              
              <div className="preview-actions">
                <button 
                  className="btn-favorite"
                  onClick={() => setIsFavorited(!isFavorited)}
                >
                  {isFavorited ? <FaHeart /> : <FaRegHeart />}
                </button>
                <button className="btn-share" onClick={handleShare}>
                  <FaShare />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="course-content">
        <div className="container">
          <div className="content-layout">
            <div className="main-content">
              <div className="content-tabs">
                <button 
                  className={`tab ${selectedTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setSelectedTab('overview')}
                >
                  {t('Overview')}
                </button>
                <button 
                  className={`tab ${selectedTab === 'curriculum' ? 'active' : ''}`}
                  onClick={() => setSelectedTab('curriculum')}
                >
                  {t('Curriculum')}
                </button>
                <button 
                  className={`tab ${selectedTab === 'instructor' ? 'active' : ''}`}
                  onClick={() => setSelectedTab('instructor')}
                >
                  {t('Instructor')}
                </button>
                <button 
                  className={`tab ${selectedTab === 'reviews' ? 'active' : ''}`}
                  onClick={() => setSelectedTab('reviews')}
                >
                  {t('Reviews')}
                </button>
              </div>

              <div className="tab-content">
                {selectedTab === 'overview' && (
                  <div className="overview-content">
                    <section className="what-you-learn">
                      <h3>{t('What you\'ll learn')}</h3>
                      <div className="learning-objectives">
                        {course.whatYouWillLearn.map((item, index) => (
                          <div key={index} className="objective-item">
                            <FaCheckCircle />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="course-description">
                      <h3>{t('Course Description')}</h3>
                      <p>{course.description}</p>
                    </section>

                    <section className="requirements">
                      <h3>{t('Requirements')}</h3>
                      <ul>
                        {course.requirements.map((req, index) => (
                          <li key={index}>{req}</li>
                        ))}
                      </ul>
                    </section>

                    <section className="course-tags">
                      <h3>{t('Tags')}</h3>
                      <div className="tags">
                        {course.tags.map((tag, index) => (
                          <span key={index} className="tag">
                            <FaTag />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </section>
                  </div>
                )}

                {selectedTab === 'curriculum' && (
                  <div className="curriculum-content">
                    <div className="curriculum-header">
                      <h3>{t('Course Curriculum')}</h3>
                      <p>{course.lessonsCount} {t('lessons')} • {course.duration}</p>
                    </div>
                    
                    <div className="curriculum-sections">
                      {course.curriculum.map((section) => (
                        <div key={section.id} className="curriculum-section">
                          <div 
                            className="section-header"
                            onClick={() => toggleSection(section.id)}
                          >
                            <div className="section-info">
                              <h4>{section.title}</h4>
                              <span className="section-meta">
                                {section.lessons.length} {t('lessons')} • {section.duration}
                              </span>
                            </div>
                            <button className="expand-btn">
                              {expandedSections[section.id] ? <FaChevronUp /> : <FaChevronDown />}
                            </button>
                          </div>
                          
                          {expandedSections[section.id] && (
                            <div className="section-lessons">
                              {section.lessons.map((lesson) => (
                                <div key={lesson.id} className="lesson-item">
                                  <div className="lesson-icon">
                                    {lesson.isPreview ? <FaPlayCircle /> : <FaLock />}
                                  </div>
                                  <div className="lesson-info">
                                    <span className="lesson-title">{lesson.title}</span>
                                    <span className="lesson-duration">{lesson.duration}</span>
                                  </div>
                                  {lesson.isPreview && (
                                    <button className="preview-btn">
                                      {t('Preview')}
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTab === 'instructor' && (
                  <div className="instructor-content">
                    <div className="instructor-profile">
                      <img src={course.instructor.avatar} alt={course.instructor.name} />
                      <div className="instructor-details">
                        <h3>{course.instructor.name}</h3>
                        <p className="instructor-title">{course.instructor.title}</p>
                        
                        <div className="instructor-stats">
                          <div className="stat">
                            <FaStar />
                            <span>{course.instructor.rating} {t('Instructor Rating')}</span>
                          </div>
                          <div className="stat">
                            <FaUsers />
                            <span>{course.instructor.students.toLocaleString()} {t('Students')}</span>
                          </div>
                          <div className="stat">
                            <FaPlayCircle />
                            <span>{course.instructor.courses} {t('Courses')}</span>
                          </div>
                        </div>
                        
                        <p className="instructor-bio">{course.instructor.bio}</p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedTab === 'reviews' && (
                  <div className="reviews-content">
                    <div className="reviews-header">
                      <h3>{t('Student Reviews')}</h3>
                      <div className="rating-summary">
                        <div className="overall-rating">
                          <span className="rating-score">{course.rating}</span>
                          <div className="stars">
                            {renderStars(course.rating)}
                          </div>
                        </div>
                        <span className="review-count">
                          {course.reviewCount.toLocaleString()} {t('reviews')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="reviews-list">
                      {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review) => (
                        <div key={review.id} className="review-item">
                          <div className="review-header">
                            <img src={review.user.avatar} alt={review.user.name} />
                            <div className="review-meta">
                              <h4>{review.user.name}</h4>
                              <div className="review-rating">
                                {renderStars(review.rating)}
                              </div>
                              <span className="review-date">
                                {new Date(review.date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <p className="review-comment">{review.comment}</p>
                        </div>
                      ))}
                      
                      {reviews.length > 3 && (
                        <button 
                          className="show-more-reviews"
                          onClick={() => setShowAllReviews(!showAllReviews)}
                        >
                          {showAllReviews ? t('Show Less') : t('Show More Reviews')}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="sidebar">
              <div className="enrollment-card">
                <div className="price-section">
                  <div className="current-price">${course.price.current}</div>
                  <div className="original-price">${course.price.original}</div>
                  <div className="discount">{course.price.discount}% {t('off')}</div>
                </div>
                
                <button className="enroll-btn" onClick={handleEnroll}>
                  {t('Enroll Now')}
                </button>
                
                <div className="money-back-guarantee">
                  <p>{t('30-day money-back guarantee')}</p>
                </div>
                
                <div className="course-includes">
                  <h4>{t('This course includes:')}</h4>
                  <ul>
                    {course.features.map((feature, index) => (
                      <li key={index}>
                        <FaCheckCircle />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEnrollModal && (
        <div className="modal-overlay" onClick={() => setShowEnrollModal(false)}>
          <div className="enrollment-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('Enroll in Course')}</h3>
              <button 
                className="close-btn"
                onClick={() => setShowEnrollModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-content">
              <div className="course-summary">
                <img src={course.thumbnail} alt={course.title} />
                <div>
                  <h4>{course.title}</h4>
                  <p className="price">${course.price.current}</p>
                </div>
              </div>
              
              <div className="enrollment-options">
                <button className="btn-primary full-width">
                  {t('Enroll Now')}
                </button>
                <button className="btn-secondary full-width">
                  {t('Add to Cart')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursePreviewPage;