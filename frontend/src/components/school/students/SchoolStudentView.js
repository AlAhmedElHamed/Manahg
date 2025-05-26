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
  FaUsers
} from 'react-icons/fa';
import { getMockStudentById } from '../../../utils/mockDataIntegration';

const SchoolStudentView = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [schoolData, setSchoolData] = useState(null);
  const [classmates, setClassmates] = useState([]);
  const [schoolEvents, setSchoolEvents] = useState([]);

  useEffect(() => {
    // Fetch student data
    const fetchStudentData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call
        const studentData = getMockStudentById(parseInt(id));
        
        if (studentData) {
          // Add additional student data
          const enhancedStudent = {
            ...studentData,
            status: ['active', 'inactive', 'pending'][Math.floor(Math.random() * 3)],
            enrollmentDate: getRandomDate(new Date(2022, 0, 1), new Date()),
            phone: getRandomPhone(),
            address: getRandomAddress(),
            totalCourses: Math.floor(Math.random() * 10) + 1,
            completedCourses: Math.floor(Math.random() * 5),
            averageProgress: Math.floor(Math.random() * 100),
            totalQuizzes: Math.floor(Math.random() * 20) + 5,
            passedQuizzes: Math.floor(Math.random() * 15) + 3,
            school: 'Main Academy',
            grade: ['9th', '10th', '11th', '12th'][Math.floor(Math.random() * 4)],
            studentId: 'STU-' + (10000 + Math.floor(Math.random() * 90000)),
            enrollmentType: ['Full-time', 'Part-time'][Math.floor(Math.random() * 2)],
            parentName: getRandomName(),
            parentEmail: `parent_${studentData.email}`,
            parentPhone: getRandomPhone()
          };
          
          setStudent(enhancedStudent);
          
          // Generate enrolled courses
          const courses = [];
          for (let i = 0; i < enhancedStudent.totalCourses; i++) {
            const progress = Math.floor(Math.random() * 100);
            courses.push({
              id: i + 1,
              title: getRandomCourseTitle(),
              instructor: getRandomName(),
              enrollmentDate: getRandomDate(new Date(2022, 0, 1), new Date()),
              progress: progress,
              status: progress === 100 ? 'completed' : progress > 0 ? 'in-progress' : 'not-started',
              grade: progress === 100 ? ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)] : null
            });
          }
          setEnrolledCourses(courses);
          
          // Generate school data
          setSchoolData({
            name: 'Main Academy',
            type: 'High School',
            address: '123 Education Ave, Learning City, LC 12345',
            principal: 'Dr. ' + getRandomName(),
            phone: '(555) 123-4567',
            email: 'info@mainacademy.edu',
            website: 'www.mainacademy.edu',
            totalStudents: 1250,
            totalTeachers: 75,
            yearFounded: 1985,
            accreditation: 'National Education Association'
          });
          
          // Generate classmates
          const classmatesList = [];
          for (let i = 0; i < 5; i++) {
            classmatesList.push({
              id: 100 + i,
              name: getRandomName(),
              grade: enhancedStudent.grade,
              sharedCourses: Math.floor(Math.random() * 3) + 1
            });
          }
          setClassmates(classmatesList);
          
          // Generate school events
          const eventsList = [];
          const eventTypes = ['Assembly', 'Field Trip', 'Parent-Teacher Conference', 'Sports Event', 'Science Fair', 'Art Exhibition'];
          const today = new Date();
          for (let i = 0; i < 5; i++) {
            const eventDate = new Date(today);
            eventDate.setDate(today.getDate() + Math.floor(Math.random() * 30));
            eventsList.push({
              id: i + 1,
              title: eventTypes[Math.floor(Math.random() * eventTypes.length)],
              date: eventDate.toISOString().split('T')[0],
              time: `${Math.floor(Math.random() * 12) + 1}:${['00', '30'][Math.floor(Math.random() * 2)]} ${['AM', 'PM'][Math.floor(Math.random() * 2)]}`,
              location: ['Main Hall', 'Gymnasium', 'Auditorium', 'Field', 'Library'][Math.floor(Math.random() * 5)],
              description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
              required: Math.random() > 0.5
            });
          }
          setSchoolEvents(eventsList.sort((a, b) => new Date(a.date) - new Date(b.date)));
        }
      } catch (error) {
        console.error('Error fetching student data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>{t('Loading student information...')}</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="error-container">
        <FaExclamationCircle className="error-icon" />
        <h2>{t('Student Not Found')}</h2>
        <p>{t('The student you are looking for does not exist or has been removed.')}</p>
        <Link to="/school/students" className="btn btn-primary">
          <FaArrowLeft className="icon" />
          {t('Back to Students')}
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

// Helper functions for generating random data
const getRandomName = () => {
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
  
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
};

const getRandomDate = (start, end, includeTime = false) => {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  
  if (includeTime) {
    return date.toISOString().slice(0, 19).replace('T', ' ');
  }
  
  return date.toISOString().split('T')[0];
};

const getRandomPhone = () => {
  return `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
};

const getRandomAddress = () => {
  const streetNumbers = Math.floor(Math.random() * 9000) + 1000;
  const streets = ['Main St', 'Oak Ave', 'Maple Rd', 'Washington Blvd', 'Park Lane'];
  const cities = ['Springfield', 'Riverside', 'Georgetown', 'Franklin', 'Clinton'];
  const states = ['CA', 'NY', 'TX', 'FL', 'IL'];
  const zipCodes = Math.floor(Math.random() * 90000) + 10000;
  
  return `${streetNumbers} ${streets[Math.floor(Math.random() * streets.length)]}, ${cities[Math.floor(Math.random() * cities.length)]}, ${states[Math.floor(Math.random() * states.length)]} ${zipCodes}`;
};

const getRandomCourseTitle = () => {
  const subjects = ['Mathematics', 'Science', 'History', 'English', 'Art', 'Music', 'Physical Education', 'Computer Science'];
  const levels = ['Basic', 'Intermediate', 'Advanced', 'AP', 'Honors'];
  const numbers = ['I', 'II', 'III', '101', '201', '301'];
  
  return `${subjects[Math.floor(Math.random() * subjects.length)]} ${levels[Math.floor(Math.random() * levels.length)]} ${numbers[Math.floor(Math.random() * numbers.length)]}`;
};

export default SchoolStudentView;
