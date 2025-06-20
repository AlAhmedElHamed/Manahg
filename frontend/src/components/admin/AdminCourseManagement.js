import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './AdminCourseManagement.css';
import './AdminDashboard.css';

/**
 * AdminCourseManagement - Component for managing all courses across the platform
 * 
 * Features:
 * - View all courses across schools and instructors
 * - Filter and search courses
 * - Approve/reject courses
 * - Edit course details
 * - Delete courses
 * - View course analytics
 */
const AdminCourseManagement = () => {
  const { t } = useTranslation('admin');
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch courses data
    const fetchCourses = async () => {
      try {
        setLoading(true);
        // API call would go here
        // const response = await adminService.getAllCourses();
        // setCourses(response.data);
        
        // Mock data for now
        setCourses([
          { id: 1, title: 'React Fundamentals', school: 'Tech Academy', instructor: 'John Doe', status: 'published', students: 120 },
          { id: 2, title: 'Advanced JavaScript', school: 'Code School', instructor: 'Jane Smith', status: 'pending', students: 0 },
        ]);
        setLoading(false);
      } catch (err) {
        setError('Failed to load courses');
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <div className="admin-component">
      <div className="admin-header">
        <h2>{t('admin.courseManagement', 'Course Management')}</h2>
        <p>{t('admin.courseManagementDesc', 'Manage all courses across the platform')}</p>
      </div>

      {loading ? (
        <div className="loading-indicator">Loading courses...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="admin-content">
          <div className="admin-toolbar">
            <div className="search-filter">
              <input 
                type="text" 
                placeholder={t('admin.searchCourses', 'Search courses...')} 
                className="search-input"
              />
              <select className="filter-select">
                <option value="all">{t('admin.allCourses', 'All Courses')}</option>
                <option value="published">{t('admin.published', 'Published')}</option>
                <option value="pending">{t('admin.pending', 'Pending')}</option>
                <option value="draft">{t('admin.draft', 'Draft')}</option>
              </select>
            </div>
            <button className="primary-button">
              {t('admin.addCourse', 'Add Course')}
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.courseTitle', 'Course Title')}</th>
                <th>{t('admin.school', 'School')}</th>
                <th>{t('admin.instructor', 'Instructor')}</th>
                <th>{t('admin.status', 'Status')}</th>
                <th>{t('admin.students', 'Students')}</th>
                <th>{t('admin.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id}>
                  <td>{course.title}</td>
                  <td>{course.school}</td>
                  <td>{course.instructor}</td>
                  <td>
                    <span className={`status-badge ${course.status}`}>
                      {course.status}
                    </span>
                  </td>
                  <td>{course.students}</td>
                  <td className="action-buttons">
                    <button className="icon-button view-button">View</button>
                    <button className="icon-button edit-button">Edit</button>
                    <button className="icon-button delete-button">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <button disabled>&lt; Previous</button>
            <span>Page 1 of 1</span>
            <button disabled>Next &gt;</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourseManagement;
