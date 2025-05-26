import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaChalkboardTeacher, 
  FaUserGraduate, 
  FaBook, 
  FaMoneyBillWave, 
  FaCalendarAlt, 
  FaCertificate,
  FaChartLine,
  FaPlus,
  FaFolder
} from 'react-icons/fa';
import { Link } from 'react-router-dom';

const SchoolDashboard = () => {
  const { t } = useTranslation();

  // Sample school stats
  const [schoolStats] = useState({
    totalTeachers: 12,
    totalStudents: 248,
    totalCourses: 15,
    monthlyRevenue: 8500
  });

  // Sample teachers
  const [teachers] = useState([
    {
      id: 1,
      name: "Sarah Johnson",
      avatar: "https://picsum.photos/seed/teacher1/100",
      department: "Web Development",
      courses: 4,
      students: 87,
      rating: 4.8,
      status: "active"
    },
    {
      id: 2,
      name: "Michael Chen",
      avatar: "https://picsum.photos/seed/teacher2/100",
      department: "Digital Marketing",
      courses: 3,
      students: 65,
      rating: 4.7,
      status: "active"
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      avatar: "https://picsum.photos/seed/teacher3/100",
      department: "Graphic Design",
      courses: 5,
      students: 92,
      rating: 4.9,
      status: "pending"
    }
  ]);

  // Sample recent enrollments
  const [recentEnrollments] = useState([
    {
      id: 1,
      student: "Alex Thompson",
      course: "Advanced Web Development",
      date: "2 hours ago",
      status: "active"
    },
    {
      id: 2,
      student: "Jessica Lee",
      course: "Digital Marketing Fundamentals",
      date: "5 hours ago",
      status: "active"
    },
    {
      id: 3,
      student: "Ryan Martinez",
      course: "UI/UX Design Principles",
      date: "1 day ago",
      status: "active"
    },
    {
      id: 4,
      student: "Sophia Wilson",
      course: "Advanced Web Development",
      date: "1 day ago",
      status: "pending"
    },
    {
      id: 5,
      student: "Daniel Kim",
      course: "UI/UX Design Principles",
      date: "2 days ago",
      status: "active"
    }
  ]);

  // Sample upcoming events
  const [upcomingEvents] = useState([
    {
      id: 1,
      title: "Teacher Training Workshop",
      date: "Tomorrow, 10:00 AM",
      attendees: 8
    },
    {
      id: 2,
      title: "New Course Launch: Python Basics",
      date: "May 28, 2:00 PM",
      attendees: 15
    },
    {
      id: 3,
      title: "End of Term Assessment Meeting",
      date: "May 30, 11:00 AM",
      attendees: 10
    }
  ]);

  return (
    <div className="school-dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">{t('school.schoolDashboard', 'School Dashboard')}</h1>
        <p className="dashboard-subtitle">{t('school.schoolOverview', 'School Overview')}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon teachers">
            <FaChalkboardTeacher />
          </div>
          <h3 className="stat-value">{schoolStats.totalTeachers}</h3>
          <p className="stat-label">{t('school.activeTeachers', 'Active Teachers')}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon students">
            <FaUserGraduate />
          </div>
          <h3 className="stat-value">{schoolStats.totalStudents}</h3>
          <p className="stat-label">{t('school.totalStudents', 'Total Students')}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon courses">
            <FaBook />
          </div>
          <h3 className="stat-value">{schoolStats.totalCourses}</h3>
          <p className="stat-label">{t('school.totalCourses', 'Total Courses')}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon revenue">
            <FaMoneyBillWave />
          </div>
          <h3 className="stat-value">EGP {schoolStats.monthlyRevenue.toLocaleString()}</h3>
          <p className="stat-label">{t('school.revenueSummary', 'Revenue Summary')}</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.quickActions', 'Quick Actions')}</h2>
        </div>
        <div className="cards-grid">
          <div className="action-card">
            <div className="action-icon">
              <FaChalkboardTeacher />
            </div>
            <h3 className="action-title">{t('school.inviteNewTeacher', 'Invite New Teacher')}</h3>
            <p className="action-description">{t('school.teacherManagement', 'Teacher Management')}</p>
            <Link to="/school/teachers/invite" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
          <div className="action-card">
            <div className="action-icon">
              <FaBook />
            </div>
            <h3 className="action-title">{t('school.createNewCourse', 'Create New Course')}</h3>
            <p className="action-description">{t('school.courseManagement', 'Course Management')}</p>
            <Link to="/school/courses/create" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
          <div className="action-card">
            <div className="action-icon">
              <FaUserGraduate />
            </div>
            <h3 className="action-title">{t('school.enrollNewStudent', 'Enroll New Student')}</h3>
            <p className="action-description">{t('school.studentManagement', 'Student Management')}</p>
            <Link to="/school/students/enroll" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
          <div className="action-card">
            <div className="action-icon">
              <FaCalendarAlt />
            </div>
            <h3 className="action-title">{t('school.scheduleEvent', 'Schedule Event')}</h3>
            <p className="action-description">{t('school.schoolCalendar', 'School Calendar')}</p>
            <Link to="/school/calendar/create" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.teacherStats', 'Teacher Statistics')}</h2>
          <Link to="/school/teachers" className="view-all">
            {t('common.viewAll', 'View All')}
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('common.name', 'Name')}</th>
                <th>{t('common.department', 'Department')}</th>
                <th>{t('common.courses', 'Courses')}</th>
                <th>{t('common.students', 'Students')}</th>
                <th>{t('common.status', 'Status')}</th>
                <th>{t('common.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map(teacher => (
                <tr key={teacher.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img 
                        src={teacher.avatar} 
                        alt={teacher.name} 
                        style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                      />
                      <span>{teacher.name}</span>
                    </div>
                  </td>
                  <td>{teacher.department}</td>
                  <td>{teacher.courses}</td>
                  <td>{teacher.students}</td>
                  <td>
                    <span className={`status-badge ${teacher.status}`}>
                      {teacher.status === 'active' ? t('common.active', 'Active') : t('common.pending', 'Pending')}
                    </span>
                  </td>
                  <td>
                    <Link to={`/school/teachers/${teacher.id}`} className="table-action">
                      {t('common.view', 'View')}
                    </Link>
                    <Link to={`/school/teachers/${teacher.id}/edit`} className="table-action">
                      {t('common.edit', 'Edit')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.recentEnrollments', 'Recent Enrollments')}</h2>
          <Link to="/school/students/enrollments" className="view-all">
            {t('common.viewAll', 'View All')}
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('common.student', 'Student')}</th>
                <th>{t('common.course', 'Course')}</th>
                <th>{t('common.date', 'Date')}</th>
                <th>{t('common.status', 'Status')}</th>
                <th>{t('common.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {recentEnrollments.map(enrollment => (
                <tr key={enrollment.id}>
                  <td>{enrollment.student}</td>
                  <td>{enrollment.course}</td>
                  <td>{enrollment.date}</td>
                  <td>
                    <span className={`status-badge ${enrollment.status}`}>
                      {enrollment.status === 'active' ? t('common.active', 'Active') : t('common.pending', 'Pending')}
                    </span>
                  </td>
                  <td>
                    <button className="table-action">
                      {t('common.view', 'View')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.upcomingEvents', 'Upcoming Events')}</h2>
          <Link to="/school/calendar" className="view-all">
            {t('common.viewAll', 'View All')}
          </Link>
        </div>
        <div className="cards-grid">
          {upcomingEvents.map(event => (
            <div className="action-card" key={event.id}>
              <div className="action-icon">
                <FaCalendarAlt />
              </div>
              <h3 className="action-title">{event.title}</h3>
              <p className="action-description">{event.date}</p>
            </div>
          ))}
          <div className="action-card">
            <div className="action-icon">
              <FaCalendarAlt />
            </div>
            <h3 className="action-title">Event Title</h3>
            <p className="action-description">2023-02-25</p>
            <p className="action-description">Attendees: 10</p>
            <Link to="/school/calendar/events/1" className="action-button">
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchoolDashboard;
