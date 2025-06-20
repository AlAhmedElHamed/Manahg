import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardService from '../../services/dashboard.service';
import { getCourses } from '../../services/courseService';
import AnalyticsService from '../../services/analytics.service';

const InstructorDashboardHome = () => {
  const [dashboardData, setDashboardData] = useState({
    courses: [],
    analytics: null,
    overview: null,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch instructor-specific data
      const [coursesData, overviewData, analyticsData] = await Promise.all([
        getCourses({ instructor: true }), // Assuming instructor filter
        DashboardService.getDashboardOverview(),
        AnalyticsService.getCoursePerformance()
      ]);

      // Mock recent activity data (would come from API in real implementation)
      const recentActivity = [
        {
          id: 1,
          type: 'course_completion',
          message: 'Student John completed "Advanced React Patterns"',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 2,
          type: 'new_enrollment',
          message: 'New student enrolled in "JavaScript Fundamentals"',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 3,
          type: 'quiz_submission',
          message: 'Quiz submitted for "Node.js Basics" - Chapter 3',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
        }
      ];

      setDashboardData({
        courses: coursesData || [],
        analytics: analyticsData,
        overview: overviewData,
        recentActivity
      });
    } catch (err) {
      console.error('Error fetching instructor dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'course_completion':
        return '🎓';
      case 'new_enrollment':
        return '👤';
      case 'quiz_submission':
        return '📝';
      default:
        return '📊';
    }
  };

  if (loading) {
    return (
      <div className="instructor-dashboard-home">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading instructor dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="instructor-dashboard-home">
        <div className="error-message">
          <h3>Error Loading Dashboard</h3>
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="instructor-dashboard-home">
      <div className="dashboard-header">
        <h1>Instructor Dashboard</h1>
        <p>Welcome back! Here's an overview of your teaching activities.</p>
      </div>

      {/* Quick Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <h3>{dashboardData.courses.length}</h3>
            <p>Active Courses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{dashboardData.overview?.totalStudents || 0}</h3>
            <p>Total Students</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>{dashboardData.analytics?.averageRating || '4.8'}</h3>
            <p>Average Rating</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>{dashboardData.overview?.completionRate || '85'}%</h3>
            <p>Completion Rate</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* My Courses */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>My Courses</h2>
            <Link to="/instructor/courses" className="view-all-link">
              View All Courses →
            </Link>
          </div>
          <div className="courses-grid">
            {dashboardData.courses.slice(0, 4).map(course => (
              <div key={course.id} className="course-card">
                <div className="course-image">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} />
                  ) : (
                    <div className="course-placeholder">📚</div>
                  )}
                </div>
                <div className="course-info">
                  <h4>{course.title}</h4>
                  <p className="course-students">{course.enrolledCount || 0} students</p>
                  <div className="course-actions">
                    <Link to={`/instructor/courses/${course.id}`} className="btn-primary">
                      Manage
                    </Link>
                    <Link to={`/instructor/courses/${course.id}/analytics`} className="btn-secondary">
                      Analytics
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {dashboardData.courses.length === 0 && (
            <div className="empty-state">
              <p>No courses created yet.</p>
              <Link to="/instructor/courses/create" className="btn-primary">
                Create Your First Course
              </Link>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Activity</h2>
            <Link to="/instructor/activity" className="view-all-link">
              View All Activity →
            </Link>
          </div>
          <div className="activity-list">
            {dashboardData.recentActivity.map(activity => (
              <div key={activity.id} className="activity-item">
                <div className="activity-icon">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="activity-content">
                  <p>{activity.message}</p>
                  <span className="activity-time">{formatDate(activity.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/instructor/courses/create" className="action-card">
              <div className="action-icon">➕</div>
              <h3>Create Course</h3>
              <p>Start building a new course</p>
            </Link>
            <Link to="/instructor/students" className="action-card">
              <div className="action-icon">👥</div>
              <h3>Manage Students</h3>
              <p>View and manage your students</p>
            </Link>
            <Link to="/instructor/analytics" className="action-card">
              <div className="action-icon">📊</div>
              <h3>View Analytics</h3>
              <p>Track course performance</p>
            </Link>
            <Link to="/instructor/settings" className="action-card">
              <div className="action-icon">⚙️</div>
              <h3>Settings</h3>
              <p>Configure your preferences</p>
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .instructor-dashboard-home {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .dashboard-header {
          margin-bottom: 30px;
        }

        .dashboard-header h1 {
          color: #333;
          margin-bottom: 8px;
        }

        .dashboard-header p {
          color: #666;
          font-size: 16px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: white;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .stat-icon {
          font-size: 32px;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border-radius: 12px;
        }

        .stat-content h3 {
          font-size: 28px;
          font-weight: bold;
          color: #333;
          margin: 0;
        }

        .stat-content p {
          color: #666;
          margin: 4px 0 0 0;
          font-size: 14px;
        }

        .dashboard-content {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .dashboard-section {
          background: white;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .section-header h2 {
          color: #333;
          margin: 0;
        }

        .view-all-link {
          color: #007bff;
          text-decoration: none;
          font-weight: 500;
        }

        .view-all-link:hover {
          text-decoration: underline;
        }

        .courses-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }

        .course-card {
          border: 1px solid #e9ecef;
          border-radius: 8px;
          overflow: hidden;
          transition: transform 0.2s;
        }

        .course-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .course-image {
          height: 160px;
          background: #f8f9fa;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .course-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .course-placeholder {
          font-size: 48px;
        }

        .course-info {
          padding: 16px;
        }

        .course-info h4 {
          margin: 0 0 8px 0;
          color: #333;
        }

        .course-students {
          color: #666;
          font-size: 14px;
          margin: 0 0 16px 0;
        }

        .course-actions {
          display: flex;
          gap: 8px;
        }

        .btn-primary, .btn-secondary {
          padding: 8px 16px;
          border-radius: 6px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          text-align: center;
          flex: 1;
        }

        .btn-primary {
          background: #007bff;
          color: white;
        }

        .btn-secondary {
          background: #6c757d;
          color: white;
        }

        .btn-primary:hover {
          background: #0056b3;
        }

        .btn-secondary:hover {
          background: #545b62;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .activity-icon {
          font-size: 20px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border-radius: 50%;
        }

        .activity-content p {
          margin: 0 0 4px 0;
          color: #333;
        }

        .activity-time {
          font-size: 12px;
          color: #666;
        }

        .quick-actions {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .action-card {
          padding: 20px;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          text-decoration: none;
          color: inherit;
          text-align: center;
          transition: all 0.2s;
        }

        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          text-decoration: none;
          color: inherit;
        }

        .action-icon {
          font-size: 32px;
          margin-bottom: 12px;
        }

        .action-card h3 {
          margin: 0 0 8px 0;
          color: #333;
        }

        .action-card p {
          margin: 0;
          color: #666;
          font-size: 14px;
        }

        .empty-state {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-message {
          text-align: center;
          padding: 40px;
        }

        .error-message h3 {
          color: #dc3545;
          margin-bottom: 16px;
        }

        .retry-btn {
          background: #007bff;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }

        .retry-btn:hover {
          background: #0056b3;
        }

        @media (max-width: 768px) {
          .instructor-dashboard-home {
            padding: 16px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .courses-grid {
            grid-template-columns: 1fr;
          }

          .quick-actions {
            grid-template-columns: repeat(2, 1fr);
          }

          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default InstructorDashboardHome;