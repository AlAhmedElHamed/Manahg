import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FaArrowLeft, 
  FaEnvelope, 
  FaPhone, 
  FaBook, 
  FaCalendarAlt, 
  FaUserGraduate, 
  FaChartLine,
  FaGraduationCap,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaPlus
} from 'react-icons/fa';
import { getMockStudentById } from '../../../utils/mockDataIntegration';

const StudentDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [completedCourses, setCompletedCourses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [activityLog, setActivityLog] = useState([]);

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
            lastActive: getRandomDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date(), true)
          };
          
          setStudent(enhancedStudent);
          
          // Generate enrolled courses
          const courses = [];
          for (let i = 0; i < enhancedStudent.totalCourses; i++) {
            courses.push({
              id: i + 1,
              title: getRandomCourseTitle(),
              progress: Math.floor(Math.random() * 100),
              enrollmentDate: getRandomDate(new Date(2022, 0, 1), new Date()),
              lastAccessed: getRandomDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date(), true),
              instructor: getRandomName(),
              status: i < enhancedStudent.completedCourses ? 'completed' : 'in_progress'
            });
          }
          setEnrolledCourses(courses);
          
          // Set completed courses
          setCompletedCourses(courses.filter(course => course.status === 'completed'));
          
          // Generate certificates
          const certs = [];
          for (let i = 0; i < enhancedStudent.completedCourses; i++) {
            certs.push({
              id: i + 1,
              title: courses[i].title,
              issueDate: getRandomDate(new Date(2022, 6, 1), new Date()),
              certificateId: `CERT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
            });
          }
          setCertificates(certs);
          
          // Generate activity log
          const activities = [];
          for (let i = 0; i < 10; i++) {
            activities.push({
              id: i + 1,
              type: ['course_progress', 'quiz_completed', 'assignment_submitted', 'discussion_post', 'login'][Math.floor(Math.random() * 5)],
              description: getActivityDescription(),
              timestamp: getRandomDate(new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), new Date(), true)
            });
          }
          setActivityLog(activities);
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
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="error-container">
        <h2>{t('common.notFound', 'Not Found')}</h2>
        <p>{t('school.studentNotFound', 'The student you are looking for does not exist.')}</p>
        <Link to="/school/students" className="back-link">
          <FaArrowLeft />
          <span>{t('common.backToStudents', 'Back to Students')}</span>
        </Link>
      </div>
    );
  }

  // Helper function to get activity icon
  const getActivityIcon = (type) => {
    switch (type) {
      case 'course_progress':
        return <FaBook />;
      case 'quiz_completed':
        return <FaCheckCircle />;
      case 'assignment_submitted':
        return <FaGraduationCap />;
      case 'discussion_post':
        return <FaUserGraduate />;
      case 'login':
        return <FaClock />;
      default:
        return <FaExclamationCircle />;
    }
  };

  return (
    <div className="student-detail-page">
      <div className="page-header">
        <div className="header-navigation">
          <Link to="/school/students" className="back-link">
            <FaArrowLeft />
            <span>{t('common.backToStudents', 'Back to Students')}</span>
          </Link>
        </div>
        <div className="header-actions">
          <Link to={`/school/students/${id}/enroll`} className="primary-button">
            <FaPlus />
            <span>{t('school.enrollInCourse', 'Enroll in Course')}</span>
          </Link>
        </div>
      </div>

      <div className="student-profile-header">
        <div className="student-avatar-container">
          <img 
            src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&size=200`} 
            alt={student.name} 
            className="student-avatar large"
          />
          <span className={`status-indicator ${student.status}`}></span>
        </div>
        <div className="student-profile-info">
          <h1 className="student-name">{student.name}</h1>
          <div className="student-id">ID: {student.id}</div>
          <div className="student-contact-info">
            <div className="contact-item">
              <FaEnvelope />
              <span>{student.email}</span>
            </div>
            {student.phone && (
              <div className="contact-item">
                <FaPhone />
                <span>{student.phone}</span>
              </div>
            )}
          </div>
          <div className="student-stats">
            <div className="stat-item">
              <div className="stat-icon">
                <FaCalendarAlt />
              </div>
              <div className="stat-content">
                <div className="stat-value">{student.enrollmentDate}</div>
                <div className="stat-label">{t('common.enrolled', 'Enrolled')}</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <FaBook />
              </div>
              <div className="stat-content">
                <div className="stat-value">{student.totalCourses}</div>
                <div className="stat-label">{t('common.courses', 'Courses')}</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <FaGraduationCap />
              </div>
              <div className="stat-content">
                <div className="stat-value">{student.completedCourses}</div>
                <div className="stat-label">{t('common.completed', 'Completed')}</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <FaChartLine />
              </div>
              <div className="stat-content">
                <div className="stat-value">{student.averageProgress}%</div>
                <div className="stat-label">{t('common.progress', 'Progress')}</div>
              </div>
            </div>
          </div>
          <div className="student-status">
            <span className={`status-badge ${student.status}`}>
              {t(`common.${student.status}`, student.status)}
            </span>
          </div>
        </div>
      </div>

      <div className="student-tabs">
        <div 
          className={`tab-item ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          {t('common.overview', 'Overview')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          {t('common.courses', 'Courses')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'certificates' ? 'active' : ''}`}
          onClick={() => setActiveTab('certificates')}
        >
          {t('common.certificates', 'Certificates')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'activity' ? 'active' : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          {t('common.activity', 'Activity')}
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="content-section">
              <h2 className="section-title">{t('common.personalInformation', 'Personal Information')}</h2>
              <div className="info-grid">
                <div className="info-item">
                  <div className="info-label">{t('common.fullName', 'Full Name')}</div>
                  <div className="info-value">{student.name}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('common.email', 'Email')}</div>
                  <div className="info-value">{student.email}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('common.phone', 'Phone')}</div>
                  <div className="info-value">{student.phone || t('common.notProvided', 'Not Provided')}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('common.address', 'Address')}</div>
                  <div className="info-value">{student.address || t('common.notProvided', 'Not Provided')}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('common.enrollmentDate', 'Enrollment Date')}</div>
                  <div className="info-value">{student.enrollmentDate}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('common.lastActive', 'Last Active')}</div>
                  <div className="info-value">{student.lastActive}</div>
                </div>
              </div>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('school.learningProgress', 'Learning Progress')}</h2>
              <div className="progress-stats">
                <div className="progress-stat-item">
                  <div className="stat-header">
                    <h3 className="stat-title">{t('common.overallProgress', 'Overall Progress')}</h3>
                    <span className="stat-value">{student.averageProgress}%</span>
                  </div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${student.averageProgress}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="progress-stat-item">
                  <div className="stat-header">
                    <h3 className="stat-title">{t('common.courseCompletion', 'Course Completion')}</h3>
                    <span className="stat-value">{student.completedCourses}/{student.totalCourses}</span>
                  </div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${(student.completedCourses / student.totalCourses) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="progress-stat-item">
                  <div className="stat-header">
                    <h3 className="stat-title">{t('common.quizPerformance', 'Quiz Performance')}</h3>
                    <span className="stat-value">{student.passedQuizzes}/{student.totalQuizzes}</span>
                  </div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${(student.passedQuizzes / student.totalQuizzes) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">{t('common.recentCourses', 'Recent Courses')}</h2>
                <Link to="/school/students/enrollments" className="view-all">
                  {t('common.viewAll', 'View All')}
                </Link>
              </div>
              <div className="recent-courses">
                {enrolledCourses.slice(0, 3).map(course => (
                  <div className="course-card compact" key={course.id}>
                    <div className="course-info">
                      <h3 className="course-title">{course.title}</h3>
                      <div className="course-meta">
                        <div className="meta-item">
                          <span className="meta-label">{t('common.instructor', 'Instructor')}:</span>
                          <span className="meta-value">{course.instructor}</span>
                        </div>
                        <div className="meta-item">
                          <span className="meta-label">{t('common.enrolled', 'Enrolled')}:</span>
                          <span className="meta-value">{course.enrollmentDate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="course-progress">
                      <div className="progress-container">
                        <div 
                          className="progress-bar" 
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">{course.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="courses-tab">
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">{t('school.enrolledCourses', 'Enrolled Courses')}</h2>
                <Link to={`/school/students/${id}/enroll`} className="add-button">
                  <FaPlus />
                  <span>{t('school.enrollInCourse', 'Enroll in Course')}</span>
                </Link>
              </div>
              
              {enrolledCourses.length > 0 ? (
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t('common.course', 'Course')}</th>
                        <th>{t('common.instructor', 'Instructor')}</th>
                        <th>{t('common.enrollmentDate', 'Enrollment Date')}</th>
                        <th>{t('common.lastAccessed', 'Last Accessed')}</th>
                        <th>{t('common.progress', 'Progress')}</th>
                        <th>{t('common.status', 'Status')}</th>
                        <th>{t('common.actions', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrolledCourses.map(course => (
                        <tr key={course.id}>
                          <td>
                            <div className="course-info">
                              <div className="course-title">{course.title}</div>
                            </div>
                          </td>
                          <td>{course.instructor}</td>
                          <td>{course.enrollmentDate}</td>
                          <td>{course.lastAccessed}</td>
                          <td>
                            <div className="progress-container">
                              <div 
                                className="progress-bar" 
                                style={{ width: `${course.progress}%` }}
                              ></div>
                              <span className="progress-text">{course.progress}%</span>
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${course.status === 'completed' ? 'status-badge-success' : 'status-badge-info'}`}>
                              {t(`common.${course.status}`, course.status === 'completed' ? 'Completed' : 'In Progress')}
                            </span>
                          </td>
                          <td>
                            <Link to={`/school/courses/${course.id}`} className="action-button view">
                              {t('common.view', 'View')}
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="no-data-container">
                  <p className="no-data-message">{t('school.noCoursesEnrolled', 'No courses enrolled yet.')}</p>
                  <Link to={`/school/students/${id}/enroll`} className="add-button">
                    <FaPlus />
                    <span>{t('school.enrollInCourse', 'Enroll in Course')}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'certificates' && (
          <div className="certificates-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.earnedCertificates', 'Earned Certificates')}</h2>
              
              {certificates.length > 0 ? (
                <div className="certificates-grid">
                  {certificates.map(certificate => (
                    <div className="certificate-card" key={certificate.id}>
                      <div className="certificate-icon">
                        <FaGraduationCap />
                      </div>
                      <div className="certificate-content">
                        <h3 className="certificate-title">{certificate.title}</h3>
                        <div className="certificate-meta">
                          <div className="meta-item">
                            <span className="meta-label">{t('common.issueDate', 'Issue Date')}:</span>
                            <span className="meta-value">{certificate.issueDate}</span>
                          </div>
                          <div className="meta-item">
                            <span className="meta-label">{t('common.certificateId', 'Certificate ID')}:</span>
                            <span className="meta-value">{certificate.certificateId}</span>
                          </div>
                        </div>
                        <div className="certificate-actions">
                          <button className="action-button">
                            {t('common.view', 'View')}
                          </button>
                          <button className="action-button">
                            {t('common.download', 'Download')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-data-container">
                  <p className="no-data-message">{t('school.noCertificatesEarned', 'No certificates earned yet.')}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="activity-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.activityLog', 'Activity Log')}</h2>
              
              {activityLog.length > 0 ? (
                <div className="activity-timeline">
                  {activityLog.map(activity => (
                    <div className="activity-item" key={activity.id}>
                      <div className="activity-icon">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="activity-content">
                        <p className="activity-description">{activity.description}</p>
                        <p className="activity-time">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-data-container">
                  <p className="no-data-message">{t('school.noActivityRecorded', 'No activity recorded yet.')}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper functions for generating random data
function getRandomName() {
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson'];
  
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function getRandomDate(start, end, includeTime = false) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  
  if (includeTime) {
    const now = new Date();
    const diff = now - date;
    
    // If less than a day
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = Math.floor(diff / (60 * 60 * 1000));
      return hours <= 1 ? 'Just now' : `${hours} hours ago`;
    }
    
    // If less than a week
    if (diff < 7 * 24 * 60 * 60 * 1000) {
      const days = Math.floor(diff / (24 * 60 * 60 * 1000));
      return `${days} days ago`;
    }
  }
  
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getRandomPhone() {
  return `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
}

function getRandomAddress() {
  const streets = ['Main St', 'Oak Ave', 'Maple Rd', 'Washington Blvd', 'Park Lane'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'];
  const states = ['NY', 'CA', 'IL', 'TX', 'AZ'];
  
  const streetNum = Math.floor(Math.random() * 9000) + 1000;
  const street = streets[Math.floor(Math.random() * streets.length)];
  const city = cities[Math.floor(Math.random() * cities.length)];
  const state = states[Math.floor(Math.random() * states.length)];
  const zip = Math.floor(Math.random() * 90000) + 10000;
  
  return `${streetNum} ${street}, ${city}, ${state} ${zip}`;
}

function getRandomCourseTitle() {
  const prefixes = ['Complete', 'Advanced', 'Beginner', 'Intermediate', 'Professional'];
  const subjects = ['Web Development', 'JavaScript', 'React', 'Python', 'Digital Marketing', 'Graphic Design'];
  
  return `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${subjects[Math.floor(Math.random() * subjects.length)]}`;
}

function getActivityDescription() {
  const activities = [
    'Completed Module 3 in Advanced JavaScript course',
    'Scored 92% on React Fundamentals quiz',
    'Submitted final project for Web Development course',
    'Posted a question in the Python Basics discussion forum',
    'Logged in to the learning platform',
    'Started a new course: Digital Marketing Fundamentals',
    'Downloaded course materials for Graphic Design Essentials',
    'Watched 5 video lessons in Data Science Basics',
    'Received feedback on assignment submission',
    'Updated profile information'
  ];
  
  return activities[Math.floor(Math.random() * activities.length)];
}

export default StudentDetail;
