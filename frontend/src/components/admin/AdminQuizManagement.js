import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './AdminQuizManagement.css';
import './AdminDashboard.css';

/**
 * AdminQuizManagement - Component for managing all quizzes across the platform
 * 
 * Features:
 * - View all quizzes across courses
 * - Filter and search quizzes
 * - Review quiz statistics
 * - Edit quiz settings
 * - Delete quizzes
 * - View quiz analytics
 */
const AdminQuizManagement = () => {
  const { t } = useTranslation('admin');
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    // Fetch quizzes data
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        // API call would go here
        // const response = await adminService.getAllQuizzes();
        // setQuizzes(response.data);
        
        // Mock data for now
        setQuizzes([
          { 
            id: 1, 
            title: 'JavaScript Basics', 
            course: 'Web Development Fundamentals', 
            questions: 15, 
            attempts: 230, 
            avgScore: 78,
            status: 'active'
          },
          { 
            id: 2, 
            title: 'React Hooks', 
            course: 'Advanced React', 
            questions: 10, 
            attempts: 145, 
            avgScore: 82,
            status: 'active'
          },
          { 
            id: 3, 
            title: 'CSS Grid Layout', 
            course: 'Modern CSS', 
            questions: 8, 
            attempts: 98, 
            avgScore: 65,
            status: 'inactive'
          },
        ]);
        setLoading(false);
      } catch (err) {
        setError('Failed to load quizzes');
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  // Filter quizzes based on search term and status
  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         quiz.course.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || quiz.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const indexOfLastQuiz = currentPage * itemsPerPage;
  const indexOfFirstQuiz = indexOfLastQuiz - itemsPerPage;
  const currentQuizzes = filteredQuizzes.slice(indexOfFirstQuiz, indexOfLastQuiz);
  const totalPages = Math.ceil(filteredQuizzes.length / itemsPerPage);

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

  return (
    <div className="admin-component">
      <div className="admin-header">
        <h2>{t('admin.quizManagement', 'Quiz Management')}</h2>
        <p>{t('admin.quizManagementDesc', 'Manage all quizzes across the platform')}</p>
      </div>

      {loading ? (
        <div className="loading-indicator">Loading quizzes...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="admin-content">
          <div className="admin-toolbar">
            <div className="search-filter">
              <input 
                type="text" 
                placeholder={t('admin.searchQuizzes', 'Search quizzes...')} 
                className="search-input"
                value={searchTerm}
                onChange={handleSearchChange}
              />
              <select 
                className="filter-select"
                value={filterStatus}
                onChange={handleFilterChange}
              >
                <option value="all">{t('admin.allQuizzes', 'All Quizzes')}</option>
                <option value="active">{t('admin.active', 'Active')}</option>
                <option value="inactive">{t('admin.inactive', 'Inactive')}</option>
                <option value="draft">{t('admin.draft', 'Draft')}</option>
              </select>
            </div>
            <button className="primary-button">
              {t('admin.createQuiz', 'Create Quiz')}
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.quizTitle', 'Quiz Title')}</th>
                <th>{t('admin.course', 'Course')}</th>
                <th>{t('admin.questions', 'Questions')}</th>
                <th>{t('admin.attempts', 'Attempts')}</th>
                <th>{t('admin.avgScore', 'Avg. Score')}</th>
                <th>{t('admin.status', 'Status')}</th>
                <th>{t('admin.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {currentQuizzes.map(quiz => (
                <tr key={quiz.id}>
                  <td>{quiz.title}</td>
                  <td>{quiz.course}</td>
                  <td>{quiz.questions}</td>
                  <td>{quiz.attempts}</td>
                  <td>{quiz.avgScore}%</td>
                  <td>
                    <span className={`status-badge ${quiz.status}`}>
                      {quiz.status}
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

          {filteredQuizzes.length > 0 ? (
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
              {t('admin.noQuizzesFound', 'No quizzes found matching your criteria')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminQuizManagement;
