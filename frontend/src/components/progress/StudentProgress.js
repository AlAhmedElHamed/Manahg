import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './StudentProgress.css';

const StudentProgress = () => {
  const { t } = useTranslation('courses');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('in-progress');

  
const fetchStudentProgress = useCallback(async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/progress/student');
        setCourses(response.data);
      } catch (err) {
        setError(t('progress.failedToLoadProgress'));
        console.error('Error fetching student progress:', err);
      } finally {
        setLoading(false);
      }
    }, [t]);

  useEffect(() => {
    fetchStudentProgress();
  }, [fetchStudentProgress]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'in_progress':
        return 'status-in-progress';
      case 'not_started':
        return 'status-not-started';
      default:
        return '';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'not_started':
        return 'Not Started';
      default:
        return status;
    }
  };

  const filterCoursesByStatus = (courses, status) => {
    if (status === 'all') {
      return courses;
    }
    
    const statusMap = {
      'completed': 'completed',
      'in-progress': 'in_progress',
      'not-started': 'not_started'
    };
    
    return courses.filter(course => course.completionStatus === statusMap[status]);
  };

  const filteredCourses = filterCoursesByStatus(courses, activeTab);

  if (loading) {
    return (
      <div className="student-progress loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading your progress...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-progress error">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="student-progress">
      <div className="progress-header">
        <h1>{t('progress.myLearningProgress')}</h1>
        <p>{t('progress.trackProgressDescription')}</p>
      </div>

      <div className="progress-overview">
        <div className="overview-card">
          <div className="overview-value">{courses.length}</div>
          <div className="overview-label">{t('progress.totalCourses')}</div>
        </div>
        <div className="overview-card">
          <div className="overview-value">
            {courses.filter(course => course.completionStatus === 'completed').length}
          </div>
          <div className="overview-label">{t('progress.completed')}</div>
        </div>
        <div className="overview-card">
          <div className="overview-value">
            {courses.filter(course => course.completionStatus === 'in_progress').length}
          </div>
          <div className="overview-label">{t('progress.inProgress')}</div>
        </div>
        <div className="overview-card">
          <div className="overview-value">
            {courses.filter(course => course.completionStatus === 'not_started').length}
          </div>
          <div className="overview-label">{t('progress.notStarted')}</div>
        </div>
      </div>

      <div className="progress-tabs">
        <div className="tab-headers">
          <button 
            className={`tab-header ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Courses
          </button>
          <button 
            className={`tab-header ${activeTab === 'in-progress' ? 'active' : ''}`}
            onClick={() => setActiveTab('in-progress')}
          >
            In Progress
          </button>
          <button 
            className={`tab-header ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed
          </button>
          <button 
            className={`tab-header ${activeTab === 'not-started' ? 'active' : ''}`}
            onClick={() => setActiveTab('not-started')}
          >
            Not Started
          </button>
        </div>

        <div className="courses-container">
          {filteredCourses.length === 0 ? (
            <div className="no-courses">
              <p>No courses found in this category.</p>
            </div>
          ) : (
            filteredCourses.map(course => (
              <div key={course.courseId} className="course-progress-card">
                <div className="course-thumbnail">
                  {course.courseThumbnail ? (
                    <img src={course.courseThumbnail} alt={course.courseTitle} />
                  ) : (
                    <div className="placeholder-thumbnail">
                      <i className="fas fa-book"></i>
                    </div>
                  )}
                </div>
                <div className="course-details">
                  <h3 className="course-title">{course.courseTitle}</h3>
                  <p className="course-description">{course.courseDescription}</p>
                  
                  <div className="progress-bar-container">
                    <div className="progress-info">
                      <span className="progress-percentage">{course.overallProgress}% Complete</span>
                      <span className={`course-status ${getStatusClass(course.completionStatus)}`}>
                        {getStatusLabel(course.completionStatus)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${course.overallProgress}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="course-meta">
                    <div className="meta-item">
                      <i className="fas fa-calendar-alt"></i>
                      <span>Enrolled: {formatDate(course.enrollmentDate)}</span>
                    </div>
                    <div className="meta-item">
                      <i className="fas fa-clock"></i>
                      <span>Last accessed: {formatDate(course.lastAccessDate)}</span>
                    </div>
                  </div>
                  
                  {course.nextAction && (
                    <div className="next-action">
                      <span className="next-label">Next up:</span>
                      <span className="next-item">
                        {course.nextAction.type === 'lesson' ? (
                          <i className="fas fa-book-open"></i>
                        ) : (
                          <i className="fas fa-question-circle"></i>
                        )}
                        {course.nextAction.title}
                      </span>
                    </div>
                  )}
                  
                  {course.recentAchievements && course.recentAchievements.length > 0 && (
                    <div className="recent-achievements">
                      <div className="achievements-label">Recent achievements:</div>
                      <div className="achievements-list">
                        {course.recentAchievements.map((achievement, index) => (
                          <div key={index} className="achievement-badge" title={achievement.description}>
                            <i className={achievement.icon || 'fas fa-award'}></i>
                            <span>{achievement.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="course-actions">
                    <Link 
                      to={`/courses/${course.courseId}`} 
                      className="btn btn-primary"
                    >
                      {course.completionStatus === 'not_started' ? 'Start Course' : 'Continue Learning'}
                    </Link>
                    <Link 
                      to={`/courses/${course.courseId}/progress`} 
                      className="btn btn-outline-secondary"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProgress;

