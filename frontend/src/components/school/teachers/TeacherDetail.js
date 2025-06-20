import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FaArrowLeft, 
  FaEdit, 
  FaEnvelope, 
  FaPhone, 
  FaGraduationCap, 
  FaBook, 
  FaUserGraduate, 
  FaStar, 
  FaCalendarAlt,
  FaChartLine
} from 'react-icons/fa';
import { getTeacherById, getCoursesByTeacherId } from '../../../services/schoolService';

const TeacherDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation('courses');
  const [teacher, setTeacher] = useState(null);
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch teacher data
    const fetchTeacherData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch teacher data from API
        const teacherData = await getTeacherById(id);
        
        if (!teacherData) {
          setError('Teacher not found');
          setIsLoading(false);
          return;
        }
        
        // Fetch courses taught by this teacher
        const teacherCourses = await getCoursesByTeacherId(id);
        
        setTeacher(teacherData);
        setCourses(teacherCourses || []);
      } catch (error) {
        console.error('Error fetching teacher data:', error);
        setError('Failed to load teacher data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeacherData();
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
        <Link to="/school/teachers" className="back-link">
          <FaArrowLeft />
          <span>{t('common.backToTeachers', 'Back to Teachers')}</span>
        </Link>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="error-container">
        <h2>{t('common.notFound', 'Not Found')}</h2>
        <p>{t('school.teacherNotFound', 'The teacher you are looking for does not exist.')}</p>
        <Link to="/school/teachers" className="back-link">
          <FaArrowLeft />
          <span>{t('common.backToTeachers', 'Back to Teachers')}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="teacher-detail-page">
      <div className="page-header">
        <div className="header-navigation">
          <Link to="/school/teachers" className="back-link">
            <FaArrowLeft />
            <span>{t('common.backToTeachers', 'Back to Teachers')}</span>
          </Link>
        </div>
        <div className="header-actions">
          <Link to={`/school/teachers/${id}/edit`} className="edit-button">
            <FaEdit />
            <span>{t('common.edit', 'Edit')}</span>
          </Link>
        </div>
      </div>

      <div className="teacher-profile-header">
        <div className="teacher-avatar-container">
          <img 
            src={teacher.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=random&size=200`} 
            alt={teacher.name} 
            className="teacher-avatar large"
          />
          <span className={`status-indicator ${teacher.status}`}></span>
        </div>
        <div className="teacher-profile-info">
          <h1 className="teacher-name">{teacher.name}</h1>
          <p className="teacher-department">{teacher.department}</p>
          <div className="teacher-contact-info">
            <div className="contact-item">
              <FaEnvelope />
              <span>{teacher.email}</span>
            </div>
            {teacher.phone && (
              <div className="contact-item">
                <FaPhone />
                <span>{teacher.phone}</span>
              </div>
            )}
          </div>
          <div className="teacher-stats">
            <div className="stat-item">
              <div className="stat-icon">
                <FaGraduationCap />
              </div>
              <div className="stat-content">
                <div className="stat-value">{teacher.joinDate}</div>
                <div className="stat-label">{t('school.joinedOn', 'Joined On')}</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <FaBook />
              </div>
              <div className="stat-content">
                <div className="stat-value">{teacher.courses}</div>
                <div className="stat-label">{t('common.courses', 'Courses')}</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <FaUserGraduate />
              </div>
              <div className="stat-content">
                <div className="stat-value">{teacher.students}</div>
                <div className="stat-label">{t('common.students', 'Students')}</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <FaStar />
              </div>
              <div className="stat-content">
                <div className="stat-value">{teacher.rating.toFixed(1)}</div>
                <div className="stat-label">{t('common.rating', 'Rating')}</div>
              </div>
            </div>
          </div>
          <div className="teacher-status">
            <span className={`status-badge ${teacher.status}`}>
              {t(`common.${teacher.status}`, teacher.status)}
            </span>
          </div>
        </div>
      </div>

      <div className="teacher-tabs">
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
          className={`tab-item ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          {t('common.students', 'Students')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'performance' ? 'active' : ''}`}
          onClick={() => setActiveTab('performance')}
        >
          {t('school.performance', 'Performance')}
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="content-section">
              <h2 className="section-title">{t('common.about', 'About')}</h2>
              <p className="teacher-bio">{teacher.bio || t('school.noBioAvailable', 'No biography available for this teacher.')}</p>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('school.teachingExperience', 'Teaching Experience')}</h2>
              <div className="experience-timeline">
                {teacher.experience ? (
                  teacher.experience.map((exp, index) => (
                    <div className="timeline-item" key={index}>
                      <div className="timeline-marker">
                        <FaCalendarAlt />
                      </div>
                      <div className="timeline-content">
                        <h3 className="timeline-title">{exp.position}</h3>
                        <p className="timeline-institution">{exp.institution}</p>
                        <p className="timeline-period">{exp.period}</p>
                        <p className="timeline-description">{exp.description}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-data-message">{t('school.noExperienceData', 'No experience data available.')}</p>
                )}
              </div>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('common.skills', 'Skills')}</h2>
              <div className="skills-container">
                {teacher.skills ? (
                  teacher.skills.map((skill, index) => (
                    <div className="skill-tag" key={index}>
                      {skill}
                    </div>
                  ))
                ) : (
                  <p className="no-data-message">{t('school.noSkillsData', 'No skills data available.')}</p>
                )}
              </div>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('school.recentActivity', 'Recent Activity')}</h2>
              <div className="activity-timeline">
                {teacher.recentActivity ? (
                  teacher.recentActivity.map((activity, index) => (
                    <div className="activity-item" key={index}>
                      <div className="activity-icon">
                        <FaChartLine />
                      </div>
                      <div className="activity-content">
                        <p className="activity-description">{activity.description}</p>
                        <p className="activity-time">{activity.time}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-data-message">{t('school.noRecentActivity', 'No recent activity.')}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="courses-tab">
            <div className="content-section">
              <div className="section-header">
                <h2 className="section-title">{t('school.teacherCourses', 'Teacher Courses')}</h2>
                <Link to={`/school/teachers/${id}/courses/add`} className="add-button">
                  {t('school.assignCourse', 'Assign Course')}
                </Link>
              </div>
              
              {courses.length > 0 ? (
                <div className="courses-grid">
                  {courses.map(course => (
                    <div className="course-card" key={course.id}>
                      <div className="course-image-container">
                        <img 
                          src={course.thumbnail || 'https://via.placeholder.com/300x200?text=Course'} 
                          alt={course.title} 
                          className="course-image"
                        />
                        <span className={`course-status ${course.status}`}>
                          {t(`common.${course.status}`, course.status)}
                        </span>
                      </div>
                      <div className="course-content">
                        <h3 className="course-title">{course.title}</h3>
                        <p className="course-description">{course.description}</p>
                        <div className="course-meta">
                          <div className="meta-item">
                            <FaUserGraduate />
                            <span>{course.studentsCount} {t('common.students', 'Students')}</span>
                          </div>
                          <div className="meta-item">
                            <FaStar />
                            <span>{course.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <Link to={`/school/courses/${course.id}`} className="view-course-button">
                          {t('common.viewCourse', 'View Course')}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-data-container">
                  <p className="no-data-message">{t('school.noCoursesAssigned', 'No courses assigned to this teacher yet.')}</p>
                  <Link to={`/school/teachers/${id}/courses/add`} className="add-button">
                    {t('school.assignCourse', 'Assign Course')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="students-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.teacherStudents', 'Teacher Students')}</h2>
              <p className="section-description">
                {t('school.studentsEnrolledDesc', 'Students enrolled in courses taught by this teacher.')}
              </p>
              
              {teacher.studentsList && teacher.studentsList.length > 0 ? (
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t('common.name', 'Name')}</th>
                        <th>{t('common.course', 'Course')}</th>
                        <th>{t('common.enrollmentDate', 'Enrollment Date')}</th>
                        <th>{t('common.progress', 'Progress')}</th>
                        <th>{t('common.actions', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teacher.studentsList.map(student => (
                        <tr key={student.id}>
                          <td>
                            <div className="student-info">
                              <img 
                                src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random`} 
                                alt={student.name} 
                                className="student-avatar"
                              />
                              <div className="student-details">
                                <div className="student-name">{student.name}</div>
                                <div className="student-email">{student.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>{student.courseName}</td>
                          <td>{student.enrollmentDate}</td>
                          <td>
                            <div className="progress-container">
                              <div 
                                className="progress-bar" 
                                style={{ width: `${student.progress}%` }}
                              ></div>
                              <span className="progress-text">{student.progress}%</span>
                            </div>
                          </td>
                          <td>
                            <Link to={`/school/students/${student.id}`} className="action-button view">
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
                  <p className="no-data-message">{t('school.noStudentsEnrolled', 'No students enrolled with this teacher yet.')}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="performance-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.teacherPerformance', 'Teacher Performance')}</h2>
              <p className="section-description">
                {t('school.performanceMetricsDesc', 'Performance metrics and analytics for this teacher.')}
              </p>
              
              <div className="performance-metrics">
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.studentSatisfaction', 'Student Satisfaction')}</h3>
                  <div className="metric-value">{teacher.satisfaction || '85'}%</div>
                  <div className="rating-display large">
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} className={star <= Math.round(teacher.rating) ? 'star filled' : 'star'}>★</span>
                      ))}
                    </div>
                    <span className="rating-value">{teacher.rating.toFixed(1)}</span>
                  </div>
                </div>
                
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.courseCompletionRate', 'Course Completion Rate')}</h3>
                  <div className="metric-value">{teacher.completionRate || '78'}%</div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${teacher.completionRate || 78}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.averageStudentProgress', 'Average Student Progress')}</h3>
                  <div className="metric-value">{teacher.averageProgress || '65'}%</div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${teacher.averageProgress || 65}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.responseRate', 'Response Rate')}</h3>
                  <div className="metric-value">{teacher.responseRate || '92'}%</div>
                  <p className="metric-description">{t('school.avgResponseTime', 'Avg. Response Time')}: {teacher.responseTime || '6'} {t('common.hours', 'hours')}</p>
                </div>
              </div>
              
              <div className="performance-charts">
                <div className="chart-container">
                  <h3 className="chart-title">{t('school.studentEngagement', 'Student Engagement')}</h3>
                  <div className="chart-placeholder">
                    <p>{t('school.chartPlaceholder', 'Chart visualization will be displayed here.')}</p>
                  </div>
                </div>
                
                <div className="chart-container">
                  <h3 className="chart-title">{t('school.coursePopularity', 'Course Popularity')}</h3>
                  <div className="chart-placeholder">
                    <p>{t('school.chartPlaceholder', 'Chart visualization will be displayed here.')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDetail;

