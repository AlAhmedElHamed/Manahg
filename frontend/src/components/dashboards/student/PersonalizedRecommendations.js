import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './PersonalizedRecommendations.css';
 


const PersonalizedRecommendations = ({ studentId }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [learningPath, setLearningPath] = useState(null);
  const [skillGaps, setSkillGaps] = useState([]);
  const [peerSuggestions, setPeerSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('forYou');
  
  const { t } = useTranslation('courses');
  
  useEffect(() => {
    fetchRecommendations();
  }, [studentId]);
  
  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      
      // In a real implementation, this would be an API call to an AI service
      // For now, we'll simulate the AI recommendations with mock data
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      // Mconst mockRecommendations = mockData.PersonalizedRecommendations_mockRecommendations;       studentsCount: 1876
        }
      ];
      
 const mockLearningPath = mockData.PersonalizedRecommendations_mockLearningPath;            ]
          }
        ]
      };
 const mockSkillGaps = mockData.PersonalizedRecommendations_mockSkillGaps;      importance: 'Medium'
        }
      ];
      
const mockPeerSuggestions = mockData.PersonalizedRecommendations_mockPeerSuggestions;,
          price: 149.99
        }
      ];
      
      setRecommendations(mockRecommendations);
      setLearningPath(mockLearningPath);
      setSkillGaps(mockSkillGaps);
      setPeerSuggestions(mockPeerSuggestions);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching AI recommendations:', error);
      setLoading(false);
    }
  };
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  const renderLearningPath = () => {
    if (!learningPath) return null;
    
    return (
      <div className="learning-path-section">
        <div className="section-header">
          <h3>{t('student.recommendations.learningPath')}</h3>
          <button className="view-all-btn">
            {t('student.recommendations.viewFullPath')}
          </button>
        </div>
        
        <div className="learning-path-card">
          <div className="learning-path-header">
            <div className="learning-path-info">
              <h4>{learningPath.title}</h4>
              <p>{learningPath.description}</p>
            </div>
            <div className="learning-path-progress">
              <div className="circular-progress">
                <svg viewBox="0 0 36 36" className="circular-chart">
                  <path className="circle-bg"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path className="circle"
                    strokeDasharray={`${learningPath.progress}, 100`}
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="percentage">{learningPath.progress}%</text>
                </svg>
              </div>
              <div className="time-estimate">
                <span className="estimate-label">{t('student.recommendations.estimatedTime')}</span>
                <span className="estimate-value">{learningPath.estimatedTimeToComplete}</span>
              </div>
            </div>
          </div>
          
          <div className="learning-path-roadmap">
            {learningPath.steps.map((step, index) => (
              <div 
                key={step.id} 
                className={`roadmap-step ${step.completed ? 'completed' : ''} ${step.current ? 'current' : ''}`}
              >
                <div className="step-indicator">
                  {step.completed ? (
                    <span className="step-completed-icon">✓</span>
                  ) : (
                    <span className="step-number">{index + 1}</span>
                  )}
                </div>
                <div className="step-content">
                  <h5 className="step-title">{step.title}</h5>
                  <div className="step-courses">
                    {step.courses.map(course => (
                      <div 
                        key={course.id} 
                        className={`step-course ${course.completed ? 'completed' : ''}`}
                      >
                        <span className="course-status-icon">
                          {course.completed ? '✓' : '○'}
                        </span>
                        <span className="course-title">{course.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="learning-path-actions">
            <div className="next-milestone">
              <span className="milestone-label">{t('student.recommendations.nextMilestone')}</span>
              <span className="milestone-value">{learningPath.nextMilestone}</span>
            </div>
            <button className="continue-path-btn">
              {t('student.recommendations.continueJourney')}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  const renderForYouTab = () => {
    return (
      <div className="for-you-tab">
        {renderLearningPath()}
        
        <div className="recommendations-section">
          <div className="section-header">
            <h3>{t('student.recommendations.personalizedCourses')}</h3>
          </div>
          
          <div className="recommendations-grid">
            {recommendations.map(course => (
              <div key={course.id} className="recommendation-card">
                <div className="recommendation-match">
                  <div className="match-label">{t('student.recommendations.match')}</div>
                  <div className="match-value">{course.match}%</div>
                </div>
                <div className="recommendation-thumbnail">
                  <img src={course.thumbnail} alt={course.title} />
                </div>
                <div className="recommendation-content">
                  <h4>{course.title}</h4>
                  <div className="recommendation-instructor">{t('student.recommendations.by')} {course.instructor}</div>
                  <div className="recommendation-meta">
                    <span className="recommendation-rating">
                      <span className="rating-star">★</span> {course.rating}
                    </span>
                    <span className="recommendation-students">
                      {course.studentsCount.toLocaleString()} {t('student.recommendations.students')}
                    </span>
                  </div>
                  <div className="recommendation-price">${course.price}</div>
                  <div className="recommendation-reason">
                    <div className="reason-label">{t('student.recommendations.whyRecommended')}</div>
                    <div className="reason-text">{course.reason}</div>
                  </div>
                </div>
                <div className="recommendation-actions">
                  <button className="view-course-btn">
                    {t('student.recommendations.viewCourse')}
                  </button>
                  <button className="save-later-btn">
                    {t('student.recommendations.saveLater')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  
  const renderSkillGapsTab = () => {
    return (
      <div className="skill-gaps-tab">
        <div className="skill-gaps-header">
          <div className="skill-gaps-info">
            <h3>{t('student.recommendations.skillGapAnalysis')}</h3>
            <p>{t('student.recommendations.skillGapDescription')}</p>
          </div>
          <button className="refresh-analysis-btn">
            <i className="fas fa-sync-alt"></i> {t('student.recommendations.refreshAnalysis')}
          </button>
        </div>
        
        <div className="skills-overview">
          <div className="skills-chart">
            <h4>{t('student.recommendations.currentSkillLevels')}</h4>
            <div className="skills-grid">
              {learningPath?.skills.map(skill => (
                <div key={skill.name} className="skill-item">
                  <div className="skill-info">
                    <div className="skill-name">{skill.name}</div>
                    <div className="skill-level">{skill.level}</div>
                  </div>
                  <div className="skill-progress-bar">
                    <div 
                      className="skill-progress-fill" 
                      style={{ width: `${skill.progress}%` }}
                    ></div>
                  </div>
                  <div className="skill-percentage">{skill.progress}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="skill-gaps-list">
          <h4>{t('student.recommendations.identifiedGaps')}</h4>
          <div className="gaps-table">
            <div className="gaps-table-header">
              <div className="gaps-column skill-column">{t('student.recommendations.skill')}</div>
              <div className="gaps-column current-column">{t('student.recommendations.currentLevel')}</div>
              <div className="gaps-column target-column">{t('student.recommendations.targetLevel')}</div>
              <div className="gaps-column gap-column">{t('student.recommendations.gap')}</div>
              <div className="gaps-column importance-column">{t('student.recommendations.importance')}</div>
              <div className="gaps-column recommendation-column">{t('student.recommendations.recommendation')}</div>
            </div>
            
            {skillGaps.map(gap => (
              <div key={gap.id} className="gaps-table-row">
                <div className="gaps-column skill-column">{gap.skill}</div>
                <div className="gaps-column current-column">{gap.currentLevel}</div>
                <div className="gaps-column target-column">{gap.targetLevel}</div>
                <div className={`gaps-column gap-column gap-${gap.gap.toLowerCase()}`}>{gap.gap}</div>
                <div className={`gaps-column importance-column importance-${gap.importance.toLowerCase()}`}>{gap.importance}</div>
                <div className="gaps-column recommendation-column">
                  <a href={`#course-${gap.courseId}`} className="course-recommendation-link">
                    {gap.recommendation}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="skill-gaps-actions">
          <button className="action-btn primary">
            {t('student.recommendations.createLearningPlan')}
          </button>
          <button className="action-btn secondary">
            {t('student.recommendations.downloadAnalysis')}
          </button>
        </div>
      </div>
    );
  };
  
  const renderPeerLearningTab = () => {
    return (
      <div className="peer-learning-tab">
        <div className="peer-learning-header">
          <h3>{t('student.recommendations.peerLearning')}</h3>
          <p>{t('student.recommendations.peerLearningDescription')}</p>
        </div>
        
        <div className="peer-suggestions-section">
          <h4>{t('student.recommendations.popularAmongPeers')}</h4>
          <div className="peer-suggestions-grid">
            {peerSuggestions.map(course => (
              <div key={course.id} className="peer-suggestion-card">
                <div className="peer-suggestion-thumbnail">
                  <img src={course.thumbnail} alt={course.title} />
                </div>
                <div className="peer-suggestion-content">
                  <h4>{course.title}</h4>
                  <div className="peer-suggestion-instructor">{t('student.recommendations.by')} {course.instructor}</div>
                  <div className="peer-suggestion-meta">
                    <span className="peer-suggestion-rating">
                      <span className="rating-star">★</span> {course.rating}
                    </span>
                    <span className="peer-suggestion-students">
                      {course.studentsCount.toLocaleString()} {t('student.recommendations.students')}
                    </span>
                  </div>
                  <div className="peer-suggestion-price">${course.price}</div>
                  <div className="peer-suggestion-reason">
                    <div className="reason-label">{t('student.recommendations.whyPopular')}</div>
                    <div className="reason-text">{course.reason}</div>
                  </div>
                </div>
                <div className="peer-suggestion-actions">
                  <button className="view-course-btn">
                    {t('student.recommendations.viewCourse')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="study-groups-section">
          <div className="section-header">
            <h4>{t('student.recommendations.studyGroups')}</h4>
            <button className="view-all-btn">
              {t('student.recommendations.findGroups')}
            </button>
          </div>
          
          <div className="study-groups-placeholder">
            <div className="placeholder-icon">👥</div>
            <h5>{t('student.recommendations.joinStudyGroup')}</h5>
            <p>{t('student.recommendations.studyGroupDescription')}</p>
            <button className="find-group-btn">
              {t('student.recommendations.findGroups')}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="ai-recommendations-loading">
        <div className="ai-loading-animation">
          <div className="ai-loading-pulse"></div>
        </div>
        <div className="ai-loading-text">
          {t('student.recommendations.analyzingPatterns')}
        </div>
      </div>
    );
  }
  
  return (
    <div className="personalized-recommendations">
      <div className="recommendations-header">
        <h2>
          <span className="ai-icon">🧠</span>
          {t('student.recommendations.title')}
        </h2>
        <div className="ai-badge">
          <span className="ai-badge-icon">AI</span>
          <span className="ai-badge-text">{t('student.recommendations.poweredBy')}</span>
        </div>
      </div>
      
      <div className="recommendations-tabs">
        <button 
          className={`tab-btn ${activeTab === 'forYou' ? 'active' : ''}`}
          onClick={() => handleTabChange('forYou')}
        >
          <i className="fas fa-star"></i> {t('student.recommendations.forYou')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'skillGaps' ? 'active' : ''}`}
          onClick={() => handleTabChange('skillGaps')}
        >
          <i className="fas fa-chart-line"></i> {t('student.recommendations.skillGaps')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'peerLearning' ? 'active' : ''}`}
          onClick={() => handleTabChange('peerLearning')}
        >
          <i className="fas fa-users"></i> {t('student.recommendations.peerLearning')}
        </button>
      </div>
      
      <div className="recommendations-content">
        {activeTab === 'forYou' && renderForYouTab()}
        {activeTab === 'skillGaps' && renderSkillGapsTab()}
        {activeTab === 'peerLearning' && renderPeerLearningTab()}
      </div>
      
      <div className="ai-explanation">
        <div className="ai-explanation-icon">💡</div>
        <div className="ai-explanation-content">
          <h4>{t('student.recommendations.howThisWorks')}</h4>
          <p>{t('student.recommendations.explanation')}</p>
        </div>
      </div>
    </div>
  );
};

export default PersonalizedRecommendations;

