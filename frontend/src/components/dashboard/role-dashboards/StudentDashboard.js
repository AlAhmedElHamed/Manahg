import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaBook, FaGraduationCap, FaCertificate, FaCalendarAlt, FaPlayCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { t } = useTranslation();

  // Sample student stats
  const studentStats = {
    enrolledCourses: 4,
    completedCourses: 2,
    certificates: 2,
    upcomingEvents: 3
  };

  // Sample enrolled courses
  const enrolledCourses = [
    {
      id: 1,
      title: "Digital Marketing Masterclass",
      thumbnail: "https://picsum.photos/seed/digitalmarketing/300/200",
      progress: 85,
      instructor: "John Smith",
      nextLesson: "Advanced SEO Techniques"
    },
    {
      id: 2,
      title: "Web Development Bootcamp",
      thumbnail: "https://picsum.photos/seed/webdev/300/200",
      progress: 42,
      instructor: "Sarah Johnson",
      nextLesson: "CSS Grid Layouts"
    },
    {
      id: 3,
      title: "Social Media Strategy",
      thumbnail: "https://picsum.photos/seed/socialmedia/300/200",
      progress: 100,
      instructor: "Michael Brown",
      nextLesson: "Course Completed"
    },
    {
      id: 4,
      title: "Data Science Fundamentals",
      thumbnail: "https://picsum.photos/seed/datascience/300/200",
      progress: 15,
      instructor: "Emily Davis",
      nextLesson: "Introduction to Python"
    }
  ];

  // Sample upcoming events
  const upcomingEvents = [
    {
      id: 1,
      title: "Live Q&A Session: Digital Marketing",
      date: "May 25, 2025",
      time: "3:00 PM",
      instructor: "John Smith"
    },
    {
      id: 2,
      title: "Workshop: Building Your First React App",
      date: "May 28, 2025",
      time: "5:00 PM",
      instructor: "Sarah Johnson"
    },
    {
      id: 3,
      title: "Webinar: Social Media Trends 2025",
      date: "June 2, 2025",
      time: "4:00 PM",
      instructor: "Michael Brown"
    }
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header student-dashboard-header" style={{backgroundColor: '#f0fdf4', padding: '20px', borderRadius: '8px'}}>
        <div>
          <div className="dashboard-role-indicator student-role" style={{backgroundColor: '#22c55e'}}>Student Dashboard</div>
          <h1 style={{color: '#16a34a'}}>{t('dashboard.studentDashboard')}</h1>
          <p className="dashboard-subtitle">{t('dashboard.welcomeStudent')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon courses">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.enrolledCourses')}</h3>
              <p className="stat-value">{studentStats.enrolledCourses}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed">
              <FaGraduationCap />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.completedCourses')}</h3>
              <p className="stat-value">{studentStats.completedCourses}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon certificates">
              <FaCertificate />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.certificates')}</h3>
              <p className="stat-value">{studentStats.certificates}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon events">
              <FaCalendarAlt />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.upcomingEvents')}</h3>
              <p className="stat-value">{studentStats.upcomingEvents}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.myCourses')}</h2>
            <Link to="/student/courses/browse" className="browse-button">
              <i className="fas fa-search"></i> {t('dashboard.browseCourses')}
            </Link>
          </div>
          <div className="courses-grid">
            {enrolledCourses.map(course => (
              <div className="course-card" key={course.id}>
                <div className="course-thumbnail">
                  <img src={course.thumbnail} alt={course.title} />
                  <div className="course-progress-wrapper">
                    <div className="course-progress-bar" style={{ width: `${course.progress}%` }}></div>
                    <span className="course-progress-text">{course.progress}% {t('dashboard.complete')}</span>
                  </div>
                </div>
                <div className="course-details">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-instructor">{t('dashboard.instructor')}: {course.instructor}</p>
                  <div className="course-next-lesson">
                    <p><strong>{t('dashboard.nextLesson')}:</strong> {course.nextLesson}</p>
                  </div>
                  <div className="course-actions">
                    <Link to={`/student/courses/${course.id}/learn`} className="course-action-button continue">
                      <FaPlayCircle /> {course.progress === 100 ? t('dashboard.review') : t('dashboard.continue')}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.upcomingEvents')}</h2>
            <Link to="/student/events/calendar" className="calendar-button">
              <i className="fas fa-calendar"></i> {t('dashboard.viewCalendar')}
            </Link>
          </div>
          <div className="events-list">
            {upcomingEvents.map(event => (
              <div className="event-card" key={event.id}>
                <div className="event-date">
                  <FaCalendarAlt />
                  <div>
                    <p className="event-day">{event.date}</p>
                    <p className="event-time">{event.time}</p>
                  </div>
                </div>
                <div className="event-details">
                  <h3 className="event-title">{event.title}</h3>
                  <p className="event-instructor">{t('dashboard.instructor')}: {event.instructor}</p>
                </div>
                <div className="event-actions">
                  <Link to={`/student/events/${event.id}`} className="event-action-button">
                    {t('dashboard.joinEvent')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
