import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaBook, FaGraduationCap, FaCertificate, FaCalendarAlt, FaPlayCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';

const StudentDashboard = () => {
  const { t } = useTranslation('student');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [studentStats, setStudentStats] = useState({
    enrolledCourses: 0,
    inProgressCourses: 0,
    completedCourses: 0,
    completionRate: 0,
    certificates: 0,
    pendingCertificates: 0,
    upcomingEvents: 0
  });
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Fetch student stats
        const statsResponse = await axios.get('/api/student/dashboard/stats');
        setStudentStats(statsResponse.data);
        
        // Fetch enrolled courses
        const coursesResponse = await axios.get('/api/student/courses/enrolled');
        setEnrolledCourses(coursesResponse.data);
        
        // Fetch upcoming events
        const eventsResponse = await axios.get('/api/student/events/upcoming');
        setUpcomingEvents(eventsResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message || 'Failed to load dashboard data');
        setLoading(false);
      }
    };
    
    fetchDashboardData();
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
      <div className="dashboard-header student-dashboard-header" style={{backgroundColor: '#f0fdf4', padding: '20px', borderRadius: '8px'}}>
        <div>
          <div className="dashboard-role-indicator student-role" style={{backgroundColor: '#22c55e'}}>Student Dashboard</div>
          <h1 style={{color: '#16a34a'}}>{t('student:dashboard.studentDashboard')}</h1>
          <p className="dashboard-subtitle">{t('student:dashboard.welcomeStudent')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon courses-icon">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('student:dashboard.enrolledCourses')}</h3>
              <p className="stat-value">{studentStats.enrolledCourses}</p>
              <p className="stat-change neutral">{studentStats.inProgressCourses} {t('student:dashboard.inProgress')}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completion-icon">
              <FaGraduationCap />
            </div>
            <div className="stat-content">
              <h3>{t('student:dashboard.completedCourses')}</h3>
              <p className="stat-value">{studentStats.completedCourses}</p>
              <p className="stat-change positive">+{studentStats.completionRate}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon certificates-icon">
              <FaCertificate />
            </div>
            <div className="stat-content">
              <h3>{t('student:dashboard.certificates')}</h3>
              <p className="stat-value">{studentStats.certificates}</p>
              <p className="stat-change neutral">{studentStats.pendingCertificates} {t('student:dashboard.pending')}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon events-icon">
              <FaCalendarAlt />
            </div>
            <div className="stat-content">
              <h3>{t('student:dashboard.upcomingEvents')}</h3>
              <p className="stat-value">{studentStats.upcomingEvents}</p>
              <p className="stat-change neutral">{t('student:dashboard.thisWeek')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid student-grid">
        <div className="dashboard-card enrolled-courses">
          <h2>{t('student:dashboard.yourCourses')}</h2>
          <div className="card-content">
            <div className="course-list">
              {enrolledCourses.map((course, index) => (
                <div className="course-item" key={index}>
                  <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                  <div className="course-details">
                    <h3>{course.title}</h3>
                    <div className="course-instructor">{t('student:dashboard.by')} {course.instructor}</div>
                    <div className="course-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{width: `${course.progress}%`}}
                        ></div>
                      </div>
                      <span className="progress-text">{course.progress}% {t('student:dashboard.complete')}</span>
                    </div>
                    <div className="course-actions">
                      <Link to={`/learn/courses/${course.id}`} className="continue-btn">
                        <FaPlayCircle /> {t('student:dashboard.continue')}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/student/courses" className="dashboard-action-btn">
              {t('student:dashboard.viewAllCourses')}
            </Link>
          </div>
        </div>

        <div className="dashboard-card upcoming-events">
          <h2>{t('student:dashboard.upcomingSchedule')}</h2>
          <div className="card-content">
            <div className="events-list">
              {upcomingEvents.map((event, index) => (
                <div className="event-item" key={index}>
                  <div className="event-date">
                    <div className="date-day">{new Date(event.date).getDate()}</div>
                    <div className="date-month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</div>
                  </div>
                  <div className="event-details">
                    <h3>{event.title}</h3>
                    <p className="event-time">
                      <FaCalendarAlt /> {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="event-description">{event.description}</p>
                    <div className="event-course">{t('student:dashboard.course')}: {event.course}</div>
                    <div className="event-instructor">{t('student:dashboard.instructor')}: {event.instructor}</div>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/student/calendar" className="dashboard-action-btn">
              {t('student:dashboard.viewFullCalendar')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
