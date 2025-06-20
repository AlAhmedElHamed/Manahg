import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaFilter, FaSortAmountDown, FaEllipsisV, FaEye, FaEdit, FaTrash, FaCheck, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getCourses, deleteCourse, approveCourse, rejectCourse } from '../../../services/schoolService';

const SchoolCourseManagement = () => {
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
              <div className="dropdown-item" onClick={() => setFilterStatus('archived')}>
                {t('common.archived', 'Archived')}
              </div>
              <div className="dropdown-item" onClick={() => setFilterStatus('pending_approval')}>
                {t('common.pendingApproval', 'Pending Approval')}
              </div>
            </div>
          </div>
          <div className="sort-dropdown">
            <button className="sort-button">
              <FaSortAmountDown />
              <span>{t('common.sortBy', 'Sort by')}: {t(`common.${sortBy}`, sortBy)} ({sortOrder === 'asc' ? t('common.ascending', 'Ascending') : t('common.descending', 'Descending')})</span>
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

      {currentCourses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h2>{t('school.noCourses', 'No courses found')}</h2>
          <p>{t('school.noCoursesDesc', 'There are no courses matching your search criteria.')}</p>
          {searchQuery || filterStatus !== 'all' ? (
            <button className="secondary-button" onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
            }}>
              {t('common.clearFilters', 'Clear filters')}
            </button>
          ) : (
            <Link to="/school/courses/create" className="primary-button">
              {t('school.createFirstCourse', 'Create your first course')}
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="courses-grid">
            {currentCourses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-image">
                  <img src={course.thumbnail || '/images/course-placeholder.jpg'} alt={course.title} />
                  <div className={`status-badge ${getStatusBadgeClass(course.status)}`}>
                    {t(`common.${course.status}`, course.status)}
                  </div>
                </div>
                <div className="course-content">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-instructor">By {course.instructor.name}</p>
                  <div className="course-stats">
                    <div className="stat">
                      <span className="stat-value">{course.studentsCount}</span>
                      <span className="stat-label">{t('common.students', 'Students')}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">{course.rating.toFixed(1)}</span>
                      <span className="stat-label">{t('common.rating', 'Rating')}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">${course.price.toFixed(2)}</span>
                      <span className="stat-label">{t('common.price', 'Price')}</span>
                    </div>
                  </div>
                </div>
                <div className="course-actions">
                  <div className="dropdown">
                    <button className="action-button">
                      <FaEllipsisV />
                    </button>
                    <div className="dropdown-menu">
                      <Link to={`/school/courses/${course.id}`} className="dropdown-item">
                        <FaEye />
                        <span>{t('common.view', 'View')}</span>
                      </Link>
                      <Link to={`/school/courses/${course.id}/edit`} className="dropdown-item">
                        <FaEdit />
                        <span>{t('common.edit', 'Edit')}</span>
                      </Link>
                      <button 
                        className="dropdown-item text-danger" 
                        onClick={() => handleDeleteCourse(course.id)}
                        disabled={actionInProgress}
                      >
                        <FaTrash />
                        <span>{t('common.delete', 'Delete')}</span>
                      </button>
                      {course.status === 'pending_approval' && (
                        <>
                          <button 
                            className="dropdown-item text-success" 
                            onClick={async () => {
                              setActionInProgress(true);
                              try {
                                await approveCourse(course.id);
                                setCourses(courses.map(c => 
                                  c.id === course.id ? {...c, status: 'active'} : c
                                ));
                              } catch (error) {
                                console.error('Error approving course:', error);
                                setError('Failed to approve course. Please try again later.');
                              } finally {
                                setActionInProgress(false);
                              }
                            }}
                            disabled={actionInProgress}
                          >
                            <FaCheck />
                            <span>{t('common.approve', 'Approve')}</span>
                          </button>
                          <button 
                            className="dropdown-item text-danger" 
                            onClick={async () => {
                              setActionInProgress(true);
                              try {
                                await rejectCourse(course.id);
                                setCourses(courses.map(c => 
                                  c.id === course.id ? {...c, status: 'draft'} : c
                                ));
                              } catch (error) {
                                console.error('Error rejecting course:', error);
                                setError('Failed to reject course. Please try again later.');
                              } finally {
                                setActionInProgress(false);
                              }
                            }}
                            disabled={actionInProgress}
                          >
                            <FaTimes />
                            <span>{t('common.reject', 'Reject')}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                className="pagination-button" 
                onClick={() => paginate(currentPage - 1)} 
                disabled={currentPage === 1}
              >
                {t('common.previous', 'Previous')}
              </button>
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index}
                  className={`pagination-button ${currentPage === index + 1 ? 'active' : ''}`}
                  onClick={() => paginate(index + 1)}
                >
                  {index + 1}
                </button>
              ))}
              <button 
                className="pagination-button" 
                onClick={() => paginate(currentPage + 1)} 
                disabled={currentPage === totalPages}
              >
                {t('common.next', 'Next')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SchoolCourseManagement;
