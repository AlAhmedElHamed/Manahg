import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import gradingService from '../../../services/gradingService';
import './FeedbackManagement.css';
 


const FeedbackManagement = ({ instructorId }) => {
  const [feedback, setFeedback] = useState([]);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [stats, setStats] = useState(null);
  const [responseText, setResponseText] = useState('');
  const { t } = useTranslation();
  
  
const fetchFeedbackData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch feedback data from grading service
      const feedbackData = await gradingService.getInstructorFeedback(instructorId);
      
      // Extract feedback data and analytics from the response
      setFeedback(feedbackData.feedback || []);
      setStats(feedbackData.analytics || {
        totalFeedback: 0,
        averageRating: 0,
        responseRate: 0,
        feedbackByMonth: [],
        sentimentAnalysis: { positive: 0, neutral: 0, negative: 0 }
      });
    } catch (error) {
      console.error('Error fetching feedback:', error);
      setError('Failed to load feedback data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [instructorId]);

  useEffect(() => {
    fetchFeedbackData();
  }, [fetchFeedbackData]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedFeedback(null);
  };

  const handleFeedbackSelect = (feedback) => {
    setSelectedFeedback(feedback);
    setResponseText(feedback.response || '');
  };

  const handleResponseSubmit = async () => {
    if (!responseText.trim() || !selectedFeedback) return;
    
    try {
      // Submit response through grading service
      await gradingService.submitFeedbackResponse(selectedFeedback.id, responseText);
      
      const updatedFeedback = feedback.map(item => {
        if (item.id === selectedFeedback.id) {
          return {
            ...item,
            response: responseText,
            responseDate: new Date().toISOString().split('T')[0]
          };
        }
        return item;
      });
      
      setFeedback(updatedFeedback);
      setSelectedFeedback({
        ...selectedFeedback,
        response: responseText,
        responseDate: new Date().toISOString().split('T')[0]
      });
      
      // Show success message
      alert(t('instructor.feedback.responseSubmitted'));
      
      // Clear response text
      setResponseText('');
    } catch (error) {
      console.error('Error submitting response:', error);
      alert('Failed to submit response. Please try again.');
    }
  };

  const formatDate = (date) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'danger';
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'neutral':
        return '😐';
      case 'negative':
        return '😞';
      default:
        return '😐';
    }
  };
  const getFilteredFeedback = () => {
    let filteredFeedback = [...feedback];
    
    if (activeTab === 'pending') {
      filteredFeedback = filteredFeedback.filter(item => !item.response);
    }
    
    // Sort by date (newest first)
    filteredFeedback.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    return filteredFeedback;
  };

  const renderFeedbackDetail = () => {
    if (!selectedFeedback) return null;
    
    return (
      <div className="feedback-detail-panel">
        <div className="detail-header">
          <div className="student-info">
            <div className="student-avatar">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(selectedFeedback.studentName)}&background=random`} 
                alt={selectedFeedback.studentName} 
              />
            </div>
            <div className="student-details">
              <h3 className="student-name">{selectedFeedback.studentName}</h3>
              <div className="detail-course">{selectedFeedback.courseName}</div>
              <div className="detail-date">{formatDate(selectedFeedback.date)}</div>
            </div>
          </div>
          <div className="feedback-rating">
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map(star => (
                <i 
                  key={star} 
                  className={`${star <= selectedFeedback.rating ? 'fas' : 'far'} fa-star`}
                ></i>
              ))}
            </div>
            <div className="rating-value">{selectedFeedback.rating}/5</div>
          </div>
        </div>
        
        <div className="feedback-content">
          <div className="section-label">{t('instructor.feedback.studentComment')}</div>
          <div className="comment-content">
            <div className="sentiment-indicator">
              <span className="sentiment-icon">{getSentimentIcon(selectedFeedback.sentiment)}</span>
              <span className="sentiment-label">{t(`instructor.feedback.${selectedFeedback.sentiment}`)}</span>
            </div>
            <p>{selectedFeedback.comment}</p>
          </div>
          
          {selectedFeedback.tags && selectedFeedback.tags.length > 0 && (
            <div className="feedback-tags">
              <div className="section-label">{t('instructor.feedback.tags')}</div>
              <div className="tags-container">
                {selectedFeedback.tags.map(tag => (
                  <span key={tag} className={`tag tag-${tag}`}>
                    {t(`instructor.feedback.tag.${tag}`)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="response-section">
          <div className="section-label">{t('instructor.feedback.yourResponse')}</div>
          {selectedFeedback.response ? (
            <div className="existing-response">
              <div className="response-content">{selectedFeedback.response}</div>
              <div className="response-date">
                {t('instructor.feedback.respondedOn')} {formatDate(selectedFeedback.responseDate)}
              </div>
            </div>
          ) : (
            <div className="response-form">
              <textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder={t('instructor.feedback.responsePlaceholder')}
                className="response-textarea"
                rows={4}
              />
              <button 
                onClick={handleResponseSubmit}
                disabled={!responseText.trim()}
                className="send-response-btn"
              >
                <i className="fas fa-paper-plane"></i>
                {t('instructor.feedback.sendResponse')}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAnalyticsTab = () => {
    if (!stats) return null;
    
    return (
      <div className="analytics-container">
        <div className="analytics-overview">
          <div className="overview-card">
            <div className="overview-value">{stats.averageRating.toFixed(1)}</div>
            <div className="overview-label">{t('instructor.feedback.averageRating')}</div>
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map(star => (
                <i 
                  key={star} 
                  className={`${star <= Math.round(stats.averageRating) ? 'fas' : 'far'} fa-star`}
                ></i>
              ))}
            </div>
          </div>
          <div className="overview-card">
            <div className="overview-value">{stats.totalFeedback}</div>
            <div className="overview-label">{t('instructor.feedback.totalFeedback')}</div>
          </div>
          <div className="overview-card">
            <div className="overview-value">{stats.responseRate}%</div>
            <div className="overview-label">{t('instructor.feedback.responseRate')}</div>
          </div>
        </div>
        
        <div className="analytics-charts">
          <div className="chart-section">
            <h4>{t('instructor.feedback.sentimentAnalysis')}</h4>
            <div className="sentiment-chart">
              <div className="sentiment-bars">
                <div className="sentiment-bar">
                  <div className="bar-label">{t('instructor.feedback.positive')}</div>
                  <div className="bar-container">
                    <div 
                      className="bar positive" 
                      style={{ width: `${stats.sentimentBreakdown.positive}%` }}
                    ></div>
                  </div>
                  <div className="bar-value">{stats.sentimentBreakdown.positive}%</div>
                </div>
                <div className="sentiment-bar">
                  <div className="bar-label">{t('instructor.feedback.neutral')}</div>
                  <div className="bar-container">
                    <div 
                      className="bar neutral" 
                      style={{ width: `${stats.sentimentBreakdown.neutral}%` }}
                    ></div>
                  </div>
                  <div className="bar-value">{stats.sentimentBreakdown.neutral}%</div>
                </div>
                <div className="sentiment-bar">
                  <div className="bar-label">{t('instructor.feedback.negative')}</div>
                  <div className="bar-container">
                    <div 
                      className="bar negative" 
                      style={{ width: `${stats.sentimentBreakdown.negative}%` }}
                    ></div>
                  </div>
                  <div className="bar-value">{stats.sentimentBreakdown.negative}%</div>
                </div>
              </div>
              <div className="sentiment-legend">
                <div className="legend-item">
                  <div className="legend-color positive"></div>
                  <div className="legend-label">{t('instructor.feedback.positive')}</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color neutral"></div>
                  <div className="legend-label">{t('instructor.feedback.neutral')}</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color negative"></div>
                  <div className="legend-label">{t('instructor.feedback.negative')}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="chart-section">
            <h4>{t('instructor.feedback.courseRatings')}</h4>
            <div className="course-ratings-chart">
              {Object.entries(stats.courseRatings).map(([course, rating]) => (
                <div key={course} className="course-rating-item">
                  <div className="course-name">{course}</div>
                  <div className="rating-bar-container">
                    <div 
                      className={`rating-bar rating-${getRatingColor(rating)}`}
                      style={{ width: `${(rating / 5) * 100}%` }}
                    ></div>
                  </div>
                  <div className="course-rating-value">{rating.toFixed(1)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="improvement-suggestions">
          <h4>{t('instructor.feedback.improvementSuggestions')}</h4>
          <div className="suggestions-content">
            <div className="suggestion-item">
              <div className="suggestion-icon">📚</div>
              <div className="suggestion-content">
                <h5>{t('instructor.feedback.contentUpdate')}</h5>
                <p>{t('instructor.feedback.contentUpdateDesc')}</p>
              </div>
            </div>
            <div className="suggestion-item">
              <div className="suggestion-icon">⏱️</div>
              <div className="suggestion-content">
                <h5>{t('instructor.feedback.responseTime')}</h5>
                <p>{t('instructor.feedback.responseTimeDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="feedback-management-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.feedback.loading')}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="feedback-management-error">
        <div className="error-message">{error}</div>
        <button onClick={fetchFeedbackData} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="feedback-management">
      <div className="feedback-header">
        <h2>{t('instructor.feedback.title')}</h2>
        <button className="export-btn">
          <i className="fas fa-download"></i> {t('instructor.feedback.exportData')}
        </button>
      </div>
      
      <div className="feedback-tabs">
        <button 
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => handleTabChange('all')}
        >
          {t('instructor.feedback.allFeedback')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => handleTabChange('pending')}
        >
          {t('instructor.feedback.pendingResponse')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => handleTabChange('analytics')}
        >
          {t('instructor.feedback.analytics')}
        </button>
      </div>
      
      {activeTab === 'analytics' ? (
        renderAnalyticsTab()
      ) : (
        <div className="feedback-grid">
          <div className="feedback-sidebar">
            <div className="sidebar-header">
              <div className="search-container">
                <i className="fas fa-search"></i>
                <input 
                  type="text" 
                  placeholder={t('instructor.feedback.searchPlaceholder')}
                  className="search-input"
                />
              </div>
            </div>
            
            <div className="feedback-list">
              {getFilteredFeedback().length === 0 ? (
                <div className="empty-list-message">
                  {t('instructor.feedback.noFeedback')}
                </div>
              ) : (
                getFilteredFeedback().map(item => (
                  <div 
                    key={item.id} 
                    className={`feedback-item ${selectedFeedback?.id === item.id ? 'selected' : ''}`}
                    onClick={() => handleFeedbackSelect(item)}
                  >
                    <div className="feedback-header-item">
                      <div className="student-info">
                        <div className="student-avatar">
                          <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(item.studentName)}&background=random`} alt={item.studentName} />
                        </div>
                        <div className="student-details">
                          <div className="student-name">{item.studentName}</div>
                          <div className="course-name">{item.courseName}</div>
                        </div>
                      </div>
                      <div className="feedback-status">
                        {!item.response && (
                          <span className="status-badge">{t('instructor.feedback.pending')}</span>
                        )}
                      </div>
                    </div>
                    <div className="feedback-preview">
                      <div className="rating-display">
                        {[1, 2, 3, 4, 5].map(star => (
                          <i 
                            key={star} 
                            className={`${star <= item.rating ? 'fas' : 'far'} fa-star`}
                          ></i>
                        ))}
                      </div>
                      <div className="comment-preview">{item.comment}</div>
                      <div className="feedback-date">{formatDate(item.date)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="feedback-content">
            {selectedFeedback ? (
              renderFeedbackDetail()
            ) : (
              <div className="empty-state">
                <i className="fas fa-comments"></i>
                <h3>{t('instructor.feedback.selectFeedback')}</h3>
                <p>{t('instructor.feedback.selectFeedbackDesc')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackManagement;

