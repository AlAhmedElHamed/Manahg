import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaFilter, FaSortAmountDown, FaEllipsisV, FaUserGraduate, FaBook, FaEnvelope, FaPhone } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { generateMockStudents } from '../../../utils/mockDataIntegration';

const StudentManagement = () => {
  const { t } = useTranslation();
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch students data (using mock data for now)
    const fetchStudents = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call
        const mockStudents = generateMockStudents(30).map(student => ({
          ...student,
          status: ['active', 'inactive', 'pending'][Math.floor(Math.random() * 3)],
          enrollmentDate: getRandomDate(new Date(2022, 0, 1), new Date()),
          courses: Math.floor(Math.random() * 5) + 1,
          lastActive: getRandomDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date(), true),
          phone: getRandomPhone()
        }));
        setStudents(mockStudents);
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudents();
  }, []);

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
    } else if (sortBy === 'email') {
      comparison = a.email.localeCompare(b.email);
    } else if (sortBy === 'date') {
      comparison = new Date(a.enrollmentDate) - new Date(b.enrollmentDate);
    } else if (sortBy === 'courses') {
      comparison = a.courses - b.courses;
    } else if (sortBy === 'progress') {
      comparison = a.progress - b.progress;
    } else if (sortBy === 'lastActive') {
      comparison = new Date(a.lastActive) - new Date(b.lastActive);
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
      case 'pending':
        return 'status-badge-warning';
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

  return (
    <div className="student-management">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.studentManagement', 'Student Management')}</h1>
          <p className="page-description">{t('school.studentManagementDesc', 'Manage your school students, track their progress, and handle enrollments.')}</p>
        </div>
        <div className="header-actions">
          <Link to="/school/students/enroll" className="primary-button">
            <FaPlus />
            <span>{t('school.enrollStudent', 'Enroll Student')}</span>
          </Link>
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
              <div className="dropdown-item" onClick={() => setFilterStatus('pending')}>
                {t('common.pending', 'Pending')}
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
              <div className="dropdown-item" onClick={() => handleSort('email')}>
                {t('common.email', 'Email')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('date')}>
                {t('common.enrollmentDate', 'Enrollment Date')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('courses')}>
                {t('common.courses', 'Courses')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('progress')}>
                {t('common.progress', 'Progress')}
              </div>
              <div className="dropdown-item" onClick={() => handleSort('lastActive')}>
                {t('common.lastActive', 'Last Active')}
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
              <th onClick={() => handleSort('email')}>
                {t('common.contact', 'Contact')}
                {sortBy === 'email' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('date')}>
                {t('common.enrollmentDate', 'Enrollment Date')}
                {sortBy === 'date' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('courses')}>
                {t('common.courses', 'Courses')}
                {sortBy === 'courses' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('progress')}>
                {t('common.progress', 'Progress')}
                {sortBy === 'progress' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th onClick={() => handleSort('lastActive')}>
                {t('common.lastActive', 'Last Active')}
                {sortBy === 'lastActive' && (
                  <span className="sort-indicator">{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </th>
              <th>{t('common.status', 'Status')}</th>
              <th>{t('common.actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {currentStudents.map(student => (
              <tr key={student.id}>
                <td>
                  <div className="student-info">
                    <img 
                      src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random`} 
                      alt={student.name} 
                      className="student-avatar"
                    />
                    <div className="student-details">
                      <div className="student-name">{student.name}</div>
                      <div className="student-id">ID: {student.id}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="contact-info">
                    <div className="contact-item">
                      <FaEnvelope className="contact-icon" />
                      <span>{student.email}</span>
                    </div>
                    {student.phone && (
                      <div className="contact-item">
                        <FaPhone className="contact-icon" />
                        <span>{student.phone}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td>{student.enrollmentDate}</td>
                <td>
                  <div className="courses-info">
                    <FaBook className="courses-icon" />
                    <span>{student.courses} {t('common.courses', 'Courses')}</span>
                  </div>
                </td>
                <td>
                  <div className="progress-container">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${student.progress}%` }}
                    ></div>
                    <span className="progress-text">{student.progress}%</span>
                  </div>
                </td>
                <td>{student.lastActive}</td>
                <td>
                  <span className={`status-badge ${getStatusBadgeClass(student.status)}`}>
                    {t(`common.${student.status}`, student.status)}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <Link to={`/school/students/${student.id}`} className="action-button view">
                      {t('common.view', 'View')}
                    </Link>
                    <div className="action-dropdown">
                      <button className="action-button more">
                        <FaEllipsisV />
                      </button>
                      <div className="dropdown-menu">
                        <div className="dropdown-item">
                          <span>{t('common.message', 'Message')}</span>
                        </div>
                        <div className="dropdown-item">
                          <span>{t('school.enrollInCourse', 'Enroll in Course')}</span>
                        </div>
                        {student.status === 'active' ? (
                          <div className="dropdown-item">
                            <span>{t('common.deactivate', 'Deactivate')}</span>
                          </div>
                        ) : (
                          <div className="dropdown-item">
                            <span>{t('common.activate', 'Activate')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredStudents.length === 0 && (
        <div className="no-results">
          <p>{t('school.noStudentsFound', 'No students found matching your criteria.')}</p>
          <Link to="/school/students/enroll" className="create-button">
            <FaPlus />
            <span>{t('school.enrollStudent', 'Enroll Student')}</span>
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

// Helper functions for generating random data
function getRandomDate(start, end, includeTime = false) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  
  if (includeTime) {
    const now = new Date();
    const diff = now - date;
    
    // If less than a day
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = Math.floor(diff / (60 * 60 * 1000));
      return hours <= 1 ? 'Just now' : `${hours} hours ago`;
    }
    
    // If less than a week
    if (diff < 7 * 24 * 60 * 60 * 1000) {
      const days = Math.floor(diff / (24 * 60 * 60 * 1000));
      return `${days} days ago`;
    }
  }
  
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getRandomPhone() {
  return `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
}

export default StudentManagement;
