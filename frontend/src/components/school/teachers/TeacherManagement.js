import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaFilter, FaSortAmountDown, FaEllipsisV } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getTeachers } from '../../../services/schoolService';

const TeacherManagement = () => {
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
                          teacher.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          teacher.department.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || teacher.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Sort teachers
  const sortedTeachers = [...filteredTeachers].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === 'department') {
      comparison = a.department.localeCompare(b.department);
    } else if (sortBy === 'courses') {
      comparison = a.courses - b.courses;
    } else if (sortBy === 'students') {
      comparison = a.students - b.students;
    } else if (sortBy === 'rating') {
      comparison = a.rating - b.rating;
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
      </div>
    );
  }
  
  return (
    <div className="teacher-management">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.teacherManagement', 'Teacher Management')}</h1>
          <p className="page-description">{t('school.teacherManagementDesc', 'Manage your school teachers, view their performance, and invite new teachers.')}</p>
        </div>
        <div className="header-actions">
          <Link to="/school/teachers/invite" className="primary-button">
            <FaPlus />
            <span>{t('school.inviteTeacher', 'Invite Teacher')}</span>
          </Link>
        </div>
      </div>

      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('common.searchTeachers', 'Search teachers...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-options">
          <div className="filter-dropdown">
            <button className="filter-button">
              <FaFilter />
              <span>{t('common.status', 'Status')}: {filterStatus === 'all' ? t('common.all', 'All') : filterStatus}</span>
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
          <div className="filter-dropdown">
            <button className="filter-button">
              <FaSortAmountDown />
              <span>{t('common.sortBy', 'Sort By')}: {t(`common.${sortBy}`, sortBy)}</span>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => handleSort('name')}>
                {t('common.name', 'Name')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('department')}>
                {t('common.department', 'Department')}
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
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>
                {t('common.name', 'Name')}
                {sortBy === 'name' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('department')}>
                {t('common.department', 'Department')}
                {sortBy === 'department' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('courses')}>
                {t('common.courses', 'Courses')}
                {sortBy === 'courses' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('students')}>
                {t('common.students', 'Students')}
                {sortBy === 'students' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('rating')}>
                {t('common.rating', 'Rating')}
                {sortBy === 'rating' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th>{t('common.status', 'Status')}</th>
              <th>{t('common.actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {currentTeachers.map(teacher => (
              <tr key={teacher.id}>
                <td>
                  <div className="teacher-info">
                    <img 
                      src={teacher.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=random`} 
                      alt={teacher.name} 
                      className="teacher-avatar"
                    />
                    <div className="teacher-details">
                      <div className="teacher-name">{teacher.name}</div>
                      <div className="teacher-email">{teacher.email}</div>
                    </div>
                  </div>
                </td>
                <td>{teacher.department}</td>
                <td>{teacher.courses}</td>
                <td>{teacher.students}</td>
                <td>
                  <div className="rating-display">
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} className={star <= Math.round(teacher.rating) ? 'star filled' : 'star'}>★</span>
                      ))}
                    </div>
                    <span className="rating-value">{teacher.rating.toFixed(1)}</span>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${teacher.status}`}>
                    {t(`common.${teacher.status}`, teacher.status)}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <Link to={`/school/teachers/${teacher.id}`} className="action-button view">
                      {t('common.view', 'View')}
                    </Link>
                    <Link to={`/school/teachers/${teacher.id}/edit`} className="action-button edit">
                      {t('common.edit', 'Edit')}
                    </Link>
                    <div className="action-dropdown">
                      <button className="action-button more">
                        <FaEllipsisV />
                      </button>
                      <div className="dropdown-menu">
                        <div className="dropdown-item">
                          {t('common.message', 'Message')}
                        </div>
                        <div className="dropdown-item">
                          {teacher.status === 'active' 
                            ? t('common.deactivate', 'Deactivate') 
                            : t('common.activate', 'Activate')}
                        </div>
                        <div className="dropdown-item danger">
                          {t('common.remove', 'Remove')}
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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

export default TeacherManagement;

