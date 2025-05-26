import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './CourseProgress.css';

const CourseProgress = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [learningPath, setLearningPath] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('learning-path');

  
const fetchCourseProgress = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch course progress
      const progressResponse = await axios.get(`/api/progress/course/${courseId}`);
      setProgress(progressResponse.data);
      
      // Fetch learning path
      const learningPathResponse = await axios.get(`/api/progress/course/${courseId}/learning-path`);
      setLearningPath(learningPathResponse.data);
      
      // Fetch achievements
      const achievementsResponse = await axios.get(`/api/progress/course/${courseId}/achievements`);
      setAchievements(achievementsResponse.data);
      
    } catch (err) {
      setError('Failed to load course progress. Please try again later.');
      console.error('Error fetching course progress:', err);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourseProgress();
  }, [fetchCourseProgress]); // removed courseId as a dependency

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0m';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    
    return `${minutes}m`;
  };

  const handleMarkLessonComplete = async (lessonId) => {
    try {
      await axios.post(`/api/progress/course/${courseId}/lesson/${lessonId}/complete`);
      
      // Refresh data
      const progressResponse = await axios.get(`/api/progress/course/${courseId}`);
      setProgress(progressResponse.data);
      
      const learningPathResponse = await axios.get(`/api/progress/course/${courseId}/learning-path`);
      setLearningPath(learningPathResponse.data);
      
      const achievementsResponse = await axios.get(`/api/progress/course/${courseId}/achievements`);
      setAchievements(achievementsResponse.data);
      
    } catch (err) {
      console.error('Error marking lesson as complete:', err);
    }
  };

  const navigateToContent = (type, id) => {
    if (type === 'lesson') {
      navigate(`/courses/${courseId}/lessons/${id}`);
    } else if (type === 'quiz') {
      navigate(`/courses/${courseId}/quizzes/${id}/take`);
    }
  };

  if (loading) {
    return (
      <div className="course-progress loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading course progress...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-progress error">
        <div className="alert alert-danger">{error}</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!progress || !learningPath) {
    return (
      <div className="course-progress error">
        <div className="alert alert-danger">Course progress not found</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="course-progress">
      <div className="progress-header">
        <div className="header-left">
          <h1>{progress.courseId.title} - Progress</h1>
          <p className="course-description">{progress.courseId.description}</p>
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
      
      <div className="progress-overview">
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-chart-pie"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{progress.overallProgress}%</div>
            <div className="overview-label">Overall Progress</div>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-book-open"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{progress.completedLessons.length}</div>
            <div className="overview-label">Lessons Completed</div>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-tasks"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{progress.completedModules.length}</div>
            <div className="overview-label">Modules Completed</div>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-icon">
            <i className="fas fa-award"></i>
          </div>
          <div className="overview-content">
            <div className="overview-value">{achievements.length}</div>
            <div className="overview-label">Achievements</div>
          </div>
        </div>
      </div>
      
      <div className="progress-tabs">
        <div className="tab-headers">
          <button 
            className={`tab-header ${activeTab === 'learning-path' ? 'active' : ''}`}
            onClick={() => setActiveTab('learning-path')}
          >
            <i className="fas fa-map-signs"></i> Learning Path
          </button>
          <button 
            className={`tab-header ${activeTab === 'achievements' ? 'active' : ''}`}
            onClick={() => setActiveTab('achievements')}
          >
            <i className="fas fa-trophy"></i> Achievements
          </button>
          <button 
            className={`tab-header ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            <i className="fas fa-history"></i> Activity
          </button>
        </div>
        
        <div className="tab-content">
          {/* Learning Path Tab */}
          {activeTab === 'learning-path' && (
            <div className="learning-path-tab">
              <div className="path-progress">
                <div className="path-progress-info">
                  <span>Step {learningPath.currentPosition.currentStep} of {learningPath.currentPosition.totalSteps}</span>
                  <span>{Math.round((learningPath.currentPosition.currentStep / learningPath.currentPosition.totalSteps) * 100)}% Complete</span>
                </div>
                <div className="path-progress-bar">
                  <div 
                    className="path-progress-fill" 
                    style={{ width: `${(learningPath.currentPosition.currentStep / learningPath.currentPosition.totalSteps) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="learning-path-modules">
                {learningPath.learningPath.map((module, moduleIndex) => (
                  <div key={module.id} className="learning-path-module">
                    <div className="module-header">
                      <div className="module-title">
                        <i className={`fas fa-folder${module.completed ? '-open' : ''}`}></i>
                        <h3>{module.title}</h3>
                      </div>
                      <div className="module-status">
                        {module.completed ? (
                          <span className="status-badge status-completed">
                            <i className="fas fa-check-circle"></i> Completed
                          </span>
                        ) : (
                          <span className="status-badge status-in-progress">
                            <i className="fas fa-spinner"></i> In Progress
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="module-items">
                      {module.items.map((item, itemIndex) => {
                        const isNextAction = learningPath.currentPosition.nextActionId === item.id;
                        
                        return (
                          <div 
                            key={item.id} 
                            className={`module-item ${item.completed ? 'completed' : ''} ${isNextAction ? 'next-action' : ''}`}
                          >
                            <div className="item-status">
                              {item.completed ? (
                                <div className="status-icon completed">
                                  <i className="fas fa-check-circle"></i>
                                </div>
                              ) : isNextAction ? (
                                <div className="status-icon next">
                                  <i className="fas fa-arrow-right"></i>
                                </div>
                              ) : (
                                <div className="status-icon">
                                  <i className="fas fa-circle"></i>
                                </div>
                              )}
                            </div>
                            
                            <div className="item-content">
                              <div className="item-title">
                                {item.type === 'lesson' ? (
                                  <i className="fas fa-book-open"></i>
                                ) : (
                                  <i className="fas fa-question-circle"></i>
                                )}
                                <span>{item.title}</span>
                                {isNextAction && (
                                  <span className="next-badge">Next</span>
                                )}
                              </div>
                              
                              {item.description && (
                                <div className="item-description">{item.description}</div>
                              )}
                            </div>
                            
                            <div className="item-actions">
                              {item.completed ? (
                                <button 
                                  className="btn btn-sm btn-outline-secondary"
                                  onClick={() => navigateToContent(item.type, item.id)}
                                >
                                  Review
                                </button>
                              ) : (
                                <>
                                  <button 
                                    className="btn btn-sm btn-primary"
                                    onClick={() => navigateToContent(item.type, item.id)}
                                  >
                                    {isNextAction ? 'Continue' : 'Start'}
                                  </button>
                                  
                                  {item.type === 'lesson' && (
                                    <button 
                                      className="btn btn-sm btn-outline-secondary"
                                      onClick={() => handleMarkLessonComplete(item.id)}
                                    >
                                      Mark Complete
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Achievements Tab */}
          {activeTab === 'achievements' && (
            <div className="achievements-tab">
              {achievements.length === 0 ? (
                <div className="no-achievements">
                  <div className="empty-state">
                    <i className="fas fa-trophy"></i>
                    <h3>No Achievements Yet</h3>
                    <p>Complete lessons and quizzes to earn achievements!</p>
                  </div>
                </div>
              ) : (
                <div className="achievements-grid">
                  {achievements.map((achievement, index) => (
                    <div key={index} className="achievement-card">
                      <div className="achievement-icon">
                        <i className={achievement.icon || 'fas fa-award'}></i>
                      </div>
                      <div className="achievement-content">
                        <h3 className="achievement-title">{achievement.title}</h3>
                        <p className="achievement-description">{achievement.description}</p>
                        <div className="achievement-date">
                          <i className="fas fa-calendar-alt"></i>
                          <span>Earned on {formatDate(achievement.awardedAt)}</span>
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
              <div className="activity-summary">
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="summary-content">
                    <div className="summary-value">{formatDate(progress.enrollmentDate)}</div>
                    <div className="summary-label">Enrollment Date</div>
                  </div>
                </div>
                
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="summary-content">
                    <div className="summary-value">
                      {formatDuration(progress.completedLessons.reduce((total, lesson) => total + (lesson.timeSpent || 0), 0))}
                    </div>
                    <div className="summary-label">Time Spent</div>
                  </div>
                </div>
                
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-check-double"></i>
                  </div>
                  <div className="summary-content">
                    <div className="summary-value">
                      {progress.quizAttempts.filter(attempt => attempt.passed).length} / {progress.quizAttempts.length}
                    </div>
                    <div className="summary-label">Quizzes Passed</div>
                  </div>
                </div>
              </div>
              
              <div className="activity-timeline">
                <h3 className="timeline-title">Activity Timeline</h3>
                
                <div className="timeline">
                  {/* Enrollment activity */}
                  <div className="timeline-item">
                    <div className="timeline-icon">
                      <i className="fas fa-user-plus"></i>
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-date">{formatDate(progress.enrollmentDate)}</div>
                      <div className="timeline-title">Enrolled in course</div>
                      <div className="timeline-description">You started your learning journey in this course</div>
                    </div>
                  </div>
                  
                  {/* Completed lessons */}
                  {progress.completedLessons.map((lesson) => (
                    <div key={lesson.lessonId._id} className="timeline-item">
                      <div className="timeline-icon">
                        <i className="fas fa-book-open"></i>
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-date">{formatDate(lesson.completedAt)}</div>
                        <div className="timeline-title">Completed lesson: {lesson.lessonId.title}</div>
                        <div className="timeline-description">
                          Time spent: {formatDuration(lesson.timeSpent)}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Completed modules */}
                  {progress.completedModules.map((module) => (
                    <div key={module.moduleId._id} className="timeline-item">
                      <div className="timeline-icon">
                        <i className="fas fa-folder-open"></i>
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-date">{formatDate(module.completedAt)}</div>
                        <div className="timeline-title">Completed module: {module.moduleId.title}</div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Quiz attempts */}
                  {progress.quizAttempts.map((attempt) => (
                    <div key={attempt._id} className="timeline-item">
                      <div className="timeline-icon">
                        <i className={`fas fa-${attempt.passed ? 'check-circle' : 'times-circle'}`}></i>
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-date">{formatDate(attempt.completedAt)}</div>
                        <div className="timeline-title">
                          {attempt.passed ? 'Passed' : 'Attempted'} quiz: {attempt.quizId.title}
                        </div>
                        <div className="timeline-description">
                          Score: {attempt.score}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {progress.completionStatus === 'completed' && progress.certificateId && (
        <div className="certificate-section">
          <div className="certificate-info">
            <div className="certificate-icon">
              <i className="fas fa-certificate"></i>
            </div>
            <div className="certificate-content">
              <h3>Course Completed!</h3>
              <p>Congratulations on completing this course. You've earned a certificate of completion.</p>
            </div>
            <div className="certificate-actions">
              <Link 
                to={`/certificates/${progress.certificateId._id}`}
                className="btn btn-primary"
              >
                View Certificate
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseProgress;
