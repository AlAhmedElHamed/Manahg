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
import { getStudentById, getCoursesByStudentId } from '../../../services/schoolService';

const StudentDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation('courses');
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [completedCourses, setCompletedCourses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch student data
    const fetchStudentData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch student data from API
        const studentData = await getStudentById(id);
        
        if (!studentData) {
          setError('Student not found');
          setIsLoading(false);
          return;
        }
        
        setStudent(studentData);
        
        // Fetch courses the student is enrolled in
        const studentCourses = await getCoursesByStudentId(id);
        
        if (studentCourses && studentCourses.length > 0) {
          // Filter enrolled vs completed courses
          const enrolled = studentCourses.filter(course => course.progress < 100);
          const completed = studentCourses.filter(course => course.progress === 100);
          setEnrolledCourses(enrolled);
          setCompletedCourses(completed);
          
          // Extract certificates from student data if available
          if (studentData.certificates && Array.isArray(studentData.certificates)) {
            setCertificates(studentData.certificates);
          }
          
          // Extract activity log from student data if available
          if (studentData.activityLog && Array.isArray(studentData.activityLog)) {
            // Sort activity log by timestamp (newest first)
            const sortedActivityLog = [...studentData.activityLog].sort(
              (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
            );
            setActivityLog(sortedActivityLog);
          }
        } else {
          // If no courses found, set empty arrays
          setEnrolledCourses([]);
          setCompletedCourses([]);
        }
      } catch (error) {
        console.error('Error fetching student data:', error);
        setError('Failed to load student data. Please try again later.');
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
  
  if (error) {
    return (
      <div className="error-container">
        <h2>{t('common.error', 'Error')}</h2>
        <p>{error}</p>
        <Link to="/school/students" className="back-link">
          <FaArrowLeft />
          <span>{t('common.backToStudents', 'Back to Students')}</span>
        </Link>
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

// Mock data helper functions removed - using real API data

export default StudentDetail;
