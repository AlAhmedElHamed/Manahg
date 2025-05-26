import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './FeedbackManagement.css';

const FeedbackManagement = ({ instructorId }) => {
  const [feedback, setFeedback] = useState([]);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [stats, setStats] = useState(null);
  const [responseText, setResponseText] = useState('');
  
  
const fetchFeedbackData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock feedback data
      const mockFeedback = [
        {
          id: 1,
          course: 'React Fundamentals',
          student: {
            id: 101,
            name: 'Emily Rodriguez',
            avatar: '/assets/images/avatars/student1.jpg'
          },
          rating: 4.5,
          title: 'Great course with practical examples',
          content: 'I really enjoyed this course. The examples were practical and helped me understand React concepts better. The instructor explained everything clearly and the pace was perfect for me. I especially liked the sections on hooks and context API.',
          sentiment: 'positive',
          date: new Date(Date.now() - 3600000 * 24 * 2),
          status: 'unresponded',
          public: true,
          tags: ['positive', 'content', 'teaching'],
          response: null
        },
        {
          id: 2,
          course: 'Advanced JavaScript',
          student: {
            id: 102,
            name: 'David Wilson',
            avatar: '/assets/images/avatars/student2.jpg'
          },
          rating: 3.0,
          title: 'Good content but needs more examples',
          content: 'The course content is solid and covers advanced JavaScript concepts well. However, I felt that some sections could use more practical examples. The theoretical explanations were good, but I learn better by doing. Would appreciate more hands-on exercises for complex topics like closures and prototypal inheritance.',
          sentiment: 'neutral',
          date: new Date(Date.now() - 3600000 * 24 * 5),
          status: 'responded',
          public: true,
          tags: ['neutral', 'content', 'exercises'],
          response: {
            content: 'Thank you for your feedback, David! I appreciate your suggestion about adding more practical examples. I\'m currently working on additional exercises for the sections on closures and prototypal inheritance, which will be added in the next course update. Please let me know if you have any specific topics you\'d like to see more examples for.',
            date: new Date(Date.now() - 3600000 * 24 * 4),
            public: true
          }
        },
        {
          id: 3,
          course: 'Node.js Microservices',
          student: {
            id: 103,
            name: 'Alex Johnson',
            avatar: '/assets/images/avatars/student3.jpg'
          },
          rating: 2.0,
          title: 'Content is outdated',
          content: 'I was disappointed to find that much of the course content is outdated. Several of the libraries used in the examples have deprecated methods, and the Node.js version used is several versions behind the current LTS. This made it difficult to follow along as I had to constantly look up the current way of doing things. Please update the course content.',
          sentiment: 'negative',
          date: new Date(Date.now() - 3600000 * 24 * 7),
          status: 'responded',
          public: true,
          tags: ['negative', 'outdated', 'technical'],
          response: {
            content: 'Hi Alex, thank you for bringing this to my attention. You\'re right that some of the content needs updating. I\'m currently in the process of revising the entire course to use the latest Node.js LTS version and updated libraries. The first modules of the updated content should be available within the next two weeks. I apologize for the inconvenience this has caused you.',
            date: new Date(Date.now() - 3600000 * 24 * 6),
            public: true
          }
        },
        {
          id: 4,
          course: 'React Fundamentals',
          student: {
            id: 104,
            name: 'Sophia Lee',
            avatar: '/assets/images/avatars/student4.jpg'
          },
          rating: 5.0,
          title: 'Best React course I\'ve taken!',
          content: 'This is hands down the best React course I\'ve taken. The instructor explains concepts clearly and the projects are well-designed to reinforce learning. I especially appreciated the section on performance optimization, which is often overlooked in other courses. The course structure makes it easy to follow along and build a solid understanding of React.',
          sentiment: 'positive',
          date: new Date(Date.now() - 3600000 * 24 * 3),
          status: 'unresponded',
          public: true,
          tags: ['positive', 'content', 'structure'],
          response: null
        },
        {
          id: 5,
          course: 'Node.js Microservices',
          student: {
            id: 105,
            name: 'James Wilson',
            avatar: '/assets/images/avatars/student5.jpg'
          },
          rating: 1.5,
          title: 'Too advanced without proper prerequisites',
          content: 'This course jumps into advanced concepts without properly explaining the prerequisites. It assumes too much prior knowledge and doesn\'t build a proper foundation. I found myself constantly pausing to look up basic concepts that should have been covered. The pace is also too fast, making it difficult to follow along. I would not recommend this for beginners to Node.js.',
          sentiment: 'negative',
          date: new Date(Date.now() - 3600000 * 24 * 10),
          status: 'unresponded',
          public: true,
          tags: ['negative', 'pacing', 'prerequisites'],
          response: null
        }
      ];
      
      // Mock stats data
      const mockStats = {
        averageRating: 3.2,
        totalFeedback: 5,
        sentimentBreakdown: {
          positive: 2,
          neutral: 1,
          negative: 2
        },
        responseRate: 40,
        courseRatings: {
          'React Fundamentals': 4.75,
          'Advanced JavaScript': 3.0,
          'Node.js Microservices': 1.75
        },
        recentTrend: [
          { date: new Date(Date.now() - 3600000 * 24 * 30), rating: 3.0 },
          { date: new Date(Date.now() - 3600000 * 24 * 25), rating: 3.2 },
          { date: new Date(Date.now() - 3600000 * 24 * 20), rating: 2.8 },
          { date: new Date(Date.now() - 3600000 * 24 * 15), rating: 3.0 },
          { date: new Date(Date.now() - 3600000 * 24 * 10), rating: 2.5 },
          { date: new Date(Date.now() - 3600000 * 24 * 5), rating: 3.0 },
          { date: new Date(Date.now() - 3600000 * 24 * 1), rating: 3.2 }
        ]
      }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchFeedbackData();
  }, [instructorId, fetchFeedbackData]);
  
  
      
      setFeedback(mockFeedback);
      setStats(mockStats);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching feedback data:', error);
      setLoading(false);
    }
  };
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedFeedback(null);
  };
  
  const handleFeedbackSelect = (feedback) => {
    setSelectedFeedback(feedback);
    setResponseText(feedback.response?.content || '');
  };
  
  const handleResponseSubmit = () => {
    if (!selectedFeedback || !responseText.trim()) return;
    
    const updatedFeedback = feedback.map(item => 
      item.id === selectedFeedback.id 
        ? { 
            ...item, 
            status: 'responded',
            response: {
              content: responseText,
              date: new Date(),
              public: true
            }
          } 
        : item
    );
    
    setFeedback(updatedFeedback);
    
    const updatedSelectedFeedback = {
      ...selectedFeedback,
      status: 'responded',
      response: {
        content: responseText,
        date: new Date(),
        public: true
      }
    };
    
    setSelectedFeedback(updatedSelectedFeedback);
    
    // Update stats
    const newStats = {
      ...stats,
      responseRate: Math.round((updatedFeedback.filter(item => item.status === 'responded').length / updatedFeedback.length) * 100)
    };
    
    setStats(newStats);
  };
  
  const formatDate = (date) => {
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const getRatingColor = (rating) => {
    if (rating >= 4) return 'excellent';
    if (rating >= 3) return 'good';
    if (rating >= 2) return 'average';
    return 'poor';
  };
  
  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'fas fa-smile';
      case 'neutral':
        return 'fas fa-meh';
      case 'negative':
        return 'fas fa-frown';
      default:
        return 'fas fa-question-circle';
    }
  };
  
  const renderFeedbackList = () => {
    let filteredFeedback = [...feedback];
    
    if (activeTab === 'unresponded') {
      filteredFeedback = filteredFeedback.filter(item => item.status === 'unresponded');
    } else if (activeTab === 'responded') {
      filteredFeedback = filteredFeedback.filter(item => item.status === 'responded');
    } else if (activeTab === 'positive') {
      filteredFeedback = filteredFeedback.filter(item => item.sentiment === 'positive');
    } else if (activeTab === 'negative') {
      filteredFeedback = filteredFeedback.filter(item => item.sentiment === 'negative');
    }
    
    return (
      <div className="feedback-list">
        {filteredFeedback.length === 0 ? (
          <div className="empty-list-message">
            {activeTab === 'all' 
              ? t('instructor.feedback.noFeedback') 
              : activeTab === 'unresponded'
                ? t('instructor.feedback.noUnresponded')
                : activeTab === 'responded'
                  ? t('instructor.feedback.noResponded')
                  : activeTab === 'positive'
                    ? t('instructor.feedback.noPositive')
                    : t('instructor.feedback.noNegative')}
          </div>
        ) : (
          filteredFeedback.map(item => (
            <div 
              key={item.id} 
              className={`feedback-item ${selectedFeedback?.id === item.id ? 'selected' : ''} ${item.status === 'unresponded' ? 'unresponded' : ''}`}
              onClick={() => handleFeedbackSelect(item)}
            >
              <div className="feedback-header">
                <div className="student-info">
                  <div className="student-avatar">
                    <img src={item.student.avatar} alt={item.student.name} />
                  </div>
                  <div className="student-name">{item.student.name}</div>
                </div>
                <div className={`feedback-rating rating-${getRatingColor(item.rating)}`}>
                  {item.rating.toFixed(1)}
                </div>
              </div>
              <div className="feedback-course">{item.course}</div>
              <div className="feedback-title">{item.title}</div>
              <div className="feedback-preview">
                {item.content.substring(0, 100)}...
              </div>
              <div className="feedback-meta">
                <div className="feedback-sentiment">
                  <i className={getSentimentIcon(item.sentiment)}></i>
                </div>
                <div className="feedback-date">{formatDate(item.date)}</div>
                {item.status === 'unresponded' && (
                  <div className="feedback-status">
                    <span className="status-badge">{t('instructor.feedback.needsResponse')}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderFeedbackDetail = () => {
    if (!selectedFeedback) {
      return (
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>{t('instructor.feedback.selectFeedback')}</h3>
          <p>{t('instructor.feedback.selectFeedbackDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="feedback-detail">
        <div className="detail-header">
          <div className="student-info">
            <div className="student-avatar">
              <img src={selectedFeedback.student.avatar} alt={selectedFeedback.student.name} />
            </div>
            <div>
              <div className="student-name">{selectedFeedback.student.name}</div>
              <div className="feedback-date">{formatDate(selectedFeedback.date)}</div>
            </div>
          </div>
          <div className="header-actions">
            <div className={`feedback-rating rating-${getRatingColor(selectedFeedback.rating)}`}>
              {selectedFeedback.rating.toFixed(1)}
            </div>
            <div className="feedback-sentiment">
              <i className={getSentimentIcon(selectedFeedback.sentiment)}></i>
            </div>
          </div>
        </div>
        
        <div className="detail-course">{selectedFeedback.course}</div>
        
        <div className="detail-section">
          <div className="feedback-title">{selectedFeedback.title}</div>
          <div className="feedback-content">
            {selectedFeedback.content}
          </div>
        </div>
        
        <div className="feedback-tags">
          {selectedFeedback.tags.map((tag, index) => (
            <span key={index} className={`feedback-tag tag-${tag}`}>{tag}</span>
          ))}
        </div>
        
        {selectedFeedback.response && (
          <div className="response-section">
            <div className="section-label">{t('instructor.feedback.yourResponse')}</div>
            <div className="response-content">
              <div className="response-text">{selectedFeedback.response.content}</div>
              <div className="response-date">{formatDate(selectedFeedback.response.date)}</div>
            </div>
          </div>
        )}
        
        <div className="response-composer">
          <div className="section-label">
            {selectedFeedback.response 
              ? t('instructor.feedback.updateResponse') 
              : t('instructor.feedback.addResponse')}
          </div>
          <textarea 
            className="response-input" 
            placeholder={t('instructor.feedback.typeResponse')}
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
          ></textarea>
          <div className="composer-actions">
            <div className="response-options">
              <label className="option-label">
                <input type="checkbox" defaultChecked={true} />
                <span>{t('instructor.feedback.makePublic')}</span>
              </label>
              <label className="option-label">
                <input type="checkbox" defaultChecked={true} />
                <span>{t('instructor.feedback.notifyStudent')}</span>
              </label>
            </div>
            <button 
              className="send-response-btn"
              onClick={handleResponseSubmit}
              disabled={!responseText.trim()}
            >
              {selectedFeedback.response 
                ? t('instructor.feedback.updateResponse') 
                : t('instructor.feedback.sendResponse')}
            </button>
          </div>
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
            <h4>{t('instructor.feedback.sentimentBreakdown')}</h4>
            <div className="sentiment-chart">
              <div className="sentiment-bar">
                <div 
                  className="sentiment-segment positive"
                  style={{ 
                    width: `${(stats.sentimentBreakdown.positive / stats.totalFeedback) * 100}%` 
                  }}
                >
                  {stats.sentimentBreakdown.positive}
                </div>
                <div 
                  className="sentiment-segment neutral"
                  style={{ 
                    width: `${(stats.sentimentBreakdown.neutral / stats.totalFeedback) * 100}%` 
                  }}
                >
                  {stats.sentimentBreakdown.neutral}
                </div>
                <div 
                  className="sentiment-segment negative"
                  style={{ 
                    width: `${(stats.sentimentBreakdown.negative / stats.totalFeedback) * 100}%` 
                  }}
                >
                  {stats.sentimentBreakdown.negative}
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
          <i className="fas fa-list"></i> {t('instructor.feedback.all')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'unresponded' ? 'active' : ''}`}
          onClick={() => handleTabChange('unresponded')}
        >
          <i className="fas fa-exclamation-circle"></i> {t('instructor.feedback.unresponded')}
          <span className="tab-badge">
            {feedback.filter(item => item.status === 'unresponded').length}
          </span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'responded' ? 'active' : ''}`}
          onClick={() => handleTabChange('responded')}
        >
          <i className="fas fa-check-circle"></i> {t('instructor.feedback.responded')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'positive' ? 'active' : ''}`}
          onClick={() => handleTabChange('positive')}
        >
          <i className="fas fa-smile"></i> {t('instructor.feedback.positive')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'negative' ? 'active' : ''}`}
          onClick={() => handleTabChange('negative')}
        >
          <i className="fas fa-frown"></i> {t('instructor.feedback.negative')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => handleTabChange('analytics')}
        >
          <i className="fas fa-chart-bar"></i> {t('instructor.feedback.analytics')}
        </button>
      </div>
      
      <div className="feedback-content">
        {activeTab === 'analytics' ? (
          renderAnalyticsTab()
        ) : (
          <div className="feedback-grid">
            <div className="feedback-sidebar">
              <div className="sidebar-header">
                <div className="search-container">
                  <input 
                    type="text" 
                    placeholder={t('instructor.feedback.searchFeedback')} 
                    className="search-input"
                  />
                  <button className="search-btn">
                    <i className="fas fa-search"></i>
                  </button>
                </div>
                <div className="filter-container">
                  <select className="filter-select">
                    <option value="all">{t('instructor.feedback.allCourses')}</option>
                    <option value="React Fundamentals">React Fundamentals</option>
                    <option value="Advanced JavaScript">Advanced JavaScript</option>
                    <option value="Node.js Microservices">Node.js Microservices</option>
                  </select>
                </div>
              </div>
              {renderFeedbackList()}
            </div>
            <div className="feedback-detail-panel">
              {renderFeedbackDetail()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackManagement;
