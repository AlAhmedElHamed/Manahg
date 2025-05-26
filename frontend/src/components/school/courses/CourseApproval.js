import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaSortAmountDown, FaCheck, FaTimes, FaEye } from 'react-icons/fa';
import { generateMockCourses } from '../../../utils/mockDataIntegration';

const CourseApproval = () => {
  const { t } = useTranslation();
  const [pendingCourses, setPendingCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch pending courses data
    const fetchPendingCourses = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call to get pending courses
        const mockCourses = generateMockCourses(30);
        // Filter to only include pending approval courses
        const pendingApprovalCourses = mockCourses.map(course => ({
          ...course,
          status: 'pending_approval',
          submittedBy: getRandomName(),
          submittedDate: getRandomDate(new Date(2023, 0, 1), new Date())
        }));
        setPendingCourses(pendingApprovalCourses);
      } catch (error) {
        console.error('Error fetching pending courses:', error);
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
  const handleApprove = (courseId) => {
    // In a real application, this would be an API call to approve the course
    setPendingCourses(prevCourses => 
      prevCourses.filter(course => course.id !== courseId)
    );
  };

  // Handle course rejection
  const handleReject = (courseId) => {
    // In a real application, this would be an API call to reject the course
    setPendingCourses(prevCourses => 
      prevCourses.filter(course => course.id !== courseId)
    );
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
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
                  <div className="action-buttons">
                    <Link to={`/school/courses/${course.id}`} className="action-button view">
                      <FaEye />
                      <span>{t('common.review', 'Review')}</span>
                    </Link>
                    <button 
                      className="action-button approve"
                      onClick={() => handleApprove(course.id)}
                    >
                      <FaCheck />
                      <span>{t('common.approve', 'Approve')}</span>
                    </button>
                    <button 
                      className="action-button reject"
                      onClick={() => handleReject(course.id)}
                    >
                      <FaTimes />
                      <span>{t('common.reject', 'Reject')}</span>
                    </button>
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
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson'];
  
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
