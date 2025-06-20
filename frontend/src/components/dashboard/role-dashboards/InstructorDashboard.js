import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUsers, FaBook, FaChartLine, FaMoneyBillWave, FaEdit } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';

const InstructorDashboard = () => {
  const { t } = useTranslation('instructor');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [instructorStats, setInstructorStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    totalCourses: 0,
    publishedCourses: 0,
    totalRevenue: 0,
    revenueGrowth: 0,
    averageRating: 0,
    totalReviews: 0
  });
  const [courses, setCourses] = useState([]);
  
  useEffect(() => {
    const fetchInstructorData = async () => {
      setLoading(true);
      try {
        // Fetch instructor stats
        const statsResponse = await axios.get('/api/instructor/dashboard/stats');
        setInstructorStats(statsResponse.data);
        
        // Fetch instructor courses
        const coursesResponse = await axios.get('/api/instructor/courses');
        setCourses(coursesResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching instructor dashboard data:', err);
        setError(err.message || 'Failed to load dashboard data');
        setLoading(false);
      }
    };
    
    fetchInstructorData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dashboard-container error-state">
        <div className="error-message">
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="dashboard-container">
      <div className="dashboard-header instructor-dashboard-header" style={{backgroundColor: '#f0f9ff', padding: '20px', borderRadius: '8px'}}>
        <div>
          <div className="dashboard-role-indicator instructor-role" style={{backgroundColor: '#0ea5e9'}}>Instructor Dashboard</div>
          <h1 style={{color: '#0369a1'}}>{t('instructor:instructor.dashboard')}</h1>
          <p className="dashboard-subtitle">{t('instructor:instructor.welcomeInstructor')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon students-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('instructor:instructor.totalStudents')}</h3>
              <p className="stat-value">{instructorStats.totalStudents.toLocaleString()}</p>
              <p className="stat-change positive">+{instructorStats.studentGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon courses-icon">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('instructor:instructor.totalCourses')}</h3>
              <p className="stat-value">{instructorStats.totalCourses}</p>
              <p className="stat-change positive">+{instructorStats.courseGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('instructor:instructor.totalRevenue')}</h3>
              <p className="stat-value">${instructorStats.totalRevenue.toLocaleString()}</p>
              <p className="stat-change positive">+{instructorStats.revenueGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon rating-icon">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('instructor:instructor.averageRating')}</h3>
              <p className="stat-value">{instructorStats.averageRating}/5</p>
              <p className="stat-change positive">+{instructorStats.ratingGrowth}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid instructor-grid">
        <div className="dashboard-card course-management">
          <h2>{t('instructor:instructor.yourCourses')}</h2>
          <div className="card-content">
            <div className="course-list">
              {courses.map((course, index) => (
                <div className="course-item" key={index}>
                  <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                  <div className="course-details">
                    <h3>{course.title}</h3>
                    <div className="course-stats">
                      <span className="stat">
                        <FaUsers /> {course.students}
                      </span>
                      <span className="stat">
                        <FaChartLine /> {course.rating}
                      </span>
                      <span className="stat">
                        <FaMoneyBillWave /> ${course.income}
                      </span>
                    </div>
                    <div className="course-actions">
                      <Link to={`/instructor/courses/${course.id}`} className="edit-btn">
                        <FaEdit /> {t('instructor:instructor.editCourse')}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/instructor/courses" className="dashboard-action-btn">
              {t('instructor:instructor.manageCourses')}
            </Link>
          </div>
        </div>

        <div className="dashboard-card analytics">
          <h2>{t('instructor:instructor.analytics')}</h2>
          <div className="card-content">
            <div className="analytics-summary">
              <div className="analytics-item">
                <h3>{t('instructor:instructor.thisMonth')}</h3>
                <div className="analytics-data">
                  <div className="data-item">
                    <span className="data-label">{t('instructor:instructor.newStudents')}</span>
                    <span className="data-value">{instructorStats.monthlyNewStudents}</span>
                  </div>
                  <div className="data-item">
                    <span className="data-label">{t('instructor:instructor.revenue')}</span>
                    <span className="data-value">${instructorStats.monthlyRevenue}</span>
                  </div>
                </div>
              </div>
              <div className="analytics-item">
                <h3>{t('instructor:instructor.engagement')}</h3>
                <div className="analytics-data">
                  <div className="data-item">
                    <span className="data-label">{t('instructor:instructor.completionRate')}</span>
                    <span className="data-value">{instructorStats.completionRate}%</span>
                  </div>
                  <div className="data-item">
                    <span className="data-label">{t('instructor:instructor.avgWatchTime')}</span>
                    <span className="data-value">{instructorStats.avgWatchTime} min</span>
                  </div>
                </div>
              </div>
            </div>
            <Link to="/instructor/analytics" className="dashboard-action-btn">
              {t('instructor:instructor.viewDetailedAnalytics')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
