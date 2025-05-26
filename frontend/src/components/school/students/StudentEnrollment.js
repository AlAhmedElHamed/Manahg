import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft, FaSearch, FaFilter, FaCheckCircle } from 'react-icons/fa';
import { getMockStudentById, generateMockCourses } from '../../../utils/mockDataIntegration';

const StudentEnrollment = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [student, setStudent] = useState(null);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [enrollmentSuccess, setEnrollmentSuccess] = useState(false);

  // Categories for filtering
  const categories = [
    'Web Development',
    'Digital Marketing',
    'Graphic Design',
    'Business',
    'Data Science',
    'Mobile Development'
  ];

  useEffect(() => {
    // Fetch student and available courses
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // In a real application, these would be API calls
        const studentData = id ? getMockStudentById(parseInt(id)) : null;
        setStudent(studentData);
        
        // Generate mock courses
        const mockCourses = generateMockCourses(20).map(course => ({
          ...course,
          category: categories[Math.floor(Math.random() * categories.length)],
          selected: false
        }));
        
        setAvailableCourses(mockCourses);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, categories]);

  // Filter courses based on search query and category
  const filteredCourses = availableCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || course.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Handle course selection
  const handleCourseSelection = (courseId) => {
    setAvailableCourses(prevCourses => 
      prevCourses.map(course => 
        course.id === courseId 
          ? { ...course, selected: !course.selected } 
          : course
      )
    );
    
    const course = availableCourses.find(c => c.id === courseId);
    
    if (course) {
      if (course.selected) {
        // If already selected, remove from selected courses
        setSelectedCourses(prevSelected => prevSelected.filter(c => c.id !== courseId));
      } else {
        // If not selected, add to selected courses
        setSelectedCourses(prevSelected => [...prevSelected, course]);
      }
    }
  };

  // Handle enrollment submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedCourses.length === 0) {
      alert(t('school.selectAtLeastOneCourse', 'Please select at least one course'));
      return;
    }
    
    setIsLoading(true);
    
    try {
      // In a real application, this would be an API call to enroll the student
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      
      setEnrollmentSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        if (id) {
          navigate(`/school/students/${id}`);
        } else {
          navigate('/school/students');
        }
      }, 2000);
    } catch (error) {
      console.error('Error enrolling student:', error);
      alert(t('common.errorOccurred', 'An error occurred. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !enrollmentSuccess) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  if (enrollmentSuccess) {
    return (
      <div className="success-container">
        <div className="success-icon">
          <FaCheckCircle />
        </div>
        <h2 className="success-title">{t('school.enrollmentSuccessful', 'Enrollment Successful!')}</h2>
        <p className="success-message">
          {id 
            ? t('school.studentEnrolledInCourses', '{{name}} has been successfully enrolled in the selected courses.', { name: student?.name })
            : t('school.studentsEnrolledInCourses', 'Students have been successfully enrolled in the selected courses.')}
        </p>
        <div className="success-actions">
          <button 
            className="primary-button"
            onClick={() => id ? navigate(`/school/students/${id}`) : navigate('/school/students')}
          >
            {id 
              ? t('school.backToStudentProfile', 'Back to Student Profile')
              : t('common.backToStudents', 'Back to Students')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="student-enrollment-page">
      <div className="page-header">
        <div className="header-navigation">
          <Link to={id ? `/school/students/${id}` : "/school/students"} className="back-link">
            <FaArrowLeft />
            <span>
              {id 
                ? t('school.backToStudentProfile', 'Back to Student Profile')
                : t('common.backToStudents', 'Back to Students')}
            </span>
          </Link>
        </div>
        <div className="header-content">
          <h1 className="page-title">
            {id 
              ? t('school.enrollStudentInCourses', 'Enroll {{name}} in Courses', { name: student?.name })
              : t('school.bulkEnrollStudents', 'Bulk Enroll Students')}
          </h1>
          <p className="page-description">
            {id 
              ? t('school.selectCoursesForStudent', 'Select courses for this student to enroll in.')
              : t('school.selectCoursesForBulkEnroll', 'Select courses for bulk student enrollment.')}
          </p>
        </div>
      </div>

      <div className="enrollment-container">
        <div className="filters-container">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('common.searchCourses', 'Search courses...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filter-options">
            <div className="filter-dropdown">
              <button className="filter-button">
                <FaFilter />
                <span>{t('common.category', 'Category')}: {filterCategory === 'all' ? t('common.all', 'All') : filterCategory}</span>
              </button>
              <div className="dropdown-menu">
                <div className="dropdown-item" onClick={() => setFilterCategory('all')}>
                  {t('common.all', 'All')}
                </div>
                {categories.map((category, index) => (
                  <div 
                    key={index}
                    className="dropdown-item" 
                    onClick={() => setFilterCategory(category)}
                  >
                    {category}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="enrollment-form">
          <div className="selected-courses-summary">
            <h3 className="summary-title">{t('school.selectedCourses', 'Selected Courses')}</h3>
            <div className="summary-count">{selectedCourses.length} {t('common.courses', 'courses')}</div>
          </div>

          <div className="courses-grid">
            {filteredCourses.map(course => (
              <div 
                key={course.id}
                className={`course-card selectable ${course.selected ? 'selected' : ''}`}
                onClick={() => handleCourseSelection(course.id)}
              >
                <div className="course-image-container">
                  <img 
                    src={course.thumbnail || 'https://via.placeholder.com/300x200?text=Course'} 
                    alt={course.title} 
                    className="course-image"
                  />
                  {course.selected && (
                    <div className="selection-indicator">
                      <FaCheckCircle />
                    </div>
                  )}
                </div>
                <div className="course-content">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-description">{truncateText(course.description, 100)}</p>
                  <div className="course-meta">
                    <div className="meta-item">
                      <span className="meta-label">{t('common.category', 'Category')}:</span>
                      <span className="meta-value">{course.category}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">{t('common.level', 'Level')}:</span>
                      <span className="meta-value">{course.level}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">{t('common.duration', 'Duration')}:</span>
                      <span className="meta-value">{course.duration} {t('common.hours', 'hours')}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">{t('common.price', 'Price')}:</span>
                      <span className="meta-value">EGP {course.price.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="no-results">
              <p>{t('school.noCoursesFound', 'No courses found matching your criteria.')}</p>
            </div>
          )}

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => id ? navigate(`/school/students/${id}`) : navigate('/school/students')}
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button 
              type="submit" 
              className="submit-button"
              disabled={selectedCourses.length === 0 || isLoading}
            >
              {isLoading 
                ? t('common.processing', 'Processing...') 
                : t('school.enrollNow', 'Enroll Now')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Helper function to truncate text
function truncateText(text, maxLength) {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

export default StudentEnrollment;
