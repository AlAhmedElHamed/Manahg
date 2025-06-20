import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './CourseProgressStats.css';

const CourseProgressStats = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  
const fetchCourseStats = useCallback(async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/progress/course/${courseId}/stats`);
        setStats(response.data);
      } catch (err) {
        setError(t('progress.failedToLoadStats'));
        console.error('Error fetching course statistics:', err);
      } finally {
        setLoading(false);
      }
    }, [courseId]);

  useEffect(() => {
    fetchCourseStats();
  }, [fetchCourseStats]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="course-progress-stats loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading course statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-progress-stats error">
        <div className="alert alert-danger">{error}</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="course-progress-stats error">
        <div className="alert alert-danger">Course statistics not found</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
      </div>
    );
  }

  return (
    <div className="course-progress-stats">
      <div className="stats-header">
        <div className="header-left">
          <h1>Course Progress Statistics</h1>
          <p>Track student progress and engagement</p>
        </div>
        <div className="header-right">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate(`/courses/${courseId}`)}
          >
            <i className="fas fa-arrow-left"></i> Back to Course
          </button>
        </div>
      </div>
      
      <div className="stats-overview">
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{stats.totalStudents}</div>
            <div className="overview-label">Total Students</div>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{stats.completedCount}</div>
            <div className="overview-label">Completed</div>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-spinner"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{stats.inProgressCount}</div>
            <div className="overview-label">In Progress</div>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-percentage"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{stats.completionRate.toFixed(1)}%</div>
            <div className="overview-label">{t('progress.completionRate')}</div>
          </div>
        </div>
      </div>
      
      <div className="stats-tabs">
        <div className="tab-headers">
          <button 
            className={`tab-header ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fas fa-chart-pie"></i> {t('common.overview')}
          </button>
          <button 
            className={`tab-header ${activeTab === 'modules' ? 'active' : ''}`}
            onClick={() => setActiveTab('modules')}
          >
            <i className="fas fa-folder"></i> Modules
          </button>
          <button 
            className={`tab-header ${activeTab === 'quizzes' ? 'active' : ''}`}
            onClick={() => setActiveTab('quizzes')}
          >
            <i className="fas fa-question-circle"></i> Quizzes
          </button>
          <button 
            className={`tab-header ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            <i className="fas fa-history"></i> Recent Activity
          </button>
        </div>
        
        <div className="tab-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="overview-tab">
              <div className="progress-distribution">
                <h3>Student Progress Distribution</h3>
                <div className="distribution-chart">
                  <div className="chart-segment completed" style={{ width: `${stats.completionRate}%` }}>
                    <span className="segment-label">{stats.completedCount} Completed</span>
                  </div>
                  <div 
                    className="chart-segment in-progress" 
                    style={{ width: `${(stats.inProgressCount / stats.totalStudents) * 100}%` }}
                  >
                    <span className="segment-label">{stats.inProgressCount} In Progress</span>
                  </div>
                  <div 
                    className="chart-segment not-started" 
                    style={{ width: `${(stats.notStartedCount / stats.totalStudents) * 100}%` }}
                  >
                    <span className="segment-label">{stats.notStartedCount} Not Started</span>
                  </div>
                </div>
                <div className="distribution-legend">
                  <div className="legend-item">
                    <div className="legend-color completed"></div>
                    <span>Completed</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color in-progress"></div>
                    <span>In Progress</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color not-started"></div>
                    <span>Not Started</span>
                  </div>
                </div>
              </div>
              
              <div className="average-progress">
                <h3>Average Course Progress</h3>
                <div className="progress-circle">
                  <svg viewBox="0 0 36 36" className="circular-chart">
                    <path 
                      className="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path 
                      className="circle"
                      strokeDasharray={`${stats.averageProgress}, 100`}
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="percentage">{stats.averageProgress}%</text>
                  </svg>
                </div>
                <p className="progress-description">
                  On average, students have completed {stats.averageProgress}% of the course content.
                </p>
              </div>
            </div>
          )}
          
          {/* Modules Tab */}
          {activeTab === 'modules' && (
            <div className="modules-tab">
              <h3>Module Completion Statistics</h3>
              
              {stats.moduleStats.length === 0 ? (
                <div className="no-data">
                  <p>No module data available.</p>
                </div>
              ) : (
                <div className="modules-list">
                  {stats.moduleStats.map((module) => (
                    <div key={module.moduleId} className="module-stats-card">
                      <div className="module-info">
                        <h4 className="module-title">{module.title}</h4>
                        <div className="module-completion">
                          <span className="completion-count">
                            {module.completedByCount} / {stats.totalStudents} students completed
                          </span>
                          <span className="completion-rate">
                            {module.completionRate.toFixed(1)}% completion rate
                          </span>
                        </div>
                      </div>
                      
                      <div className="module-progress-bar">
                        <div 
                          className="module-progress-fill" 
                          style={{ width: `${module.completionRate}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Quizzes Tab */}
          {activeTab === 'quizzes' && (
            <div className="quizzes-tab">
              <h3>Quiz Performance Statistics</h3>
              
              {stats.quizStats.length === 0 ? (
                <div className="no-data">
                  <p>No quiz data available.</p>
                </div>
              ) : (
                <div className="quizzes-list">
                  {stats.quizStats.map((quiz) => (
                    <div key={quiz.quizId} className="quiz-stats-card">
                      <div className="quiz-info">
                        <h4 className="quiz-title">{quiz.title}</h4>
                        <div className="quiz-stats-details">
                          <div className="stats-item">
                            <span className="stats-label">Attempted by:</span>
                            <span className="stats-value">{quiz.attemptedByCount} students</span>
                          </div>
                          <div className="stats-item">
                            <span className="stats-label">Passed by:</span>
                            <span className="stats-value">{quiz.passedByCount} students</span>
                          </div>
                          <div className="stats-item">
                            <span className="stats-label">Pass rate:</span>
                            <span className="stats-value">{quiz.passRate.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="quiz-pass-rate">
                        <div className="pass-rate-chart">
                          <div className="pass-rate-label">{t('progress.passRate')}</div>
                          <div className="pass-rate-bar">
                            <div 
                              className="pass-rate-fill" 
                              style={{ width: `${quiz.passRate}%` }}
                            ></div>
                          </div>
                          <div className="pass-rate-percentage">{quiz.passRate.toFixed(1)}%</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <div className="activity-tab">
              <h3>Recent Student Activity</h3>
              
              {stats.recentActivity.length === 0 ? (
                <div className="no-data">
                  <p>{t('progress.noRecentActivity')}</p>
                </div>
              ) : (
                <div className="activity-list">
                  <div className="activity-table-header">
                    <div className="activity-column student-column">{t('progress.student')}</div>
                    <div className="activity-column last-access-column">{t('progress.lastAccess')}</div>
                    <div className="activity-column progress-column">{t('progress.progress')}</div>
                    <div className="activity-column status-column">{t('progress.status')}</div>
                  </div>
                  
                  {stats.recentActivity.map((activity, index) => (
                    <div key={index} className="activity-table-row">
                      <div className="activity-column student-column">
                        <div className="student-info">
                          <div className="student-name">
                            {activity.userId.firstName} {activity.userId.lastName}
                          </div>
                          <div className="student-email">{activity.userId.email}</div>
                        </div>
                      </div>
                      <div className="activity-column last-access-column">
                        {formatDate(activity.lastAccessDate)}
                      </div>
                      <div className="activity-column progress-column">
                        <div className="progress-bar-small">
                          <div 
                            className="progress-fill-small" 
                            style={{ width: `${activity.overallProgress}%` }}
                          ></div>
                        </div>
                        <div className="progress-percentage-small">
                          {activity.overallProgress}%
                        </div>
                      </div>
                      <div className="activity-column status-column">
                        <span className={`status-badge status-${activity.completionStatus}`}>
                          {activity.completionStatus === 'completed' ? 'Completed' : 
                           activity.completionStatus === 'in_progress' ? 'In Progress' : 
                           'Not Started'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseProgressStats;

