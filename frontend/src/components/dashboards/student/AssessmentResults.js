import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AssessmentResults.css';

const AssessmentResults = ({ studentId }) => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recent');
  
  
const fetchAssessmentData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock assessment data
      const mockAssessments = [
        {
          id: 1,
          title: 'React Fundamentals - Final Quiz',
          course: 'React Fundamentals',
          type: 'quiz',
          score: 85,
          maxScore: 100,
          completedAt: new Date(Date.now() - 3600000 * 24 * 2),
          duration: '45 minutes',
          questions: 20,
          correctAnswers: 17,
          status: 'completed',
          instructor: 'Sarah Johnson',
          feedback: 'Good understanding of core concepts. Work on advanced hooks and context API.'
        },
        {
          id: 2,
          title: 'JavaScript ES6 Features Assessment',
          course: 'Advanced JavaScript',
          type: 'test',
          score: 92,
          maxScore: 100,
          completedAt: new Date(Date.now() - 3600000 * 24 * 5),
          duration: '60 minutes',
          questions: 25,
          correctAnswers: 23,
          status: 'completed',
          instructor: 'Michael Chen',
          feedback: 'Excellent work! Your understanding of ES6 features is comprehensive.'
        },
        {
          id: 3,
          title: 'Node.js API Development - Midterm',
          course: 'Node.js Microservices',
          type: 'exam',
          score: 78,
          maxScore: 100,
          completedAt: new Date(Date.now() - 3600000 * 24 * 10),
          duration: '90 minutes',
          questions: 30,
          correctAnswers: 23,
          status: 'completed',
          instructor: 'Michael Chen',
          feedback: 'Good grasp of REST principles. Need improvement in error handling and middleware concepts.'
        },
        {
          id: 4,
          title: 'CSS Grid and Flexbox Challenge',
          course: 'Modern CSS Layouts',
          type: 'assignment',
          score: 88,
          maxScore: 100,
          completedAt: new Date(Date.now() - 3600000 * 24 * 15),
          duration: 'N/A',
          questions: null,
          correctAnswers: null,
          status: 'completed',
          instructor: 'Emily Rodriguez',
          feedback: 'Your layouts are well-structured. Consider adding more responsive breakpoints for better mobile experience.'
        }
      ];
      
      // Mock performance data
      const mockPerformanceData = {
        overall: {
          average: 85.75,
          highest: 92,
          lowest: 78,
          totalCompleted: 4,
          improvement: 7.2
        },
        byType: {
          quiz: { average: 85, count: 1 },
          test: { average: 92, count: 1 },
          exam: { average: 78, count: 1 },
          assignment: { average: 88, count: 1 }
        },
        bySubject: {
          'React': { average: 85, count: 1 },
          'JavaScript': { average: 92, count: 1 },
          'Node.js': { average: 78, count: 1 },
          'CSS': { average: 88, count: 1 }
        },
        recentTrend: [
          { date: new Date(Date.now() - 3600000 * 24 * 30), score: 72 },
          { date: new Date(Date.now() - 3600000 * 24 * 25), score: 75 },
          { date: new Date(Date.now() - 3600000 * 24 * 15), score: 88 },
          { date: new Date(Date.now() - 3600000 * 24 * 10), score: 78 },
          { date: new Date(Date.now() - 3600000 * 24 * 5), score: 92 },
          { date: new Date(Date.now() - 3600000 * 24 * 2), score: 85 }
        ],
        strengthsAndWeaknesses: {
          strengths: [
            { topic: 'JavaScript ES6 Features', proficiency: 92 },
            { topic: 'CSS Layout Techniques', proficiency: 88 },
            { topic: 'React Component Lifecycle', proficiency: 85 }
          ],
          weaknesses: [
            { topic: 'Node.js Error Handling', proficiency: 65 },
            { topic: 'Advanced React Hooks', proficiency: 70 },
            { topic: 'API Authentication', proficiency: 72 }
          ]
        }
      }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchAssessmentData();
  }, [studentId, fetchAssessmentData]);
  
  
      
      setAssessments(mockAssessments);
      setPerformanceData(mockPerformanceData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      setLoading(false);
    }
  };
  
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
  
  const renderAssessmentsList = () => {
    let filteredAssessments = [...assessments];
    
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
