import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaSortAmountDown, FaCheck, FaTimes, FaEye } from 'react-icons/fa';
import { getPendingCourses, approveCourse, rejectCourse } from '../../../services/schoolService';

const CourseApproval = () => {
  const { t } = useTranslation('courses');
  const [pendingCourses, setPendingCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(null);

  useEffect(() => {
    // Fetch pending courses data
    const fetchPendingCourses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Get pending courses from API
        const pendingCoursesData = await getPendingCourses();
        setPendingCourses(pendingCoursesData || []);
      } catch (error) {
        console.error('Error fetching pending courses:', error);
        setError('Failed to load pending courses. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPendingCourses();
  }, []);

  // Filter courses based on search query
  const filteredCourses = pendingCourses.filter(course => {
    return (
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.submittedBy.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Sort courses
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === 'instructor') {
      comparison = a.submittedBy.localeCompare(b.submittedBy);
    } else if (sortBy === 'date') {
      comparison = new Date(a.submittedDate) - new Date(b.submittedDate);
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCourses = sortedCourses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedCourses.length / itemsPerPage);

  // Handle pagination
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle sort
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  // Handle course approval
  const handleApprove = async (courseId) => {
    setActionInProgress(courseId);
    try {
      // Call API to approve the course
      await approveCourse(courseId);
      
      // Update local state to remove the approved course
      setPendingCourses(pendingCourses.filter(course => course.id !== courseId));
    } catch (error) {
      console.error(`Error approving course ${courseId}:`, error);
      setError(`Failed to approve course. Please try again.`);
    } finally {
      setActionInProgress(null);
    }
  };
  
  // Handle course rejection
  const handleReject = async (courseId) => {
    setActionInProgress(courseId);
    try {
      // Call API to reject the course
      await rejectCourse(courseId);
      
      // Update local state to remove the rejected course
      setPendingCourses(pendingCourses.filter(course => course.id !== courseId));
    } catch (error) {
      console.error(`Error rejecting course ${courseId}:`, error);
      setError(`Failed to reject course. Please try again.`);
    } finally {
      setActionInProgress(null);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>{t('common.error', 'Error')}</h2>
        <p>{error}</p>
        <button 
          className="retry-button" 
          onClick={() => {
            setError(null);
            setPendingCourses([]);
            setIsLoading(true);
            getPendingCourses().then(data => {
              setPendingCourses(data || []);
              setIsLoading(false);
            }).catch(err => {
              console.error('Error retrying pending courses fetch:', err);
              setError('Failed to load pending courses. Please try again later.');
              setIsLoading(false);
            });
          }}
        >
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="course-approval">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.courseApproval', 'Course Approval')}</h1>
          <p className="page-description">{t('school.courseApprovalDesc', 'Review and approve course submissions from teachers.')}</p>
        </div>
      </div>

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
              <FaSortAmountDown />
              <span>{t('common.sortBy', 'Sort By')}: {t(`common.${sortBy}`, sortBy)}</span>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => handleSort('title')}>
                {t('common.title', 'Title')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('instructor')}>
                {t('common.instructor', 'Instructor')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('date')}>
                {t('common.submissionDate', 'Submission Date')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('title')}>
                {t('common.course', 'Course')}
                {sortBy === 'title' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('instructor')}>
                {t('common.submittedBy', 'Submitted By')}
                {sortBy === 'instructor' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('date')}>
                {t('common.submissionDate', 'Submission Date')}
                {sortBy === 'date' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th>{t('common.category', 'Category')}</th>
              <th>{t('common.price', 'Price')}</th>
              <th>{t('common.actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {currentCourses.map(course => (
              <tr key={course.id}>
                <td>
                  <div className="course-info">
                    <img 
                      src={course.thumbnail || 'https://via.placeholder.com/100x60?text=Course'} 
                      alt={course.title} 
                      className="course-thumbnail"
                    />
                    <div className="course-details">
                      <div className="course-title">{course.title}</div>
                      <div className="course-description">{truncateText(course.description, 80)}</div>
                    </div>
                  </div>
                </td>
                <td>{course.submittedBy}</td>
                <td>{course.submittedDate}</td>
                <td>{course.category || 'Web Development'}</td>
                <td>EGP {course.price.toFixed(2)}</td>
                <td>
                  <div className="course-actions">
                    <button 
                      className="approve-button"
                      onClick={() => handleApprove(course.id)}
                      title={t('courses.approve', 'Approve')}
                      disabled={actionInProgress === course.id}
                    >
                      {actionInProgress === course.id ? (
                        <div className="button-spinner"></div>
                      ) : (
                        <FaCheck />
                      )}
                    </button>
                    <button 
                      className="reject-button"
                      onClick={() => handleReject(course.id)}
                      title={t('courses.reject', 'Reject')}
                      disabled={actionInProgress === course.id}
                    >
                      {actionInProgress === course.id ? (
                        <div className="button-spinner"></div>
                      ) : (
                        <FaTimes />
                      )}
                    </button>
                    <Link 
                      to={`/school/courses/${course.id}`}
                      className="view-button"
                      title={t('courses.viewDetails', 'View Details')}
                    >
                      <FaEye />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredCourses.length === 0 && (
        <div className="no-results">
          <p>{t('school.noPendingCourses', 'No pending courses found.')}</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination-button"
            disabled={currentPage === 1}
            onClick={() => paginate(currentPage - 1)}
          >
            {t('common.previous', 'Previous')}
          </button>
          <div className="pagination-pages">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
              <button
                key={number}
                className={`pagination-number ${number === currentPage ? 'active' : ''}`}
                onClick={() => paginate(number)}
              >
                {number}
              </button>
            ))}
          </div>
          <button 
            className="pagination-button"
            disabled={currentPage === totalPages}
            onClick={() => paginate(currentPage + 1)}
          >
            {t('common.next', 'Next')}
          </button>
        </div>
      )}
    </div>
  );
};

// Helper functions for generating random data
function getRandomName() {
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson'];
  
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function getRandomDate(start, end) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function truncateText(text, maxLength) {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

export default CourseApproval;

