import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaFilter, FaSortAmountDown, FaEllipsisV, FaUserGraduate, FaBook, FaEnvelope, FaPhone } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getStudents } from '../../../services/schoolService';

const SchoolStudentManagement = () => {
  const { t } = useTranslation('users');
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch students data from API
    const fetchStudents = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Pass search and filter parameters to the API
        const studentsData = await getStudents({
          search: searchQuery || undefined,
          status: filterStatus !== 'all' ? filterStatus : undefined
        });
        setStudents(studentsData || []);
      } catch (error) {
        console.error('Error fetching students:', error);
        setError('Failed to load students. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudents();
  }, [searchQuery, filterStatus]);

  // Filter students based on search query and status
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Sort students
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === 'courses') {
      comparison = a.coursesEnrolled - b.coursesEnrolled;
    } else if (sortBy === 'progress') {
      comparison = a.averageProgress - b.averageProgress;
    } else if (sortBy === 'date') {
      comparison = new Date(a.enrollmentDate) - new Date(b.enrollmentDate);
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = sortedStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedStudents.length / itemsPerPage);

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
            setStudents([]);
            setIsLoading(true);
            getStudents().then(data => {
              setStudents(data || []);
              setIsLoading(false);
            }).catch(err => {
              console.error('Error retrying student fetch:', err);
              setError('Failed to load students. Please try again later.');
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
    <div className="student-management">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.studentManagement', 'Student Management')}</h1>
          <p className="page-description">{t('school.studentManagementDesc', 'Manage your school students, track their progress, and view their enrollment details.')}</p>
        </div>
        <div className="header-actions">
          <Link to="/school/students/invite" className="primary-button">
            <FaPlus />
            <span>{t('school.inviteStudent', 'Invite Student')}</span>
          </Link>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUserGraduate />
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{students.length}</h3>
            <p className="stat-label">{t('school.totalStudents', 'Total Students')}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaBook />
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{students.reduce((total, student) => total + student.coursesEnrolled, 0)}</h3>
            <p className="stat-label">{t('school.totalEnrollments', 'Total Enrollments')}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <div className="progress-circle">
              {Math.round(students.reduce((total, student) => total + student.averageProgress, 0) / (students.length || 1))}%
            </div>
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{Math.round(students.reduce((total, student) => total + student.averageProgress, 0) / (students.length || 1))}%</h3>
            <p className="stat-label">{t('school.averageProgress', 'Average Progress')}</p>
          </div>
        </div>
      </div>

      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('common.searchStudents', 'Search students...')}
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
              <div className="dropdown-item" onClick={() => handleSort('progress')}>
                {t('common.progress', 'Progress')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('date')}>
                {t('common.enrollmentDate', 'Enrollment Date')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {currentStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👨‍🎓</div>
          <h2>{t('school.noStudents', 'No students found')}</h2>
          <p>{t('school.noStudentsDesc', 'There are no students matching your search criteria.')}</p>
          {searchQuery || filterStatus !== 'all' ? (
            <button className="secondary-button" onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
            }}>
              {t('common.clearFilters', 'Clear filters')}
            </button>
          ) : (
            <Link to="/school/students/invite" className="primary-button">
              {t('school.inviteFirstStudent', 'Invite your first student')}
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="students-table">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} className={sortBy === 'name' ? `sorted-${sortOrder}` : ''}>
                    {t('common.name', 'Name')}
                  </th>
                  <th>{t('common.email', 'Email')}</th>
                  <th onClick={() => handleSort('courses')} className={sortBy === 'courses' ? `sorted-${sortOrder}` : ''}>
                    {t('common.coursesEnrolled', 'Courses Enrolled')}
                  </th>
                  <th onClick={() => handleSort('progress')} className={sortBy === 'progress' ? `sorted-${sortOrder}` : ''}>
                    {t('common.progress', 'Progress')}
                  </th>
                  <th onClick={() => handleSort('date')} className={sortBy === 'date' ? `sorted-${sortOrder}` : ''}>
                    {t('common.enrollmentDate', 'Enrollment Date')}
                  </th>
                  <th>{t('common.status', 'Status')}</th>
                  <th>{t('common.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {currentStudents.map(student => (
                  <tr key={student.id}>
                    <td>
                      <div className="user-info">
                        <img src={student.avatar || '/images/avatar-placeholder.jpg'} alt={student.name} className="user-avatar" />
                        <span>{student.name}</span>
                      </div>
                    </td>
                    <td>{student.email}</td>
                    <td>{student.coursesEnrolled}</td>
                    <td>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${student.averageProgress}%` }}
                        ></div>
                        <span className="progress-text">{student.averageProgress}%</span>
                      </div>
                    </td>
                    <td>{new Date(student.enrollmentDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(student.status)}`}>
                        {t(`common.${student.status}`, student.status)}
                      </span>
                    </td>
                    <td>
                      <div className="dropdown">
                        <button className="action-button">
                          <FaEllipsisV />
                        </button>
                        <div className="dropdown-menu">
                          <Link to={`/school/students/${student.id}`} className="dropdown-item">
                            {t('common.view', 'View')}
                          </Link>
                          <Link to={`/school/students/${student.id}/edit`} className="dropdown-item">
                            {t('common.edit', 'Edit')}
                          </Link>
                          <Link to={`/school/students/${student.id}/courses`} className="dropdown-item">
                            {t('common.viewCourses', 'View Courses')}
                          </Link>
                          <button className="dropdown-item">
                            <FaEnvelope />
                            <span>{t('common.sendEmail', 'Send Email')}</span>
                          </button>
                          <button className="dropdown-item">
                            <FaPhone />
                            <span>{t('common.call', 'Call')}</span>
                          </button>
                          {student.status === 'active' ? (
                            <button className="dropdown-item text-warning">
                              {t('common.deactivate', 'Deactivate')}
                            </button>
                          ) : (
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

export default SchoolStudentManagement;
