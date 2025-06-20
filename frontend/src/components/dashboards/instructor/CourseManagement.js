import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Spinner } from 'react-bootstrap';
import './CourseManagement.css';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../../../services/courseService';

const { t } = useTranslation('courses');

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
  
  
const [error, setError] = useState(null);
  
  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Filter courses by instructorId if provided
      const params = instructorId ? { instructor: instructorId } : {};
      const coursesData = await getCourses(params);
      
      setCourses(coursesData || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [instructorId]);
  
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
  
  const handleCreateCourseSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      
      // Create a new course using the API
      const createdCourse = await createCourse(newCourse);
      
      // Refresh the courses list
      await fetchCourses();
      
      // Select the newly created course
      setSelectedCourse(createdCourse);
      setIsCreatingCourse(false);
    } catch (error) {
      console.error('Error creating course:', error);
      setError('Failed to create course. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleUpdateCourse = async (updatedCourse) => {
    try {
      setLoading(true);
      setError(null);
      
      // Update the course using the API
      await updateCourse(updatedCourse.id, updatedCourse);
      
      // Refresh the courses list
      await fetchCourses();
      
      // Update the selected course
      setSelectedCourse(updatedCourse);
    } catch (error) {
      console.error('Error updating course:', error);
      setError('Failed to update course. Please try again.');
    } finally {
      setLoading(false);
    }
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
        
        <form onSubmit={handleCreateCourseSubmit}>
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
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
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
        <div className="course-list-container">
          {loading && !courses.length ? (
            <div className="text-center p-5">
              <Spinner animation="border" role="status">
                <span className="sr-only">Loading...</span>
              </Spinner>
            </div>
          ) : (
            renderCourseList()
          )}
        </div>
        
        <div className="course-management-details">
          {isCreatingCourse ? renderCreateCourseForm() : renderCourseDetails()}
        </div>
      </div>
    </div>
  );
};

export default CourseManagement;
