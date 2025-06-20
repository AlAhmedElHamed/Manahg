import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FaArrowLeft,
  FaBook,
  FaCalendarAlt,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaDownload,
  FaExclamationCircle,
  FaGraduationCap,
  FaSchool,
  FaUserGraduate,
  FaUsers,
  FaSpinner,
  FaSync
} from 'react-icons/fa';
import { getStudentById, getCoursesByStudentId, getSchoolInfo, getSchoolEvents, getClassmates } from '../../../services/schoolService';

const SchoolStudentView = () => {
  const { id } = useParams();
  const { t } = useTranslation('courses');
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [schoolData, setSchoolData] = useState(null);
  const [classmates, setClassmates] = useState([]);
  const [schoolEvents, setSchoolEvents] = useState([]);

  useEffect(() => {
    // Fetch student data
    const fetchStudentData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Get student data from API
        const studentResponse = await getStudentById(id);
        
        if (studentResponse && studentResponse.data) {
          setStudent(studentResponse.data);
          
          // Get enrolled courses from API
          const coursesResponse = await getCoursesByStudentId(id);
          setEnrolledCourses(coursesResponse.data || []);
          
          // Get school data from API
          const schoolResponse = await getSchoolInfo();
          setSchoolData(schoolResponse.data || {
            name: 'School Name',
            type: 'School Type',
            address: 'School Address',
            principal: 'Principal Name',
            phone: 'School Phone',
            email: 'school@example.com',
            website: 'www.schoolwebsite.edu',
            totalStudents: 0,
            totalTeachers: 0,
            yearFounded: 2000,
            accreditation: 'Accreditation Info'
          });
          
          // Get classmates from API
          const classmatesResponse = await getClassmates(id);
          setClassmates(classmatesResponse.data || []);
          
          // Get school events from API
          const eventsResponse = await getSchoolEvents();
          setSchoolEvents(eventsResponse.data || []);
        } else {
          setError(t('student.notFound.message'));
        }
      } catch (error) {
        console.error('Error fetching student data:', error);
        setError(t('error.fetchingStudentData'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [id, t]);

  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>{t('loading.studentInformation')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationCircle className="error-icon" />
        <h2>{t('error.title')}</h2>
        <p>{error}</p>
        <div className="error-actions">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            <FaSync className="icon" /> {t('retry')}
          </button>
          <Link to="/school/students" className="btn btn-outline-secondary">
            <FaArrowLeft className="icon" /> {t('back')}
          </Link>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="error-container">
        <FaExclamationCircle className="error-icon" />
        <h2>{t('student.notFound.title')}</h2>
        <p>{t('student.notFound.message')}</p>
        <Link to="/school/students" className="btn btn-primary">
          <FaArrowLeft className="icon" />
          {t('back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="school-student-view">
      <div className="page-header">
        <Link to="/school/students" className="back-link">
          <FaArrowLeft />
          {t('Back to Students')}
        </Link>
        <h1 className="page-title">{student.name}</h1>
        <div className="student-meta">
          <span className={`status-badge ${student.status}`}>
            {student.status === 'active' && <FaCheckCircle className="status-icon" />}
            {student.status === 'inactive' && <FaExclamationCircle className="status-icon" />}
            {student.status === 'pending' && <FaClock className="status-icon" />}
            {t(student.status.charAt(0).toUpperCase() + student.status.slice(1))}
          </span>
          <span className="student-id">
            <FaUserGraduate className="icon" />
            {t('ID')}: {student.studentId}
          </span>
          <span className="enrollment-type">
            <FaSchool className="icon" />
            {student.enrollmentType}
          </span>
        </div>
      </div>

      <div className="student-tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <FaUserGraduate className="tab-icon" />
          {t('Overview')}
        </button>
        <button 
          className={`tab-button ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          <FaBook className="tab-icon" />
          {t('Courses')}
        </button>
        <button 
          className={`tab-button ${activeTab === 'school' ? 'active' : ''}`}
          onClick={() => setActiveTab('school')}
        >
          <FaSchool className="tab-icon" />
          {t('School Information')}
        </button>
        <button 
          className={`tab-button ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
        >
          <FaCalendarAlt className="tab-icon" />
          {t('School Events')}
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="student-info-grid">
              <div className="info-card">
                <h3 className="card-title">{t('Personal Information')}</h3>
                <div className="info-item">
                  <span className="label">{t('Full Name')}:</span>
                  <span className="value">{student.name}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Email')}:</span>
                  <span className="value">{student.email}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Phone')}:</span>
                  <span className="value">{student.phone}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Address')}:</span>
                  <span className="value">{student.address}</span>
                </div>
              </div>
              
              <div className="info-card">
                <h3 className="card-title">{t('School Information')}</h3>
                <div className="info-item">
                  <span className="label">{t('School')}:</span>
                  <span className="value">{student.school}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Grade')}:</span>
                  <span className="value">{student.grade}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Enrollment Date')}:</span>
                  <span className="value">{student.enrollmentDate}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Enrollment Type')}:</span>
                  <span className="value">{student.enrollmentType}</span>
                </div>
              </div>
              
              <div className="info-card">
                <h3 className="card-title">{t('Parent/Guardian Information')}</h3>
                <div className="info-item">
                  <span className="label">{t('Name')}:</span>
                  <span className="value">{student.parentName}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Email')}:</span>
                  <span className="value">{student.parentEmail}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Phone')}:</span>
                  <span className="value">{student.parentPhone}</span>
                </div>
              </div>
              
              <div className="info-card">
                <h3 className="card-title">{t('Academic Progress')}</h3>
                <div className="progress-stats">
                  <div className="stat-item">
                    <div className="stat-value">{student.totalCourses}</div>
                    <div className="stat-label">{t('Total Courses')}</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{student.completedCourses}</div>
                    <div className="stat-label">{t('Completed')}</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{student.averageProgress}%</div>
                    <div className="stat-label">{t('Avg. Progress')}</div>
                  </div>
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${student.averageProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>
            
            <div className="classmates-section">
              <h3 className="section-title">
                <FaUsers className="section-icon" />
                {t('Classmates')}
              </h3>
              <div className="classmates-grid">
                {classmates.map(classmate => (
                  <div key={classmate.id} className="classmate-card">
                    <div className="classmate-avatar">
                      {classmate.name.charAt(0)}
                    </div>
                    <div className="classmate-info">
                      <div className="classmate-name">{classmate.name}</div>
                      <div className="classmate-meta">
                        <span className="classmate-grade">{classmate.grade}</span>
                        <span className="shared-courses">
                          {t('{{count}} shared courses', { count: classmate.sharedCourses })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="upcoming-events-section">
              <h3 className="section-title">
                <FaCalendarAlt className="section-icon" />
                {t('Upcoming School Events')}
              </h3>
              <div className="events-list">
                {schoolEvents.slice(0, 3).map(event => (
                  <div key={event.id} className="event-card">
                    <div className="event-date">
                      <div className="event-day">{new Date(event.date).getDate()}</div>
                      <div className="event-month">
                        {new Date(event.date).toLocaleString('default', { month: 'short' })}
                      </div>
                    </div>
                    <div className="event-details">
                      <div className="event-title">{event.title}</div>
                      <div className="event-meta">
                        <span className="event-time">{event.time}</span>
                        <span className="event-location">{event.location}</span>
                      </div>
                      {event.required && (
                        <span className="event-required-badge">
                          {t('Required')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                <button 
                  className="view-all-button"
                  onClick={() => setActiveTab('events')}
                >
                  {t('View All Events')}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'courses' && (
          <div className="courses-tab">
            <div className="courses-header">
              <h2 className="section-title">
                <FaBook className="section-icon" />
                {t('Enrolled Courses')}
              </h2>
              <div className="courses-summary">
                <div className="summary-item">
                  <div className="summary-value">{student.totalCourses}</div>
                  <div className="summary-label">{t('Total')}</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{enrolledCourses.filter(c => c.status === 'completed').length}</div>
                  <div className="summary-label">{t('Completed')}</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{enrolledCourses.filter(c => c.status === 'in-progress').length}</div>
                  <div className="summary-label">{t('In Progress')}</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{enrolledCourses.filter(c => c.status === 'not-started').length}</div>
                  <div className="summary-label">{t('Not Started')}</div>
                </div>
              </div>
            </div>
            
            <div className="courses-grid">
              {enrolledCourses.length === 0 ? (
                <div className="no-courses">
                  <FaBook className="icon" />
                  <p>{t('No courses enrolled yet')}</p>
                </div>
              ) : (
                enrolledCourses.map(course => (
                  <div key={course.id} className={`course-card status-${course.status}`}>
                    <div className="course-header">
                      <h3 className="course-title">{course.title}</h3>
                      {course.status === 'completed' && (
                        <div className="course-grade">{course.grade}</div>
                      )}
                    </div>
                    <div className="course-instructor">
                      <span className="label">{t('Instructor')}:</span>
                      <span className="value">{course.instructor}</span>
                    </div>
                    <div className="course-enrollment-date">
                      <span className="label">{t('Enrolled')}:</span>
                      <span className="value">{course.enrollmentDate}</span>
                    </div>
                    <div className="course-progress">
                      <div className="progress-label">
                        <span>{t('Progress')}</span>
                        <span>{course.progress}%</span>
                      </div>
                      <div className="progress-bar-container">
                        <div 
                          className="progress-bar" 
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="course-status">
                      <span className={`status-badge ${course.status}`}>
                        {course.status === 'completed' && <FaCheckCircle className="status-icon" />}
                        {course.status === 'in-progress' && <FaChartLine className="status-icon" />}
                        {course.status === 'not-started' && <FaClock className="status-icon" />}
                        {t(course.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '))}
                      </span>
                    </div>
                    <Link to={`/school/courses/${course.id}`} className="view-course-button">
                      {t('View Course')}
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'school' && (
          <div className="school-tab">
            <div className="school-info-header">
              <div className="school-logo">
                <FaSchool className="logo-icon" />
              </div>
              <div className="school-info-main">
                <h2 className="school-name">{schoolData.name}</h2>
                <p className="school-type">{schoolData.type}</p>
                <p className="school-address">{schoolData.address}</p>
              </div>
            </div>
            
            <div className="school-details-grid">
              <div className="info-card">
                <h3 className="card-title">{t('Contact Information')}</h3>
                <div className="info-item">
                  <span className="label">{t('Principal')}:</span>
                  <span className="value">{schoolData.principal}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Phone')}:</span>
                  <span className="value">{schoolData.phone}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Email')}:</span>
                  <span className="value">{schoolData.email}</span>
                </div>
                <div className="info-item">
                  <span className="label">{t('Website')}:</span>
                  <span className="value">{schoolData.website}</span>
                </div>
              </div>
              
              <div className="info-card">
                <h3 className="card-title">{t('School Statistics')}</h3>
                <div className="school-stats">
                  <div className="stat-item">
                    <div className="stat-value">{schoolData.totalStudents}</div>
                    <div className="stat-label">{t('Students')}</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{schoolData.totalTeachers}</div>
                    <div className="stat-label">{t('Teachers')}</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{schoolData.yearFounded}</div>
                    <div className="stat-label">{t('Founded')}</div>
                  </div>
                </div>
                <div className="info-item">
                  <span className="label">{t('Accreditation')}:</span>
                  <span className="value">{schoolData.accreditation}</span>
                </div>
              </div>
              
              <div className="info-card">
                <h3 className="card-title">{t('Documents')}</h3>
                <div className="documents-list">
                  <div className="document-item">
                    <FaGraduationCap className="document-icon" />
                    <span className="document-name">{t('School Handbook')}</span>
                    <button className="download-button">
                      <FaDownload />
                    </button>
                  </div>
                  <div className="document-item">
                    <FaCalendarAlt className="document-icon" />
                    <span className="document-name">{t('Academic Calendar')}</span>
                    <button className="download-button">
                      <FaDownload />
                    </button>
                  </div>
                  <div className="document-item">
                    <FaBook className="document-icon" />
                    <span className="document-name">{t('Course Catalog')}</span>
                    <button className="download-button">
                      <FaDownload />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'events' && (
          <div className="events-tab">
            <div className="events-header">
              <h2 className="section-title">
                <FaCalendarAlt className="section-icon" />
                {t('School Events Calendar')}
              </h2>
              <div className="events-filter">
                <button className="filter-button active">{t('All Events')}</button>
                <button className="filter-button">{t('Required Only')}</button>
                <button className="filter-button">{t('Upcoming')}</button>
              </div>
            </div>
            
            <div className="events-list full">
              {schoolEvents.map(event => (
                <div key={event.id} className="event-card full">
                  <div className="event-date">
                    <div className="event-day">{new Date(event.date).getDate()}</div>
                    <div className="event-month">
                      {new Date(event.date).toLocaleString('default', { month: 'short' })}
                    </div>
                  </div>
                  <div className="event-details">
                    <div className="event-title">{event.title}</div>
                    <div className="event-meta">
                      <span className="event-time">{event.time}</span>
                      <span className="event-location">{event.location}</span>
                    </div>
                    <div className="event-description">{event.description}</div>
                    {event.required && (
                      <span className="event-required-badge">
                        {t('Required')}
                      </span>
                    )}
                  </div>
                  <div className="event-actions">
                    <button className="btn btn-outline">
                      {t('Add to Calendar')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchoolStudentView;
