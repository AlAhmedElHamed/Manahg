import React, { useState, useEffect } from 'react';
import { 
  FaGraduationCap, FaSearch, FaFilter, FaSort, FaCheck, FaTimes,
  FaUsers, FaClock, FaStar, FaChartLine, FaLock, FaUnlock,
  FaPlay, FaPause, FaBookmark, FaTag, FaArrowRight, FaPlus
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './CourseIntegrationPanel.css';

const CourseIntegrationPanel = ({ 
  onCourseSelect, 
  selectedCourses = [], 
  userProgress = {},
  userEnrollments = [],
  onClose 
}) => {
  const { t } = useTranslation('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [showPrerequisites, setShowPrerequisites] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // State for courses from API
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Mock course data with enhanced metadata (fallback)
  const [mockCourses] = useState([
    {
      id: 'react-fundamentals',
      title: 'React Fundamentals',
      description: 'Learn the basics of React including components, props, and state management.',
      category: 'frontend',
      level: 'beginner',
      duration: 120, // minutes
      price: 99,
      originalPrice: 149,
      rating: 4.8,
      enrollments: 15420,
      instructor: {
        name: 'Sarah Johnson',
        avatar: '/avatars/sarah.jpg',
        rating: 4.9,
        courses: 12
      },
      prerequisites: [],
      learningPath: 'frontend-development',
      tags: ['react', 'javascript', 'frontend', 'beginner'],
      thumbnail: '/thumbnails/react-fundamentals.jpg',
      status: 'published',
      lastUpdated: '2024-01-15',
      completionRate: 0.87,
      satisfactionScore: 4.7,
      certificateAvailable: true,
      skills: ['React Components', 'JSX', 'Props', 'State Management'],
      modules: [
        { id: 1, title: 'Introduction to React', duration: 30, completed: false },
        { id: 2, title: 'Components and JSX', duration: 45, completed: false },
        { id: 3, title: 'Props and State', duration: 45, completed: false }
      ]
    },
    {
      id: 'advanced-react',
      title: 'Advanced React Patterns',
      description: 'Master advanced React concepts including hooks, context, and performance optimization.',
      category: 'frontend',
      level: 'advanced',
      duration: 180,
      price: 149,
      originalPrice: 199,
      rating: 4.9,
      enrollments: 8750,
      instructor: {
        name: 'Mike Chen',
        avatar: '/avatars/mike.jpg',
        rating: 4.8,
        courses: 8
      },
      prerequisites: ['react-fundamentals'],
      learningPath: 'frontend-development',
      tags: ['react', 'hooks', 'context', 'advanced'],
      thumbnail: '/thumbnails/advanced-react.jpg',
      status: 'published',
      lastUpdated: '2024-01-10',
      completionRate: 0.82,
      satisfactionScore: 4.8,
      certificateAvailable: true,
      skills: ['React Hooks', 'Context API', 'Performance Optimization', 'Testing'],
      modules: [
        { id: 1, title: 'Advanced Hooks', duration: 60, completed: false },
        { id: 2, title: 'Context and State Management', duration: 60, completed: false },
        { id: 3, title: 'Performance Optimization', duration: 60, completed: false }
      ]
    },
    {
      id: 'node-backend',
      title: 'Node.js Backend Development',
      description: 'Build scalable backend applications with Node.js, Express, and MongoDB.',
      category: 'backend',
      level: 'intermediate',
      duration: 240,
      price: 129,
      originalPrice: 179,
      rating: 4.7,
      enrollments: 12300,
      instructor: {
        name: 'Alex Rodriguez',
        avatar: '/avatars/alex.jpg',
        rating: 4.7,
        courses: 15
      },
      prerequisites: ['javascript-fundamentals'],
      learningPath: 'fullstack-development',
      tags: ['nodejs', 'express', 'mongodb', 'backend'],
      thumbnail: '/thumbnails/node-backend.jpg',
      status: 'published',
      lastUpdated: '2024-01-12',
      completionRate: 0.79,
      satisfactionScore: 4.6,
      certificateAvailable: true,
      skills: ['Node.js', 'Express.js', 'MongoDB', 'API Development'],
      modules: [
        { id: 1, title: 'Node.js Fundamentals', duration: 60, completed: false },
        { id: 2, title: 'Express Framework', duration: 90, completed: false },
        { id: 3, title: 'Database Integration', duration: 90, completed: false }
      ]
    },
    {
      id: 'python-data-science',
      title: 'Python for Data Science',
      description: 'Learn data analysis and machine learning with Python, pandas, and scikit-learn.',
      category: 'data-science',
      level: 'intermediate',
      duration: 300,
      price: 179,
      originalPrice: 249,
      rating: 4.8,
      enrollments: 9850,
      instructor: {
        name: 'Dr. Emily Watson',
        avatar: '/avatars/emily.jpg',
        rating: 4.9,
        courses: 6
      },
      prerequisites: ['python-fundamentals'],
      learningPath: 'data-science',
      tags: ['python', 'data-science', 'machine-learning', 'pandas'],
      thumbnail: '/thumbnails/python-data-science.jpg',
      status: 'published',
      lastUpdated: '2024-01-08',
      completionRate: 0.75,
      satisfactionScore: 4.7,
      certificateAvailable: true,
      skills: ['Python', 'Pandas', 'NumPy', 'Machine Learning'],
      modules: [
        { id: 1, title: 'Python for Data Analysis', duration: 90, completed: false },
        { id: 2, title: 'Data Visualization', duration: 90, completed: false },
        { id: 3, title: 'Machine Learning Basics', duration: 120, completed: false }
      ]
    }
  ]);
  
  // Load courses from API
  useEffect(() => {
    loadCourses();
  }, []);
  
  // Load user progress for selected courses
  useEffect(() => {
    if (selectedCourses.length > 0) {
      loadUserProgress();
    }
  }, [selectedCourses]);
  
  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await courseFunnelsService.getCourses({
        limit: 50,
        includeStats: true
      });
      
      if (response.success) {
        // Transform API data to match component expectations
        const transformedCourses = response.data.map(course => ({
          id: course._id || course.id,
          title: course.title,
          description: course.description,
          category: course.category,
          level: course.level || 'beginner',
          duration: course.duration || 120,
          price: course.price || 0,
          originalPrice: course.originalPrice || course.price,
          rating: course.rating || 0,
          enrollments: course.enrollmentCount || 0,
          instructor: {
            name: course.instructor?.name || course.instructor || 'Unknown',
            avatar: course.instructor?.avatar || '/avatars/default.jpg',
            rating: course.instructor?.rating || 0,
            courses: course.instructor?.courses || 0
          },
          prerequisites: course.prerequisites || [],
          learningPath: course.learningPath || course.category,
          tags: course.tags || course.skills || [],
          thumbnail: course.thumbnail || '/thumbnails/default.jpg',
          status: course.status || 'published',
          lastUpdated: course.updatedAt || course.lastUpdated,
          completionRate: course.completionRate || 0,
          satisfactionScore: course.satisfactionScore || 0,
          certificateAvailable: course.certificateAvailable || false,
          skills: course.skills || course.tags || [],
          modules: course.modules || []
        }));
        
        setCourses(transformedCourses);
      } else {
        setError(response.error);
        // Use mock data as fallback
        setCourses(mockCourses);
      }
    } catch (err) {
      setError('Failed to load courses. Please try again.');
      console.error('Error loading courses:', err);
      // Use mock data as fallback
      setCourses(mockCourses);
    } finally {
      setLoading(false);
    }
  };
  
  // Load user progress for courses
  const loadUserProgress = async () => {
    try {
      const courseIds = selectedCourses.map(course => course.id);
      const response = await courseFunnelsService.getUserProgress('current-user', courseIds);
      
      if (response.success && response.data) {
        const progressData = {};
        response.data.forEach(item => {
          progressData[item.courseId] = item.progress || 0;
        });
        
        // Update courses with progress data
        setCourses(prev => prev.map(course => ({
          ...course,
          progress: progressData[course.id] || 0
        })));
      }
    } catch (err) {
      console.error('Error loading user progress:', err);
    }
  };
  
  const categories = [
    { id: 'all', label: t('courses.allCategories', 'All Categories') },
    { id: 'frontend', label: t('courses.frontend', 'Frontend') },
    { id: 'backend', label: t('courses.backend', 'Backend') },
    { id: 'data-science', label: t('courses.dataScience', 'Data Science') },
    { id: 'mobile', label: t('courses.mobile', 'Mobile') },
    { id: 'devops', label: t('courses.devops', 'DevOps') }
  ];
  
  const sortOptions = [
    { id: 'popularity', label: t('courses.popularity', 'Popularity') },
    { id: 'rating', label: t('courses.rating', 'Rating') },
    { id: 'price-low', label: t('courses.priceLowToHigh', 'Price: Low to High') },
    { id: 'price-high', label: t('courses.priceHighToLow', 'Price: High to Low') },
    { id: 'newest', label: t('courses.newest', 'Newest') },
    { id: 'duration', label: t('courses.duration', 'Duration') }
  ];
  
  const checkPrerequisites = (course) => {
    if (!course.prerequisites || course.prerequisites.length === 0) {
      return { met: true, missing: [] };
    }
    
    const missing = course.prerequisites.filter(prereqId => 
      !userEnrollments.includes(prereqId)
    );
    
    return {
      met: missing.length === 0,
      missing: missing
    };
  };
  
  const getUserProgress = (courseId) => {
    return userProgress[courseId] || { completed: 0, total: 0, percentage: 0 };
  };
  
  const isEnrolled = (courseId) => {
    return userEnrollments.includes(courseId);
  };
  
  const filteredAndSortedCourses = courses
    .filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = filterCategory === 'all' || course.category === filterCategory;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popularity':
          return b.enrollments - a.enrollments;
        case 'rating':
          return b.rating - a.rating;
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'newest':
          return new Date(b.lastUpdated) - new Date(a.lastUpdated);
        case 'duration':
          return a.duration - b.duration;
        default:
          return 0;
      }
    });
  
  const handleCourseSelect = (course) => {
    const prerequisites = checkPrerequisites(course);
    
    if (!prerequisites.met && !showPrerequisites) {
      setSelectedCourse(course);
      setShowPrerequisites(true);
      return;
    }
    
    if (onCourseSelect) {
      onCourseSelect(course);
    }
  };
  
  const getLevelColor = (level) => {
    switch (level) {
      case 'beginner': return '#22c55e';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };
  
  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  return (
    <div className="course-integration-panel">
      <div className="panel-header">
        <div className="header-content">
          <FaGraduationCap className="panel-icon" />
          <div>
            <h3>{t('courses.selectCourse', 'Select Course')}</h3>
            <p>{t('courses.chooseFromLibrary', 'Choose from our course library')}</p>
          </div>
        </div>
        
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>
      </div>
      
      <div className="panel-filters">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('courses.searchCourses', 'Search courses...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <FaSort className="filter-icon" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {sortOptions.map(option => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>{t('courses.loading', 'Loading courses...')}</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button className="btn-retry" onClick={loadCourses}>
            {t('courses.retry', 'Retry')}
          </button>
        </div>
      ) : (
        <div className="courses-grid">
          {filteredAndSortedCourses.map(course => {
          const prerequisites = checkPrerequisites(course);
          const progress = getUserProgress(course.id);
          const enrolled = isEnrolled(course.id);
          const selected = selectedCourses.includes(course.id);
          
          return (
            <div 
              key={course.id} 
              className={`course-card ${selected ? 'selected' : ''} ${!prerequisites.met ? 'locked' : ''}`}
            >
              <div className="course-thumbnail">
                <div 
                  className="thumbnail-placeholder"
                  style={{ background: `linear-gradient(135deg, ${getLevelColor(course.level)}20, ${getLevelColor(course.level)}40)` }}
                >
                  <FaGraduationCap className="course-icon" style={{ color: getLevelColor(course.level) }} />
                </div>
                
                <div className="course-badges">
                  <span className="level-badge" style={{ backgroundColor: getLevelColor(course.level) }}>
                    {course.level}
                  </span>
                  
                  {enrolled && (
                    <span className="enrolled-badge">
                      <FaCheck /> {t('courses.enrolled', 'Enrolled')}
                    </span>
                  )}
                  
                  {!prerequisites.met && (
                    <span className="locked-badge">
                      <FaLock /> {t('courses.locked', 'Locked')}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="course-content">
                <div className="course-header">
                  <h4>{course.title}</h4>
                  <div className="course-rating">
                    <FaStar className="star-icon" />
                    <span>{course.rating}</span>
                    <span className="rating-count">({course.enrollments.toLocaleString()})</span>
                  </div>
                </div>
                
                <p className="course-description">{course.description}</p>
                
                <div className="course-meta">
                  <div className="meta-item">
                    <FaClock className="meta-icon" />
                    <span>{formatDuration(course.duration)}</span>
                  </div>
                  
                  <div className="meta-item">
                    <FaUsers className="meta-icon" />
                    <span>{course.enrollments.toLocaleString()}</span>
                  </div>
                  
                  <div className="meta-item">
                    <FaChartLine className="meta-icon" />
                    <span>{Math.round(course.completionRate * 100)}%</span>
                  </div>
                </div>
                
                {enrolled && progress.total > 0 && (
                  <div className="progress-section">
                    <div className="progress-header">
                      <span>{t('courses.progress', 'Progress')}</span>
                      <span>{Math.round(progress.percentage)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                  </div>
                )}
                
                <div className="course-skills">
                  {course.skills.slice(0, 3).map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                  {course.skills.length > 3 && (
                    <span className="skill-more">+{course.skills.length - 3}</span>
                  )}
                </div>
                
                <div className="course-footer">
                  <div className="course-pricing">
                    <span className="current-price">${course.price}</span>
                    {course.originalPrice > course.price && (
                      <span className="original-price">${course.originalPrice}</span>
                    )}
                  </div>
                  
                  <button 
                    className={`select-btn ${selected ? 'selected' : ''} ${!prerequisites.met ? 'disabled' : ''}`}
                    onClick={() => handleCourseSelect(course)}
                    disabled={!prerequisites.met}
                  >
                    {selected ? (
                      <>
                        <FaCheck /> {t('courses.selected', 'Selected')}
                      </>
                    ) : !prerequisites.met ? (
                      <>
                        <FaLock /> {t('courses.locked', 'Locked')}
                      </>
                    ) : (
                      <>
                        <FaPlus /> {t('courses.select', 'Select')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
          })}
        </div>
      )}
      
      {filteredAndSortedCourses.length === 0 && (
        <div className="empty-state">
          <FaGraduationCap className="empty-icon" />
          <h4>{t('courses.noCoursesFound', 'No courses found')}</h4>
          <p>{t('courses.tryDifferentSearch', 'Try adjusting your search or filters')}</p>
        </div>
      )}
      
      {/* Prerequisites Modal */}
      {showPrerequisites && selectedCourse && (
        <div className="prerequisites-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>{t('courses.prerequisitesRequired', 'Prerequisites Required')}</h4>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowPrerequisites(false);
                  setSelectedCourse(null);
                }}
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <p>
                {t('courses.prerequisitesMessage', 'To access this course, you need to complete the following prerequisites:')}
              </p>
              
              <div className="prerequisites-list">
                {checkPrerequisites(selectedCourse).missing.map(prereqId => {
                  const prereqCourse = courses.find(c => c.id === prereqId);
                  return prereqCourse ? (
                    <div key={prereqId} className="prerequisite-item">
                      <FaLock className="prereq-icon" />
                      <div className="prereq-content">
                        <h5>{prereqCourse.title}</h5>
                        <p>{prereqCourse.description}</p>
                      </div>
                      <button 
                        className="enroll-prereq-btn"
                        onClick={() => handleCourseSelect(prereqCourse)}
                      >
                        {t('courses.enroll', 'Enroll')}
                      </button>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="cancel-btn"
                onClick={() => {
                  setShowPrerequisites(false);
                  setSelectedCourse(null);
                }}
              >
                {t('courses.cancel', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseIntegrationPanel;