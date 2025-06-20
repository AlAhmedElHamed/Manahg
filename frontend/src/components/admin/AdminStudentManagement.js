import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './AdminStudentManagement.css';
import './AdminDashboard.css';

/**
 * AdminStudentManagement - Component for managing all students across the platform
 * 
 * Features:
 * - View all students across schools
 * - Filter and search students
 * - View student details and enrollment history
 * - Manage student accounts
 * - View student progress and analytics
 */
const AdminStudentManagement = () => {
  const { t } = useTranslation('admin');
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    // Fetch students data
    const fetchStudents = async () => {
      try {
        setLoading(true);
        // API call would go here
        // const response = await adminService.getAllStudents();
        // setStudents(response.data);
        
        // Mock data for now
        setStudents([
          { 
            id: 1, 
            name: 'John Smith', 
            email: 'john.smith@example.com',
            school: 'Tech Academy',
            enrolledCourses: 3,
            lastActive: '2025-06-18',
            status: 'active'
          },
          { 
            id: 2, 
            name: 'Emily Johnson', 
            email: 'emily.j@example.com',
            school: 'Design School',
            enrolledCourses: 2,
            lastActive: '2025-06-15',
            status: 'active'
          },
          { 
            id: 3, 
            name: 'Michael Brown', 
            email: 'michael.b@example.com',
            school: 'Business Institute',
            enrolledCourses: 1,
            lastActive: '2025-05-30',
            status: 'inactive'
          },
          { 
            id: 4, 
            name: 'Sarah Wilson', 
            email: 'sarah.w@example.com',
            school: 'Tech Academy',
            enrolledCourses: 4,
            lastActive: '2025-06-19',
            status: 'active'
          },
        ]);
        setLoading(false);
      } catch (err) {
        setError('Failed to load students');
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Filter students based on search term and status
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.school.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const indexOfLastStudent = currentPage * itemsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFilterChange = (e) => {
    setFilterStatus(e.target.value);
    setCurrentPage(1); // Reset to first page on filter change
  };

  // Format date to display in a user-friendly format
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="admin-component">
      <div className="admin-header">
        <h2>{t('admin.studentManagement', 'Student Management')}</h2>
        <p>{t('admin.studentManagementDesc', 'Manage all students across the platform')}</p>
      </div>

      {loading ? (
        <div className="loading-indicator">Loading students...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="admin-content">
          <div className="admin-toolbar">
            <div className="search-filter">
              <input 
                type="text" 
                placeholder={t('admin.searchStudents', 'Search students...')} 
                className="search-input"
                value={searchTerm}
                onChange={handleSearchChange}
              />
              <select 
                className="filter-select"
                value={filterStatus}
                onChange={handleFilterChange}
              >
                <option value="all">{t('admin.allStudents', 'All Students')}</option>
                <option value="active">{t('admin.active', 'Active')}</option>
                <option value="inactive">{t('admin.inactive', 'Inactive')}</option>
              </select>
            </div>
            <button className="primary-button">
              {t('admin.addStudent', 'Add Student')}
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.name', 'Name')}</th>
                <th>{t('admin.email', 'Email')}</th>
                <th>{t('admin.school', 'School')}</th>
                <th>{t('admin.enrolledCourses', 'Enrolled Courses')}</th>
                <th>{t('admin.lastActive', 'Last Active')}</th>
                <th>{t('admin.status', 'Status')}</th>
                <th>{t('admin.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {currentStudents.map(student => (
                <tr key={student.id}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.school}</td>
                  <td>{student.enrolledCourses}</td>
                  <td>{formatDate(student.lastActive)}</td>
                  <td>
                    <span className={`status-badge ${student.status}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="action-buttons">
                    <button className="icon-button view-button">View</button>
                    <button className="icon-button edit-button">Edit</button>
                    <button className="icon-button delete-button">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredStudents.length > 0 ? (
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                &lt; Previous
              </button>
              <span>
                {t('admin.pageInfo', 'Page {{current}} of {{total}}', { 
                  current: currentPage, 
                  total: totalPages 
                })}
              </span>
              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next &gt;
              </button>
            </div>
          ) : (
            <div className="no-results">
              {t('admin.noStudentsFound', 'No students found matching your criteria')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminStudentManagement;
