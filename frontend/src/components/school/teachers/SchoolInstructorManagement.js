import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaFilter, FaSortAmountDown, FaEllipsisV } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getTeachers } from '../../../services/schoolService';

const SchoolInstructorManagement = () => {
  const { t } = useTranslation('courses');
  const [teachers, setTeachers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch teachers data from API
    const fetchTeachers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Pass search and filter parameters to the API
        const teachersData = await getTeachers({
          search: searchQuery || undefined,
          status: filterStatus !== 'all' ? filterStatus : undefined
        });
        setTeachers(teachersData || []);
      } catch (error) {
        console.error('Error fetching teachers:', error);
        setError('Failed to load teachers. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeachers();
  }, [searchQuery, filterStatus]);

  // Filter teachers based on search query and status
  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          teacher.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || teacher.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Sort teachers
  const sortedTeachers = [...filteredTeachers].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === 'courses') {
      comparison = a.coursesCount - b.coursesCount;
    } else if (sortBy === 'students') {
      comparison = a.studentsCount - b.studentsCount;
    } else if (sortBy === 'rating') {
      comparison = a.rating - b.rating;
    } else if (sortBy === 'date') {
      comparison = new Date(a.joinedAt) - new Date(b.joinedAt);
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTeachers = sortedTeachers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedTeachers.length / itemsPerPage);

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

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'status-badge-success';
      case 'pending':
        return 'status-badge-warning';
      case 'inactive':
        return 'status-badge-danger';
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
            setTeachers([]);
            setIsLoading(true);
            getTeachers().then(data => {
              setTeachers(data || []);
              setIsLoading(false);
            }).catch(err => {
              console.error('Error retrying teacher fetch:', err);
              setError('Failed to load teachers. Please try again later.');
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
    <div className="teacher-management">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.instructorManagement', 'Instructor Management')}</h1>
          <p className="page-description">{t('school.instructorManagementDesc', 'Manage your school instructors, approve applications, and track instructor performance.')}</p>
        </div>
        <div className="header-actions">
          <Link to="/school/instructors/invite" className="primary-button">
            <FaPlus />
            <span>{t('school.inviteInstructor', 'Invite Instructor')}</span>
          </Link>
        </div>
      </div>

      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('common.searchInstructors', 'Search instructors...')}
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
              <div className="dropdown-item" onClick={() => setFilterStatus('pending')}>
                {t('common.pending', 'Pending')}
              </div>
              <div className="dropdown-item" onClick={() => setFilterStatus('inactive')}>
                {t('common.inactive', 'Inactive')}
              </div>
            </div>
          </div>
          <div className="sort-dropdown">
            <button className="sort-button">
              <FaSortAmountDown />
              <span>{t('common.sortBy', 'Sort by')}: {t(`common.${sortBy}`, sortBy)} ({sortOrder === 'asc' ? t('common.ascending', 'Ascending') : t('common.descending', 'Descending')})</span>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => handleSort('name')}>
                {t('common.name', 'Name')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('courses')}>
                {t('common.courses', 'Courses')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('students')}>
                {t('common.students', 'Students')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('rating')}>
                {t('common.rating', 'Rating')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('date')}>
                {t('common.joinDate', 'Join Date')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {currentTeachers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👨‍🏫</div>
          <h2>{t('school.noInstructors', 'No instructors found')}</h2>
          <p>{t('school.noInstructorsDesc', 'There are no instructors matching your search criteria.')}</p>
          {searchQuery || filterStatus !== 'all' ? (
            <button className="secondary-button" onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
            }}>
              {t('common.clearFilters', 'Clear filters')}
            </button>
          ) : (
            <Link to="/school/instructors/invite" className="primary-button">
              {t('school.inviteFirstInstructor', 'Invite your first instructor')}
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="teachers-table">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} className={sortBy === 'name' ? `sorted-${sortOrder}` : ''}>
                    {t('common.name', 'Name')}
                  </th>
                  <th>{t('common.email', 'Email')}</th>
                  <th onClick={() => handleSort('courses')} className={sortBy === 'courses' ? `sorted-${sortOrder}` : ''}>
                    {t('common.courses', 'Courses')}
                  </th>
                  <th onClick={() => handleSort('students')} className={sortBy === 'students' ? `sorted-${sortOrder}` : ''}>
                    {t('common.students', 'Students')}
                  </th>
                  <th onClick={() => handleSort('rating')} className={sortBy === 'rating' ? `sorted-${sortOrder}` : ''}>
                    {t('common.rating', 'Rating')}
                  </th>
                  <th onClick={() => handleSort('date')} className={sortBy === 'date' ? `sorted-${sortOrder}` : ''}>
                    {t('common.joinDate', 'Join Date')}
                  </th>
                  <th>{t('common.status', 'Status')}</th>
                  <th>{t('common.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {currentTeachers.map(teacher => (
                  <tr key={teacher.id}>
                    <td>
                      <div className="user-info">
                        <img src={teacher.avatar || '/images/avatar-placeholder.jpg'} alt={teacher.name} className="user-avatar" />
                        <span>{teacher.name}</span>
                      </div>
                    </td>
                    <td>{teacher.email}</td>
                    <td>{teacher.coursesCount}</td>
                    <td>{teacher.studentsCount}</td>
                    <td>
                      <div className="rating">
                        <span className="rating-value">{teacher.rating.toFixed(1)}</span>
                        <div className="rating-stars">
                          {/* Rating stars would go here */}
                        </div>
                      </div>
                    </td>
                    <td>{new Date(teacher.joinedAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(teacher.status)}`}>
                        {t(`common.${teacher.status}`, teacher.status)}
                      </span>
                    </td>
                    <td>
                      <div className="dropdown">
                        <button className="action-button">
                          <FaEllipsisV />
                        </button>
                        <div className="dropdown-menu">
                          <Link to={`/school/instructors/${teacher.id}`} className="dropdown-item">
                            {t('common.view', 'View')}
                          </Link>
                          <Link to={`/school/instructors/${teacher.id}/edit`} className="dropdown-item">
                            {t('common.edit', 'Edit')}
                          </Link>
                          <Link to={`/school/instructors/${teacher.id}/courses`} className="dropdown-item">
                            {t('common.viewCourses', 'View Courses')}
                          </Link>
                          {teacher.status === 'pending' && (
                            <>
                              <button className="dropdown-item text-success">
                                {t('common.approve', 'Approve')}
                              </button>
                              <button className="dropdown-item text-danger">
                                {t('common.reject', 'Reject')}
                              </button>
                            </>
                          )}
                          {teacher.status === 'active' && (
                            <button className="dropdown-item text-warning">
                              {t('common.deactivate', 'Deactivate')}
                            </button>
                          )}
                          {teacher.status === 'inactive' && (
                            <button className="dropdown-item text-success">
                              {t('common.activate', 'Activate')}
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

export default SchoolInstructorManagement;
