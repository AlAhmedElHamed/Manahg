import React, { useState, useEffect } from 'react';
import { 
  FaBook, 
  FaClock, 
  FaTrophy, 
  FaChartLine,
  FaPlayCircle,
  FaCheckCircle,
  FaLock
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentProgress } from '../../services/schoolService';

const LearningProgress = () => {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState({
    overallProgress: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalCourses: 0,
    recentActivity: [],
    achievements: [],
    weeklyGoal: { target: 5, completed: 3 },
    studyStreak: 7
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProgressData();
  }, [user]);

  const fetchProgressData = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      const data = await getStudentProgress(user.id);
      setProgressData({
        overallProgress: data.overallProgress || 0,
        completedCourses: data.completedCourses || 0,
        inProgressCourses: data.inProgressCourses || 0,
        totalCourses: data.totalCourses || 0,
        recentActivity: data.recentActivity || [],
        achievements: data.achievements || [],
        weeklyGoal: data.weeklyGoal || { target: 5, completed: 3 },
        studyStreak: data.studyStreak || 0
      });
    } catch (err) {
      console.error('Error fetching progress data:', err);
      setError('Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return '#28a745';
    if (percentage >= 60) return '#ffc107';
    if (percentage >= 40) return '#fd7e14';
    return '#dc3545';
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <div className="learning-progress-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="learning-progress-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchProgressData} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="learning-progress-container">
      {/* Overall Progress */}
      <div className="progress-overview">
        <div className="progress-circle">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#e9ecef"
              strokeWidth="8"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke={getProgressColor(progressData.overallProgress)}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 50}`}
              strokeDashoffset={`${2 * Math.PI * 50 * (1 - progressData.overallProgress / 100)}`}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="progress-text">
            <span className="progress-percentage">{progressData.overallProgress}%</span>
            <span className="progress-label">Complete</span>
          </div>
        </div>
        
        <div className="progress-stats">
          <div className="stat-item">
            <FaCheckCircle className="stat-icon completed" />
            <div className="stat-content">
              <span className="stat-value">{progressData.completedCourses}</span>
              <span className="stat-label">Completed</span>
            </div>
          </div>
          
          <div className="stat-item">
            <FaPlayCircle className="stat-icon in-progress" />
            <div className="stat-content">
              <span className="stat-value">{progressData.inProgressCourses}</span>
              <span className="stat-label">In Progress</span>
            </div>
          </div>
          
          <div className="stat-item">
            <FaBook className="stat-icon total" />
            <div className="stat-content">
              <span className="stat-value">{progressData.totalCourses}</span>
              <span className="stat-label">Total Courses</span>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Goal */}
      <div className="weekly-goal">
        <div className="goal-header">
          <h4><FaTrophy className="goal-icon" /> Weekly Goal</h4>
          <span className="goal-progress">
            {progressData.weeklyGoal.completed}/{progressData.weeklyGoal.target} lessons
          </span>
        </div>
        <div className="goal-progress-bar">
          <div 
            className="goal-fill" 
            style={{ 
              width: `${(progressData.weeklyGoal.completed / progressData.weeklyGoal.target) * 100}%` 
            }}
          ></div>
        </div>
      </div>

      {/* Study Streak */}
      <div className="study-streak">
        <div className="streak-content">
          <div className="streak-icon">
            <FaChartLine />
          </div>
          <div className="streak-info">
            <span className="streak-number">{progressData.studyStreak}</span>
            <span className="streak-label">Day Study Streak</span>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="recent-activity">
        <h4><FaClock className="activity-icon" /> Recent Activity</h4>
        <div className="activity-list">
          {progressData.recentActivity.length > 0 ? (
            progressData.recentActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  {activity.type === 'completed' ? (
                    <FaCheckCircle className="completed" />
                  ) : activity.type === 'started' ? (
                    <FaPlayCircle className="started" />
                  ) : (
                    <FaBook className="general" />
                  )}
                </div>
                <div className="activity-content">
                  <p className="activity-title">{activity.title}</p>
                  <p className="activity-description">{activity.description}</p>
                  <span className="activity-time">{activity.timeAgo}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="no-activity">
              <p>No recent activity</p>
              <p className="no-activity-subtitle">Start learning to see your progress here!</p>
            </div>
          )}
        </div>
      </div>

      {/* Achievements */}
      {progressData.achievements.length > 0 && (
        <div className="achievements">
          <h4><FaTrophy className="achievement-icon" /> Recent Achievements</h4>
          <div className="achievement-list">
            {progressData.achievements.slice(0, 3).map((achievement, index) => (
              <div key={index} className="achievement-item">
                <div className="achievement-badge">
                  <FaTrophy />
                </div>
                <div className="achievement-content">
                  <p className="achievement-title">{achievement.title}</p>
                  <p className="achievement-description">{achievement.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningProgress;