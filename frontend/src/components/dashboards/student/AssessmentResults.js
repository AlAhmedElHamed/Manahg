import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import gradingService from '../../../services/gradingService';
import './AssessmentResults.css';
 


const AssessmentResults = ({ studentId }) => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recent');
  
  
  const [error, setError] = useState(null);
  
  const fetchAssessmentData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [assessmentData, performanceData] = await Promise.all([
        gradingService.getStudentAssessmentResults(studentId),
        gradingService.getStudentPerformanceData(studentId)
      ]);
      
      setAssessments(assessmentData);
      setPerformanceData(performanceData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      setError(error.message || 'Failed to load assessment data');
      setLoading(false);
    }
  }, [studentId]);
  
  useEffect(() => {
    if (studentId) {
      fetchAssessmentData();
    }
  }, [fetchAssessmentData]);
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  const handleAssessmentSelect = (assessment) => {
    setSelectedAssessment(assessment);
  };
  
  const formatDate = (date) => {
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const getScoreColor = (score) => {
    if (score >= 90) return 'excellent';
    if (score >= 80) return 'good';
    if (score >= 70) return 'average';
    return 'needs-improvement';
  };
  const filteredAssessments = mockData.AssessmentResults_filteredAssessments;    let filteredAssessments = [...assessments];
    
    if (activeTab === 'recent') {
      filteredAssessments.sort((a, b) => b.completedAt - a.completedAt);
    } else if (activeTab === 'highest') {
      filteredAssessments.sort((a, b) => b.score - a.score);
    } else if (activeTab === 'lowest') {
      filteredAssessments.sort((a, b) => a.score - b.score);
    }
    
    return (
      <div className="assessments-list">
        {filteredAssessments.map(assessment => (
          <div 
            key={assessment.id} 
            className={`assessment-item ${selectedAssessment?.id === assessment.id ? 'selected' : ''}`}
            onClick={() => handleAssessmentSelect(assessment)}
          >
            <div className="assessment-header">
              <div className="assessment-title">{assessment.title}</div>
              <div className={`assessment-score score-${getScoreColor(assessment.score)}`}>
                {assessment.score}%
              </div>
            </div>
            <div className="assessment-meta">
              <div className="assessment-course">{assessment.course}</div>
              <div className="assessment-type">{assessment.type}</div>
            </div>
            <div className="assessment-date">
              {formatDate(assessment.completedAt)}
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  const renderAssessmentDetail = () => {
    if (!selectedAssessment) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>{t('student.assessments.selectAssessment')}</h3>
          <p>{t('student.assessments.selectAssessmentDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="assessment-detail">
        <div className="detail-header">
          <h3>{selectedAssessment.title}</h3>
          <div className="detail-course">{selectedAssessment.course}</div>
        </div>
        
        <div className="detail-score-section">
          <div className="score-card">
            <div className="score-label">{t('student.assessments.yourScore')}</div>
            <div className={`score-value score-${getScoreColor(selectedAssessment.score)}`}>
              {selectedAssessment.score}%
            </div>
            <div className="score-max">
              {selectedAssessment.correctAnswers} / {selectedAssessment.questions} {t('student.assessments.correct')}
            </div>
          </div>
          
          <div className="score-stats">
            <div className="stat-item">
              <div className="stat-label">{t('student.assessments.type')}</div>
              <div className="stat-value">{selectedAssessment.type}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">{t('student.assessments.duration')}</div>
              <div className="stat-value">{selectedAssessment.duration}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">{t('student.assessments.completed')}</div>
              <div className="stat-value">{formatDate(selectedAssessment.completedAt)}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">{t('student.assessments.instructor')}</div>
              <div className="stat-value">{selectedAssessment.instructor}</div>
            </div>
          </div>
        </div>
        
        <div className="feedback-section">
          <h4>{t('student.assessments.instructorFeedback')}</h4>
          <div className="feedback-content">
            {selectedAssessment.feedback}
          </div>
        </div>
        
        <div className="detail-actions">
          <button className="action-btn">
            <i className="fas fa-eye"></i> {t('student.assessments.viewDetails')}
          </button>
          <button className="action-btn">
            <i className="fas fa-download"></i> {t('student.assessments.download')}
          </button>
          <button className="action-btn">
            <i className="fas fa-redo"></i> {t('student.assessments.retake')}
          </button>
        </div>
      </div>
    );
  };
  
  const renderPerformanceTab = () => {
    if (!performanceData) return null;
    
    return (
      <div className="performance-tab">
        <div className="performance-overview">
          <div className="overview-card">
            <div className="overview-label">{t('student.assessments.averageScore')}</div>
            <div className={`overview-value score-${getScoreColor(performanceData.overall.average)}`}>
              {performanceData.overall.average}%
            </div>
          </div>
          <div className="overview-card">
            <div className="overview-label">{t('student.assessments.highestScore')}</div>
            <div className={`overview-value score-${getScoreColor(performanceData.overall.highest)}`}>
              {performanceData.overall.highest}%
            </div>
          </div>
          <div className="overview-card">
            <div className="overview-label">{t('student.assessments.improvement')}</div>
            <div className="overview-value improvement">
              +{performanceData.overall.improvement}%
            </div>
          </div>
          <div className="overview-card">
            <div className="overview-label">{t('student.assessments.completed')}</div>
            <div className="overview-value">
              {performanceData.overall.totalCompleted}
            </div>
          </div>
        </div>
        
        <div className="performance-charts">
          <div className="chart-section">
            <h4>{t('student.assessments.scoresByType')}</h4>
            <div className="chart-container">
              {Object.entries(performanceData.byType).map(([type, data]) => (
                <div key={type} className="chart-bar-item">
                  <div className="chart-label">{type}</div>
                  <div className="chart-bar-container">
                    <div 
                      className={`chart-bar score-${getScoreColor(data.average)}`}
                      style={{ width: `${data.average}%` }}
                    ></div>
                  </div>
                  <div className="chart-value">{data.average}%</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="chart-section">
            <h4>{t('student.assessments.strengthsWeaknesses')}</h4>
            <div className="strengths-weaknesses">
              <div className="strengths-section">
                <h5>{t('student.assessments.strengths')}</h5>
                <ul className="strengths-list">
                  {performanceData.strengthsAndWeaknesses.strengths.map((item, index) => (
                    <li key={index} className="strength-item">
                      <span className="topic">{item.topic}</span>
                      <span className={`proficiency score-${getScoreColor(item.proficiency)}`}>
                        {item.proficiency}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="weaknesses-section">
                <h5>{t('student.assessments.weaknesses')}</h5>
                <ul className="weaknesses-list">
                  {performanceData.strengthsAndWeaknesses.weaknesses.map((item, index) => (
                    <li key={index} className="weakness-item">
                      <span className="topic">{item.topic}</span>
                      <span className={`proficiency score-${getScoreColor(item.proficiency)}`}>
                        {item.proficiency}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div className="improvement-suggestions">
          <h4>{t('student.assessments.improvementSuggestions')}</h4>
          <div className="suggestions-content">
            <div className="suggestion-item">
              <div className="suggestion-icon">📚</div>
              <div className="suggestion-content">
                <h5>{t('student.assessments.focusAreas')}</h5>
                <p>Based on your assessment results, consider focusing on <strong>Node.js Error Handling</strong> and <strong>Advanced React Hooks</strong> to improve your overall performance.</p>
              </div>
            </div>
            <div className="suggestion-item">
              <div className="suggestion-icon">🎯</div>
              <div className="suggestion-content">
                <h5>{t('student.assessments.recommendedResources')}</h5>
                <p>We recommend the following resources to help strengthen your weak areas:</p>
                <ul>
                  <li><a href="#">Advanced Error Handling in Node.js</a></li>
                  <li><a href="#">Mastering React Hooks</a></li>
                  <li><a href="#">API Authentication Best Practices</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="assessments-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('student.assessments.loading')}</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="assessments-error">
        <div className="error-icon">⚠️</div>
        <div className="error-message">{error}</div>
        <button 
          className="retry-button"
          onClick={fetchAssessmentData}
        >
          {t('common.tryAgain', 'Try Again')}
        </button>
      </div>
    );
  }
  
  return (
    <div className="assessment-results">
      <div className="assessments-header">
        <h2>{t('student.assessments.title')}</h2>
      </div>
      
      <div className="assessments-tabs">
        <button 
          className={`tab-btn ${activeTab === 'recent' ? 'active' : ''}`}
          onClick={() => handleTabChange('recent')}
        >
          {t('student.assessments.recent')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'highest' ? 'active' : ''}`}
          onClick={() => handleTabChange('highest')}
        >
          {t('student.assessments.highest')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'lowest' ? 'active' : ''}`}
          onClick={() => handleTabChange('lowest')}
        >
          {t('student.assessments.lowest')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'performance' ? 'active' : ''}`}
          onClick={() => handleTabChange('performance')}
        >
          {t('student.assessments.performance')}
        </button>
      </div>
      
      <div className="assessments-content">
        {activeTab === 'performance' ? (
          renderPerformanceTab()
        ) : (
          <div className="assessments-grid">
            <div className="assessments-sidebar">
              {renderAssessmentsList()}
            </div>
            <div className="assessment-detail-panel">
              {renderAssessmentDetail()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentResults;

