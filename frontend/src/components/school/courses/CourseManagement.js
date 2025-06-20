import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaFilter, FaSortAmountDown, FaEllipsisV, FaEye, FaEdit, FaTrash, FaCheck, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getCourses, deleteCourse, approveCourse, rejectCourse } from '../../../services/schoolService';

const CourseManagement = () => {
  const { t } = useTranslation('courses');
  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    // Fetch courses data from API
    const fetchCourses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Pass search and filter parameters to the API
        const coursesData = await getCourses({
          search: searchQuery || undefined,
          status: filterStatus !== 'all' ? filterStatus : undefined
        });
        setCourses(coursesData || []);
      } catch (error) {
        console.error('Error fetching courses:', error);
        setError('Failed to load courses. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, [searchQuery, filterStatus]);

  // Filter courses based on search query and status
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || course.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Sort courses
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === 'students') {
      comparison = a.studentsCount - b.studentsCount;
    } else if (sortBy === 'rating') {
      comparison = a.rating - b.rating;
    } else if (sortBy === 'date') {
      comparison = new Date(a.createdAt) - new Date(b.createdAt);
    } else if (sortBy === 'price') {
      comparison = a.price - b.price;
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

  // Handle course deletion
  const handleDeleteCourse = async (courseId) => {
    setActionInProgress(true);
    try {
      const success = await deleteCourse(courseId);
      if (success) {
        setCourses(courses.filter(course => course.id !== courseId));
      } else {
        setError('Failed to delete course. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      setError('Failed to delete course. Please try again later.');
    } finally {
      setActionInProgress(false);
    }
  };

  // Handle sort
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'status-badge-success';
      case 'draft':
        return 'status-badge-warning';
      case 'archived':
        return 'status-badge-danger';
      case 'pending_approval':
        return 'status-badge-info';
      default:
        return 'status-badge-secondary';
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
            setCourses([]);
            setIsLoading(true);
            getCourses().then(data => {
              setCourses(data || []);
              setIsLoading(false);
            }).catch(err => {
              console.error('Error retrying course fetch:', err);
              setError('Failed to load courses. Please try again later.');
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
    <div className="course-management">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.courseManagement', 'Course Management')}</h1>
          <p className="page-description">{t('school.courseManagementDesc', 'Manage your school courses, approve teacher submissions, and track course analytics.')}</p>
        </div>
        <div className="header-actions">
          <Link to="/school/courses/create" className="primary-button">
            <FaPlus />
            <span>{t('school.createCourse', 'Create Course')}</span>
          </Link>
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
              <FaFilter />
              <span>{t('common.status', 'Status')}: {filterStatus === 'all' ? t('common.all', 'All') : t(`common.${filterStatus}`, filterStatus)}</span>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => setFilterStatus('all')}>
                {t('common.all', 'All')}
              </div>
              <div className="dropdown-item" onClick={() => setFilterStatus('active')}>
                {t('common.active', 'Active')}
              </div>
              <div className="dropdown-item" onClick={() => setFilterStatus('draft')}>
                {t('common.draft', 'Draft')}
              </div>
              <div className="dropdown-item" onClick={() => setFilterStatus('pending_approval')}>
                {t('common.pendingApproval', 'Pending Approval')}
              </div>
              <div className="dropdown-item" onClick={() => setFilterStatus('archived')}>
                {t('common.archived', 'Archived')}
              </div>
            </div>
          </div>
          <div className="filter-dropdown">
            <button className="filter-button">
              <FaSortAmountDown />
              <span>{t('common.sortBy', 'Sort By')}: {t(`common.${sortBy}`, sortBy)}</span>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => handleSort('title')}>
                {t('common.title', 'Title')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('students')}>
                {t('common.students', 'Students')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('rating')}>
                {t('common.rating', 'Rating')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('date')}>
                {t('common.date', 'Date')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('price')}>
                {t('common.price', 'Price')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="courses-grid">
        {currentCourses.map(course => (
          <div className="course-card" key={course.id}>
            <div className="course-image-container">
              <img 
                src={course.thumbnail || 'https://via.placeholder.com/300x200?text=Course'} 
                alt={course.title} 
                className="course-image"
              />
              <span className={`course-status ${getStatusBadgeClass(course.status)}`}>
                {t(`common.${course.status}`, course.status)}
              </span>
            </div>
            <div className="course-content">
              <h3 className="course-title">{course.title}</h3>
              <p className="course-description">{course.description}</p>
              <div className="course-meta">
                <div className="meta-item">
                  <span className="meta-label">{t('common.students', 'Students')}:</span>
                  <span className="meta-value">{course.studentsCount}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">{t('common.rating', 'Rating')}:</span>
                  <span className="meta-value">{course.rating}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">{t('common.lessons', 'Lessons')}:</span>
                  <span className="meta-value">{course.lessons}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">{t('common.price', 'Price')}:</span>
                  <span className="meta-value">EGP {course.price.toFixed(2)}</span>
                </div>
              </div>
              <div className="course-actions">
                <Link to={`/school/courses/${course.id}`} className="action-button view">
                  <FaEye />
                  <span>{t('common.view', 'View')}</span>
                </Link>
                <Link to={`/school/courses/${course.id}/edit`} className="action-button edit">
                  <FaEdit />
                  <span>{t('common.edit', 'Edit')}</span>
                </Link>
                <div className="action-dropdown">
                  <button className="action-button more">
                    <FaEllipsisV />
                  </button>
                  <div className="dropdown-menu">
                    {course.status === 'pending_approval' && (
                      <>
                        <div className="dropdown-item approve">
                          <FaCheck />
                          <span>{t('school.approve', 'Approve')}</span>
                        </div>
                        <div className="dropdown-item reject">
                          <FaTimes />
                          <span>{t('school.reject', 'Reject')}</span>
                        </div>
                      </>
                    )}
                    {course.status === 'active' && (
                      <div className="dropdown-item archive">
                        <FaTrash />
                        <span>{t('common.archive', 'Archive')}</span>
                      </div>
                    )}
                    {course.status === 'archived' && (
                      <div className="dropdown-item restore">
                        <FaCheck />
                        <span>{t('common.restore', 'Restore')}</span>
                      </div>
                    )}
                    {course.status === 'draft' && (
                      <div className="dropdown-item publish">
                        <FaCheck />
                        <span>{t('common.publish', 'Publish')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="no-results">
          <p>{t('school.noCoursesFound', 'No courses found matching your criteria.')}</p>
          <Link to="/school/courses/create" className="create-button">
            <FaPlus />
            <span>{t('school.createCourse', 'Create Course')}</span>
          </Link>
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

export default CourseManagement;
