import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaUsers, FaBook, FaChartLine, FaMoneyBillWave, FaEdit } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const InstructorDashboard = () => {
  const { t } = useTranslation();

  // Sample instructor stats
  const instructorStats = {
    totalStudents: 325,
    totalCourses: 5,
    totalRevenue: 12500,
    avgRating: 4.8
  };

  // Sample courses
  const courses = [
    {
      id: 1,
      title: "Digital Marketing Masterclass",
      thumbnail: "https://picsum.photos/seed/digitalmarketing/300/200",
      students: 120,
      income: 4500,
      rating: 4.9
    },
    {
      id: 2,
      title: "Web Development Bootcamp",
      thumbnail: "https://picsum.photos/seed/webdev/300/200",
      students: 85,
      income: 3400,
      rating: 4.7
    },
    {
      id: 3,
      title: "Social Media Strategy",
      thumbnail: "https://picsum.photos/seed/socialmedia/300/200",
      students: 65,
      income: 2600,
      rating: 4.8
    }
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header instructor-dashboard-header" style={{backgroundColor: '#f0f9ff', padding: '20px', borderRadius: '8px'}}>
        <div>
          <div className="dashboard-role-indicator instructor-role" style={{backgroundColor: '#0ea5e9'}}>Instructor Dashboard</div>
          <h1 style={{color: '#0369a1'}}>{t('dashboard.instructorDashboard')}</h1>
          <p className="dashboard-subtitle">{t('dashboard.welcomeInstructor')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon users">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalStudents')}</h3>
              <p className="stat-value">{instructorStats.totalStudents}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon courses">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalCourses')}</h3>
              <p className="stat-value">{instructorStats.totalCourses}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalRevenue')}</h3>
              <p className="stat-value">EGP{instructorStats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon rating">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.avgRating')}</h3>
              <p className="stat-value">{instructorStats.avgRating}/5.0</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.yourCourses')}</h2>
            <Link to="/instructor/courses/create" className="create-button">
              <i className="fas fa-plus"></i> {t('dashboard.createNewCourse')}
            </Link>
          </div>
          <div className="courses-grid">
            {courses.map(course => (
              <div className="course-card" key={course.id}>
                <div className="course-thumbnail">
                  <img src={course.thumbnail} alt={course.title} />
                </div>
                <div className="course-details">
                  <h3 className="course-title">{course.title}</h3>
                  <div className="course-stats">
                    <div className="course-stat">
                      <FaUsers className="stat-icon" />
                      <span>{course.students} {t('dashboard.students')}</span>
                    </div>
                    <div className="course-stat">
                      <FaMoneyBillWave className="stat-icon" />
                      <span>EGP{course.income}</span>
                    </div>
                    <div className="course-stat">
                      <span className="rating">★ {course.rating}</span>
                    </div>
                  </div>
                  <div className="course-actions">
                    <Link to={`/instructor/courses/${course.id}/edit`} className="course-action-button edit">
                      <FaEdit /> {t('dashboard.edit')}
                    </Link>
                    <Link to={`/instructor/courses/${course.id}/analytics`} className="course-action-button analytics">
                      <FaChartLine /> {t('dashboard.analytics')}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.quickActions')}</h2>
          </div>
          <div className="quick-actions-grid">
            <Link to="/instructor/courses/create" className="quick-action-card">
              <div className="quick-action-icon">
                <FaBook />
              </div>
              <div className="quick-action-content">
                <h3>{t('dashboard.createCourse')}</h3>
                <p>{t('dashboard.createCourseDesc')}</p>
              </div>
            </Link>
            <Link to="/instructor/analytics" className="quick-action-card">
              <div className="quick-action-icon">
                <FaChartLine />
              </div>
              <div className="quick-action-content">
                <h3>{t('dashboard.viewAnalytics')}</h3>
                <p>{t('dashboard.viewAnalyticsDesc')}</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
