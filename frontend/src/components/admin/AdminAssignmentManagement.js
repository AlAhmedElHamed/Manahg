import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './AdminAssignmentManagement.css';
import './AdminDashboard.css';

/**
 * AdminAssignmentManagement - Component for managing all assignments across the platform
 * 
 * Features:
 * - View all assignments across courses
 * - Filter and search assignments
 * - Review assignment statistics
 * - Edit assignment settings
 * - Delete assignments
 * - View submission analytics
 */
const AdminAssignmentManagement = () => {
  const { t } = useTranslation('admin');
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    // Fetch assignments data
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        // API call would go here
        // const response = await adminService.getAllAssignments();
        // setAssignments(response.data);
        
        // Mock data for now
        setAssignments([
          { 
            id: 1, 
            title: 'Final Project', 
            course: 'Web Development Fundamentals', 
            dueDate: '2025-07-15',
            submissions: 45, 
            avgGrade: 82,
            status: 'active'
          },
          { 
            id: 2, 
            title: 'React Component Library', 
            course: 'Advanced React', 
            dueDate: '2025-07-20',
            submissions: 32, 
            avgGrade: 78,
            status: 'active'
          },
          { 
            id: 3, 
            title: 'Responsive Layout Challenge', 
            course: 'Modern CSS', 
            dueDate: '2025-06-30',
            submissions: 28, 
            avgGrade: 85,
            status: 'past_due'
          },
        ]);
        setLoading(false);
      } catch (err) {
        setError('Failed to load assignments');
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  // Filter assignments based on search term and status
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         assignment.course.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || assignment.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const indexOfLastAssignment = currentPage * itemsPerPage;
  const indexOfFirstAssignment = indexOfLastAssignment - itemsPerPage;
  const currentAssignments = filteredAssignments.slice(indexOfFirstAssignment, indexOfLastAssignment);
  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);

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
        <h2>{t('admin.assignmentManagement', 'Assignment Management')}</h2>
        <p>{t('admin.assignmentManagementDesc', 'Manage all assignments across the platform')}</p>
      </div>

      {loading ? (
        <div className="loading-indicator">Loading assignments...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="admin-content">
          <div className="admin-toolbar">
            <div className="search-filter">
              <input 
                type="text" 
                placeholder={t('admin.searchAssignments', 'Search assignments...')} 
                className="search-input"
                value={searchTerm}
                onChange={handleSearchChange}
              />
              <select 
                className="filter-select"
                value={filterStatus}
                onChange={handleFilterChange}
              >
                <option value="all">{t('admin.allAssignments', 'All Assignments')}</option>
                <option value="active">{t('admin.active', 'Active')}</option>
                <option value="past_due">{t('admin.pastDue', 'Past Due')}</option>
                <option value="draft">{t('admin.draft', 'Draft')}</option>
              </select>
            </div>
            <button className="primary-button">
              {t('admin.createAssignment', 'Create Assignment')}
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.assignmentTitle', 'Assignment Title')}</th>
                <th>{t('admin.course', 'Course')}</th>
                <th>{t('admin.dueDate', 'Due Date')}</th>
                <th>{t('admin.submissions', 'Submissions')}</th>
                <th>{t('admin.avgGrade', 'Avg. Grade')}</th>
                <th>{t('admin.status', 'Status')}</th>
                <th>{t('admin.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {currentAssignments.map(assignment => (
                <tr key={assignment.id}>
                  <td>{assignment.title}</td>
                  <td>{assignment.course}</td>
                  <td>{formatDate(assignment.dueDate)}</td>
                  <td>{assignment.submissions}</td>
                  <td>{assignment.avgGrade}%</td>
                  <td>
                    <span className={`status-badge ${assignment.status}`}>
                      {assignment.status === 'active' ? 'Active' : 
                       assignment.status === 'past_due' ? 'Past Due' : 'Draft'}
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

          {filteredAssignments.length > 0 ? (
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
              {t('admin.noAssignmentsFound', 'No assignments found matching your criteria')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminAssignmentManagement;
