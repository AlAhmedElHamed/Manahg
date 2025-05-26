import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './CourseManagement.css';

const CourseManagement = ({ instructorId }) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('lastUpdated');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: 'development',
    price: '',
    isPublished: false
  });
  
  
const fetchCourses = useCallback(async () => { {
      try {
        setLoading(true);
        
        // Mock courses data
        const mockCourses = [
          {
            id: 1,
            title: 'Complete Web Development Bootcamp',
            description: 'Learn HTML, CSS, JavaScript, React, Node.js and more to become a full-stack web developer.',
            category: 'development',
            price: 199.99,
            isPublished: true,
            students: 1245,
            lessons: 87,
            rating: 4.8,
            lastUpdated: '2025-05-01',
            thumbnail: '/assets/images/courses/web-dev.jpg',
            revenue: 124500,
            completionRate: 68
          },
          {
            id: 2,
            title: 'Advanced JavaScript Masterclass',
            description: 'Deep dive into advanced JavaScript concepts, design patterns, and modern ES6+ features.',
            category: 'development',
            price: 149.99,
            isPublished: true,
            students: 876,
            lessons: 54,
            rating: 4.7,
            lastUpdated: '2025-04-15',
            thumbnail: '/assets/images/courses/js-advanced.jpg',
            revenue: 87600,
            completionRate: 72
          },
          {
            id: 3,
            title: 'UI/UX Design Fundamentals',
            description: 'Learn the principles of user interface and user experience design with practical projects.',
            category: 'design',
            price: 129.99,
            isPublished: true,
            students: 654,
            lessons: 42,
            rating: 4.9,
            lastUpdated: '2025-03-20',
            thumbnail: '/assets/images/courses/uiux.jpg',
            revenue: 65400,
            completionRate: 81
          },
          {
            id: 4,
            title: 'React Native for Mobile Apps',
            description: 'Build cross-platform mobile applications using React Native and JavaScript.',
            category: 'development',
            price: 179.99,
            isPublished: false,
            students: 0,
            lessons: 36,
            rating: 0,
            lastUpdated: '2025-05-10',
            thumbnail: '/assets/images/courses/react-native.jpg',
            revenue: 0,
            completionRate: 0
          }
        ];
        
        setCourses(mockCourses);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching courses:', error);
        setLoading(false);
      }
    }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    
    
    fetchCourses();
  }, [instructorId, fetchCourses]);
  
  // Filter courses based on search term
  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Sort courses
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'students':
        comparison = a.students - b.students;
        break;
      case 'revenue':
        comparison = a.revenue - b.revenue;
        break;
      case 'rating':
        comparison = a.rating - b.rating;
        break;
      case 'lastUpdated':
      default:
        comparison = new Date(a.lastUpdated) - new Date(b.lastUpdated);
        break;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });
  
  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };
  
  const handleSelectCourse = (course) => {
    setSelectedCourse(course);
    setIsCreatingCourse(false);
  };
  
  const handleCreateCourse = () => {
    setSelectedCourse(null);
    setIsCreatingCourse(true);
    setNewCourse({
      title: '',
      description: '',
      category: 'development',
      price: '',
      isPublished: false
    });
  };
  
  const handleNewCourseChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewCourse({
      ...newCourse,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleNewCourseSubmit = (e) => {
    e.preventDefault();
    
    // In a real implementation, this would be an API call
    const newCourseWithId = {
      ...newCourse,
      id: courses.length + 1,
      students: 0,
      lessons: 0,
      rating: 0,
      lastUpdated: new Date().toISOString().split('T')[0],
      thumbnail: '/assets/images/courses/placeholder.jpg',
      revenue: 0,
      completionRate: 0
    };
    
    setCourses([...courses, newCourseWithId]);
    setIsCreatingCourse(false);
    setSelectedCourse(newCourseWithId);
  };
  
  const renderCourseList = () => {
    if (loading) {
      return <div className="loading-state">Loading courses...</div>;
    }
    
    if (sortedCourses.length === 0) {
      return (
        <div className="no-courses-message">
          {searchTerm ? t('instructor.courseManagement.noCoursesFound') : t('instructor.courseManagement.noCourses')}
        </div>
      );
    }
    
    return (
      <div className="course-list">
        <div className="course-list-header">
          <div 
            className={`course-list-column title-column ${sortBy === 'title' ? 'sorted' : ''}`}
            onClick={() => handleSortChange('title')}
          >
            {t('instructor.courseManagement.title')}
            {sortBy === 'title' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
          </div>
          <div 
            className={`course-list-column students-column ${sortBy === 'students' ? 'sorted' : ''}`}
            onClick={() => handleSortChange('students')}
          >
            {t('instructor.courseManagement.students')}
            {sortBy === 'students' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
          </div>
          <div 
            className={`course-list-column revenue-column ${sortBy === 'revenue' ? 'sorted' : ''}`}
            onClick={() => handleSortChange('revenue')}
          >
            {t('instructor.courseManagement.revenue')}
            {sortBy === 'revenue' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
          </div>
          <div 
            className={`course-list-column rating-column ${sortBy === 'rating' ? 'sorted' : ''}`}
            onClick={() => handleSortChange('rating')}
          >
            {t('instructor.courseManagement.rating')}
            {sortBy === 'rating' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
          </div>
          <div 
            className={`course-list-column date-column ${sortBy === 'lastUpdated' ? 'sorted' : ''}`}
            onClick={() => handleSortChange('lastUpdated')}
          >
            {t('instructor.courseManagement.lastUpdated')}
            {sortBy === 'lastUpdated' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
          </div>
          <div className="course-list-column status-column">
            {t('instructor.courseManagement.status')}
          </div>
        </div>
        
        {sortedCourses.map(course => (
          <div 
            key={course.id} 
            className={`course-list-item ${selectedCourse?.id === course.id ? 'selected' : ''}`}
            onClick={() => handleSelectCourse(course)}
          >
            <div className="course-list-column title-column">
              <div className="course-title-cell">
                <div className="course-thumbnail">
                  <img src={course.thumbnail} alt={course.title} />
                </div>
                <div className="course-title-info">
                  <h4>{course.title}</h4>
                  <span className="course-category">{course.category}</span>
                </div>
              </div>
            </div>
            <div className="course-list-column students-column">
              {course.students}
            </div>
            <div className="course-list-column revenue-column">
              ${course.revenue.toLocaleString()}
            </div>
            <div className="course-list-column rating-column">
              {course.rating > 0 ? (
                <div className="rating-display">
                  <span className="rating-value">{course.rating}</span>
                  <span className="rating-star">★</span>
                </div>
              ) : (
                <span className="no-rating">-</span>
              )}
            </div>
            <div className="course-list-column date-column">
              {course.lastUpdated}
            </div>
            <div className="course-list-column status-column">
              <span className={`status-badge ${course.isPublished ? 'published' : 'draft'}`}>
                {course.isPublished ? t('instructor.courseManagement.published') : t('instructor.courseManagement.draft')}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  const renderCourseDetails = () => {
    if (!selectedCourse) return null;
    
    return (
      <div className="course-details">
        <div className="course-details-header">
          <h2>{selectedCourse.title}</h2>
          <div className="course-actions">
            <button className="edit-course-btn">
              <i className="fas fa-edit"></i> {t('instructor.courseManagement.edit')}
            </button>
            <button className={`publish-course-btn ${selectedCourse.isPublished ? 'unpublish' : ''}`}>
              {selectedCourse.isPublished ? (
                <><i className="fas fa-eye-slash"></i> {t('instructor.courseManagement.unpublish')}</>
              ) : (
                <><i className="fas fa-globe"></i> {t('instructor.courseManagement.publish')}</>
              )}
            </button>
          </div>
        </div>
        
        <div className="course-details-content">
          <div className="course-details-main">
            <div className="course-details-card">
              <h3>{t('instructor.courseManagement.overview')}</h3>
              <div className="course-overview">
                <div className="course-thumbnail-large">
                  <img src={selectedCourse.thumbnail} alt={selectedCourse.title} />
                </div>
                <div className="course-info-grid">
                  <div className="course-info-item">
                    <div className="info-label">{t('instructor.courseManagement.category')}</div>
                    <div className="info-value">{selectedCourse.category}</div>
                  </div>
                  <div className="course-info-item">
                    <div className="info-label">{t('instructor.courseManagement.price')}</div>
                    <div className="info-value">${selectedCourse.price}</div>
                  </div>
                  <div className="course-info-item">
                    <div className="info-label">{t('instructor.courseManagement.lessons')}</div>
                    <div className="info-value">{selectedCourse.lessons}</div>
                  </div>
                  <div className="course-info-item">
                    <div className="info-label">{t('instructor.courseManagement.status')}</div>
                    <div className="info-value">
                      <span className={`status-badge ${selectedCourse.isPublished ? 'published' : 'draft'}`}>
                        {selectedCourse.isPublished ? t('instructor.courseManagement.published') : t('instructor.courseManagement.draft')}
                      </span>
                    </div>
                  </div>
                  <div className="course-info-item">
                    <div className="info-label">{t('instructor.courseManagement.lastUpdated')}</div>
                    <div className="info-value">{selectedCourse.lastUpdated}</div>
                  </div>
                  <div className="course-info-item">
                    <div className="info-label">{t('instructor.courseManagement.completionRate')}</div>
                    <div className="info-value">{selectedCourse.completionRate}%</div>
                  </div>
                </div>
              </div>
              
              <div className="course-description">
                <h4>{t('instructor.courseManagement.description')}</h4>
                <p>{selectedCourse.description}</p>
              </div>
            </div>
            
            <div className="course-details-card">
              <h3>{t('instructor.courseManagement.contentStructure')}</h3>
              <div className="content-structure-placeholder">
                <button className="add-section-btn">
                  <i className="fas fa-plus"></i> {t('instructor.courseManagement.addSection')}
                </button>
              </div>
            </div>
          </div>
          
          <div className="course-details-sidebar">
            <div className="course-details-card">
              <h3>{t('instructor.courseManagement.performance')}</h3>
              <div className="performance-stats">
                <div className="performance-stat">
                  <div className="stat-value">{selectedCourse.students}</div>
                  <div className="stat-label">{t('instructor.courseManagement.enrolledStudents')}</div>
                </div>
                <div className="performance-stat">
                  <div className="stat-value">${selectedCourse.revenue.toLocaleString()}</div>
                  <div className="stat-label">{t('instructor.courseManagement.totalRevenue')}</div>
                </div>
                <div className="performance-stat">
                  <div className="stat-value">{selectedCourse.rating > 0 ? selectedCourse.rating : '-'}</div>
                  <div className="stat-label">{t('instructor.courseManagement.averageRating')}</div>
                </div>
              </div>
            </div>
            
            <div className="course-details-card">
              <h3>{t('instructor.courseManagement.quickActions')}</h3>
              <div className="quick-actions">
                <button className="quick-action-btn">
                  <i className="fas fa-eye"></i> {t('instructor.courseManagement.preview')}
                </button>
                <button className="quick-action-btn">
                  <i className="fas fa-chart-bar"></i> {t('instructor.courseManagement.analytics')}
                </button>
                <button className="quick-action-btn">
                  <i className="fas fa-users"></i> {t('instructor.courseManagement.students')}
                </button>
                <button className="quick-action-btn">
                  <i className="fas fa-comments"></i> {t('instructor.courseManagement.discussions')}
                </button>
                <button className="quick-action-btn">
                  <i className="fas fa-cog"></i> {t('instructor.courseManagement.settings')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const renderCreateCourseForm = () => {
    if (!isCreatingCourse) return null;
    
    return (
      <div className="create-course-form">
        <div className="create-course-header">
          <h2>{t('instructor.courseManagement.createNewCourse')}</h2>
        </div>
        
        <form onSubmit={handleNewCourseSubmit}>
          <div className="form-group">
            <label htmlFor="title">{t('instructor.courseManagement.courseTitle')}</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              value={newCourse.title} 
              onChange={handleNewCourseChange}
              placeholder={t('instructor.courseManagement.courseTitlePlaceholder')}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">{t('instructor.courseManagement.courseDescription')}</label>
            <textarea 
              id="description" 
              name="description" 
              value={newCourse.description} 
              onChange={handleNewCourseChange}
              placeholder={t('instructor.courseManagement.courseDescriptionPlaceholder')}
              rows="4"
              required
            ></textarea>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">{t('instructor.courseManagement.category')}</label>
              <select 
                id="category" 
                name="category" 
                value={newCourse.category} 
                onChange={handleNewCourseChange}
              >
                <option value="development">{t('instructor.courseManagement.categories.development')}</option>
                <option value="design">{t('instructor.courseManagement.categories.design')}</option>
                <option value="business">{t('instructor.courseManagement.categories.business')}</option>
                <option value="marketing">{t('instructor.courseManagement.categories.marketing')}</option>
                <option value="photography">{t('instructor.courseManagement.categories.photography')}</option>
                <option value="music">{t('instructor.courseManagement.categories.music')}</option>
                <option value="health">{t('instructor.courseManagement.categories.health')}</option>
                <option value="other">{t('instructor.courseManagement.categories.other')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="price">{t('instructor.courseManagement.price')} ($)</label>
              <input 
                type="number" 
                id="price" 
                name="price" 
                value={newCourse.price} 
                onChange={handleNewCourseChange}
                placeholder="99.99"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>
          
          <div className="form-group checkbox-group">
            <input 
              type="checkbox" 
              id="isPublished" 
              name="isPublished" 
              checked={newCourse.isPublished} 
              onChange={handleNewCourseChange}
            />
            <label htmlFor="isPublished">{t('instructor.courseManagement.publishImmediately')}</label>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn"
              onClick={() => setIsCreatingCourse(false)}
            >
              {t('instructor.courseManagement.cancel')}
            </button>
            <button type="submit" className="create-btn">
              {t('instructor.courseManagement.createCourse')}
            </button>
          </div>
        </form>
      </div>
    );
  };
  
  return (
    <div className="course-management">
      <div className="course-management-header">
        <h2>{t('instructor.courseManagement.title')}</h2>
        <button className="create-course-button" onClick={handleCreateCourse}>
          <i className="fas fa-plus"></i> {t('instructor.courseManagement.newCourse')}
        </button>
      </div>
      
      <div className="course-management-toolbar">
        <div className="search-bar">
          <input
            type="text"
            placeholder={t('instructor.courseManagement.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="search-button">
            <i className="fas fa-search"></i>
          </button>
        </div>
      </div>
      
      <div className="course-management-content">
        <div className="course-management-list">
          {renderCourseList()}
        </div>
        
        <div className="course-management-details">
          {isCreatingCourse ? renderCreateCourseForm() : renderCourseDetails()}
        </div>
      </div>
    </div>
  );
};

export default CourseManagement;
