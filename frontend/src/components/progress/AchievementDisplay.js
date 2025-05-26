import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AchievementDisplay.css';

const AchievementDisplay = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  
const fetchAchievements = useCallback(async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/progress/user/${userId}/achievements`);
        setAchievements(response.data);
      } catch (err) {
        setError('Failed to load achievements. Please try again later.');
        console.error('Error fetching achievements:', err);
      } finally {
        setLoading(false);
      }
    }, [userId]);

  useEffect(() => {
    fetchAchievements();
  }, [userId, fetchAchievements]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const filteredAchievements = () => {
    if (filter === 'all') return achievements;
    if (filter === 'unlocked') return achievements.filter(achievement => achievement.unlocked);
    if (filter === 'locked') return achievements.filter(achievement => !achievement.unlocked);
    return achievements;
  };

  const getAchievementIcon = (category) => {
    switch (category) {
      case 'course_completion':
        return 'fa-graduation-cap';
      case 'quiz':
        return 'fa-question-circle';
      case 'streak':
        return 'fa-fire';
      case 'engagement':
        return 'fa-comments';
      case 'milestone':
        return 'fa-flag-checkered';
      default:
        return 'fa-award';
    }
  };

  const getAchievementColor = (category) => {
    switch (category) {
      case 'course_completion':
        return 'achievement-icon-green';
      case 'quiz':
        return 'achievement-icon-blue';
      case 'streak':
        return 'achievement-icon-orange';
      case 'engagement':
        return 'achievement-icon-purple';
      case 'milestone':
        return 'achievement-icon-red';
      default:
        return 'achievement-icon-gold';
    }
  };

  if (loading) {
    return (
      <div className="achievement-display loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading achievements...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="achievement-display error">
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

  return (
    <div className="achievement-display">
      <div className="achievement-header">
        <div className="header-left">
          <h1>Your Achievements</h1>
          <p>Track your progress and celebrate your learning milestones</p>
        </div>
        <div className="header-right">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/dashboard')}
          >
            <i className="fas fa-arrow-left"></i> Back to Dashboard
          </button>
        </div>
      </div>
      
      <div className="achievement-stats">
        <div className="stats-card">
          <div className="stats-icon">
            <i className="fas fa-trophy"></i>
          </div>
          <div className="stats-content">
            <div className="stats-value">{achievements.filter(a => a.unlocked).length}</div>
            <div className="stats-label">Achievements Unlocked</div>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">
            <i className="fas fa-lock"></i>
          </div>
          <div className="stats-content">
            <div className="stats-value">{achievements.filter(a => !a.unlocked).length}</div>
            <div className="stats-label">Locked Achievements</div>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">
            <i className="fas fa-percentage"></i>
          </div>
          <div className="stats-content">
            <div className="stats-value">
              {achievements.length > 0 
                ? Math.round((achievements.filter(a => a.unlocked).length / achievements.length) * 100)
                : 0}%
            </div>
            <div className="stats-label">Completion Rate</div>
          </div>
        </div>
      </div>
      
      <div className="achievement-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button 
          className={`filter-btn ${filter === 'unlocked' ? 'active' : ''}`}
          onClick={() => setFilter('unlocked')}
        >
          Unlocked
        </button>
        <button 
          className={`filter-btn ${filter === 'locked' ? 'active' : ''}`}
          onClick={() => setFilter('locked')}
        >
          Locked
        </button>
      </div>
      
      <div className="achievements-container">
        {filteredAchievements().length === 0 ? (
          <div className="no-achievements">
            <div className="empty-state">
              <i className="fas fa-trophy"></i>
              <h3>No achievements found</h3>
              <p>Complete courses and activities to earn achievements!</p>
            </div>
          </div>
        ) : (
          <div className="achievements-grid">
            {filteredAchievements().map(achievement => (
              <div 
                key={achievement.id} 
                className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
              >
                <div className={`achievement-icon ${getAchievementColor(achievement.category)}`}>
                  <i className={`fas ${getAchievementIcon(achievement.category)}`}></i>
                </div>
                <div className="achievement-content">
                  <h3 className="achievement-title">{achievement.title}</h3>
                  <p className="achievement-description">{achievement.description}</p>
                  
                  {achievement.unlocked ? (
                    <div className="achievement-date">
                      <i className="far fa-calendar-alt"></i> Earned on {formatDate(achievement.dateUnlocked)}
                    </div>
                  ) : (
                    <div className="achievement-progress">
                      <div className="progress-text">
                        <span>{achievement.progress || 0}%</span> completed
                      </div>
                      <div className="progress-bar-small">
                        <div 
                          className="progress-fill-small" 
                          style={{ width: `${achievement.progress || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  {achievement.reward && (
                    <div className="achievement-reward">
                      <i className="fas fa-gift"></i> {achievement.reward}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AchievementDisplay;
