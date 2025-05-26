import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './CourseAccess.css';

const CourseAccess = ({ studentId }) => {
  const [courses, setCourses] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [downloadableMaterials, setDownloadableMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  
  
const fetchCourseData = useCallback(async () => { {
      try {
        setLoading(true);
        
        // Mock courses data
        const mockCourses = [
          {
            id: 1,
            title: 'Introduction to Web Development',
            instructor: 'Sarah Johnson',
            thumbnail: '/assets/images/courses/web-dev.jpg',
            progress: 75,
            category: 'development',
            tags: ['html', 'css', 'javascript'],
            enrolled: '2025-03-15'
          },
          {
            id: 2,
            title: 'Advanced JavaScript Concepts',
            instructor: 'Michael Chen',
            thumbnail: '/assets/images/courses/js-advanced.jpg',
            progress: 30,
            category: 'development',
            tags: ['javascript', 'es6', 'frameworks'],
            enrolled: '2025-04-10'
          },
          {
            id: 3,
            title: 'UI/UX Design Fundamentals',
            instructor: 'Emily Rodriguez',
            thumbnail: '/assets/images/courses/uiux.jpg',
            progress: 90,
            category: 'design',
            tags: ['ui', 'ux', 'figma'],
            enrolled: '2025-02-28'
          },
          {
            id: 4,
            title: 'Digital Marketing Masterclass',
            instructor: 'David Wilson',
            thumbnail: '/assets/images/courses/marketing.jpg',
            progress: 45,
            category: 'marketing',
            tags: ['seo', 'social media', 'analytics'],
            enrolled: '2025-05-01'
          },
          {
            id: 5,
            title: 'Data Science Essentials',
            instructor: 'Priya Patel',
            thumbnail: '/assets/images/courses/data-science.jpg',
            progress: 15,
            category: 'data',
            tags: ['python', 'statistics', 'machine learning'],
            enrolled: '2025-05-10'
          }
        ];
        
        // Mock recently viewed content
        const mockRecentlyViewed = [
          {
            id: 101,
            title: 'CSS Grid Layout System',
            courseId: 1,
            courseName: 'Introduction to Web Development',
            type: 'lesson',
            lastViewed: '2025-05-22T10:30:00',
            duration: '15 min'
          },
          {
            id: 102,
            title: 'JavaScript Promises and Async/Await',
            courseId: 2,
            courseName: 'Advanced JavaScript Concepts',
            type: 'video',
            lastViewed: '2025-05-21T16:45:00',
            duration: '22 min'
          },
          {
            id: 103,
            title: 'User Research Methods',
            courseId: 3,
            courseName: 'UI/UX Design Fundamentals',
            type: 'quiz',
            lastViewed: '2025-05-20T14:15:00',
            duration: '10 min'
          }
        ];
        
        // Mock downloadable materials
        const mockDownloadableMaterials = [
          {
            id: 201,
            title: 'HTML5 Cheat Sheet',
            courseId: 1,
            courseName: 'Introduction to Web Development',
            type: 'pdf',
            size: '2.4 MB'
          },
          {
            id: 202,
            title: 'JavaScript ES6 Reference Guide',
            courseId: 2,
            courseName: 'Advanced JavaScript Concepts',
            type: 'pdf',
            size: '3.1 MB'
          },
          {
            id: 203,
            title: 'UI Design Components Library',
            courseId: 3,
            courseName: 'UI/UX Design Fundamentals',
            type: 'sketch',
            size: '8.7 MB'
          },
          {
            id: 204,
            title: 'Marketing Campaign Templates',
            courseId: 4,
            courseName: 'Digital Marketing Masterclass',
            type: 'zip',
            size: '15.2 MB'
          }
        ];
        
        setCourses(mockCourses);
        setRecentlyViewed(mockRecentlyViewed);
        setDownloadableMaterials(mockDownloadableMaterials);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching course data:', error);
        setLoading(false);
      }
    }, []);\n\nconst { t } = useTranslation();

  useEffect(() => {
    
    
    fetchCourseData();
  }, [studentId, fetchCourseData]);
  
  // Filter courses based on search term and active filter
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (activeFilter === 'all') return matchesSearch;
    return matchesSearch && course.category === activeFilter;
  });
  
  // Format timestamp to relative time
  const formatRelativeTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return t('student.courseAccess.justNow');
    if (diffInHours < 24) return t('student.courseAccess.hoursAgo', { hours: diffInHours });
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return t('student.courseAccess.yesterday');
    if (diffInDays < 7) return t('student.courseAccess.daysAgo', { days: diffInDays });
    
    return date.toLocaleDateString();
  };
  
  if (loading) {
    return <div className="loading-state">Loading course content...</div>;
  }
  
  return (
    <div className="course-access">
      <div className="course-access-header">
        <h2>{t('student.courseAccess.title')}</h2>
      </div>
      
      <div className="course-search-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder={t('student.courseAccess.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="search-button">
            <i className="fas fa-search"></i>
          </button>
        </div>
        
        <div className="course-filters">
          <button 
            className={`filter-button ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            {t('student.courseAccess.allCourses')}
          </button>
          <button 
            className={`filter-button ${activeFilter === 'development' ? 'active' : ''}`}
            onClick={() => setActiveFilter('development')}
          >
            {t('student.courseAccess.development')}
          </button>
          <button 
            className={`filter-button ${activeFilter === 'design' ? 'active' : ''}`}
            onClick={() => setActiveFilter('design')}
          >
            {t('student.courseAccess.design')}
          </button>
          <button 
            className={`filter-button ${activeFilter === 'marketing' ? 'active' : ''}`}
            onClick={() => setActiveFilter('marketing')}
          >
            {t('student.courseAccess.marketing')}
          </button>
          <button 
            className={`filter-button ${activeFilter === 'data' ? 'active' : ''}`}
            onClick={() => setActiveFilter('data')}
          >
            {t('student.courseAccess.data')}
          </button>
        </div>
      </div>
      
      {recentlyViewed.length > 0 && (
        <div className="recently-viewed-section">
          <h3>{t('student.courseAccess.recentlyViewed')}</h3>
          <div className="recently-viewed-list">
            {recentlyViewed.map(item => (
              <div key={item.id} className="recently-viewed-item">
                <div className="content-type-icon">
                  {item.type === 'lesson' && <i className="fas fa-book"></i>}
                  {item.type === 'video' && <i className="fas fa-play-circle"></i>}
                  {item.type === 'quiz' && <i className="fas fa-question-circle"></i>}
                </div>
                <div className="recently-viewed-info">
                  <h4>{item.title}</h4>
                  <div className="recently-viewed-details">
                    <span className="course-name">{item.courseName}</span>
                    <span className="viewed-time">{formatRelativeTime(item.lastViewed)}</span>
                    <span className="content-duration">{item.duration}</span>
                  </div>
                </div>
                <button className="resume-button">
                  {t('student.courseAccess.resume')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="course-library-section">
        <h3>{t('student.courseAccess.myCourses')} ({filteredCourses.length})</h3>
        <div className="course-grid">
          {filteredCourses.length > 0 ? (
            filteredCourses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-thumbnail">
                  <div className="progress-overlay" style={{ width: `${course.progress}%` }}></div>
                  <img src={course.thumbnail} alt={course.title} />
                </div>
                <div className="course-info">
                  <h4>{course.title}</h4>
                  <div className="course-instructor">{t('student.courseAccess.by')} {course.instructor}</div>
                  <div className="course-progress-indicator">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${course.progress}%` }}></div>
                    </div>
                    <div className="progress-text">{course.progress}% {t('student.courseAccess.complete')}</div>
                  </div>
                  <div className="course-tags">
                    {course.tags.map((tag, index) => (
                      <span key={index} className="course-tag">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="course-actions">
                  <button className="continue-button">
                    {t('student.courseAccess.continue')}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-courses-message">
              {t('student.courseAccess.noCoursesFound')}
            </div>
          )}
        </div>
      </div>
      
      {downloadableMaterials.length > 0 && (
        <div className="downloadable-materials-section">
          <h3>{t('student.courseAccess.downloadableMaterials')}</h3>
          <div className="materials-list">
            {downloadableMaterials.map(material => (
              <div key={material.id} className="material-item">
                <div className="material-type-icon">
                  {material.type === 'pdf' && <i className="fas fa-file-pdf"></i>}
                  {material.type === 'sketch' && <i className="fas fa-pencil-ruler"></i>}
                  {material.type === 'zip' && <i className="fas fa-file-archive"></i>}
                </div>
                <div className="material-info">
                  <h4>{material.title}</h4>
                  <div className="material-details">
                    <span className="material-course">{material.courseName}</span>
                    <span className="material-size">{material.size}</span>
                  </div>
                </div>
                <button className="download-button">
                  <i className="fas fa-download"></i> {t('student.courseAccess.download')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="offline-access-section">
        <div className="offline-access-card">
          <div className="offline-icon">
            <i className="fas fa-wifi-slash"></i>
          </div>
          <div className="offline-info">
            <h3>{t('student.courseAccess.offlineAccess')}</h3>
            <p>{t('student.courseAccess.offlineDescription')}</p>
          </div>
          <button className="manage-offline-button">
            {t('student.courseAccess.manageOfflineContent')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseAccess;
