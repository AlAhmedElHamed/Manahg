import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AssessmentManagement.css';

const AssessmentManagement = ({ instructorId }) => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questionBank, setQuestionBank] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  
  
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
          status: 'published',
          createdAt: new Date(Date.now() - 3600000 * 24 * 15),
          updatedAt: new Date(Date.now() - 3600000 * 24 * 5),
          questions: 20,
          timeLimit: 45, // minutes
          passingScore: 70,
          attempts: 2,
          completions: 87,
          averageScore: 82,
          description: 'Final assessment covering all React fundamentals concepts.',
          settings: {
            randomizeQuestions: true,
            showResults: 'after_submission',
            allowReview: true,
            requiresPassing: true
          }
        },
        {
          id: 2,
          title: 'JavaScript ES6 Features Assessment',
          course: 'Advanced JavaScript',
          type: 'test',
          status: 'published',
          createdAt: new Date(Date.now() - 3600000 * 24 * 30),
          updatedAt: new Date(Date.now() - 3600000 * 24 * 10),
          questions: 25,
          timeLimit: 60,
          passingScore: 75,
          attempts: 1,
          completions: 65,
          averageScore: 78,
          description: 'Comprehensive assessment of ES6+ JavaScript features.',
          settings: {
            randomizeQuestions: true,
            showResults: 'after_deadline',
            allowReview: false,
            requiresPassing: true
          }
        },
        {
          id: 3,
          title: 'Node.js API Development - Midterm',
          course: 'Node.js Microservices',
          type: 'exam',
          status: 'published',
          createdAt: new Date(Date.now() - 3600000 * 24 * 20),
          updatedAt: new Date(Date.now() - 3600000 * 24 * 20),
          questions: 30,
          timeLimit: 90,
          passingScore: 70,
          attempts: 1,
          completions: 42,
          averageScore: 75,
          description: 'Midterm exam covering Node.js API development concepts.',
          settings: {
            randomizeQuestions: false,
            showResults: 'after_grading',
            allowReview: true,
            requiresPassing: true
          }
        },
        {
          id: 4,
          title: 'CSS Grid and Flexbox Challenge',
          course: 'Modern CSS Layouts',
          type: 'assignment',
          status: 'published',
          createdAt: new Date(Date.now() - 3600000 * 24 * 25),
          updatedAt: new Date(Date.now() - 3600000 * 24 * 25),
          questions: null,
          timeLimit: null,
          passingScore: 60,
          attempts: null,
          completions: 38,
          averageScore: 82,
          description: 'Practical assignment to build responsive layouts using CSS Grid and Flexbox.',
          settings: {
            randomizeQuestions: false,
            showResults: 'after_grading',
            allowReview: true,
            requiresPassing: false
          }
        },
        {
          id: 5,
          title: 'React Performance Optimization Quiz',
          course: 'Advanced React Patterns',
          type: 'quiz',
          status: 'draft',
          createdAt: new Date(Date.now() - 3600000 * 24 * 3),
          updatedAt: new Date(Date.now() - 3600000 * 24 * 1),
          questions: 15,
          timeLimit: 30,
          passingScore: 70,
          attempts: 2,
          completions: 0,
          averageScore: 0,
          description: 'Quiz on React performance optimization techniques.',
          settings: {
            randomizeQuestions: true,
            showResults: 'after_submission',
            allowReview: true,
            requiresPassing: false
          }
        }
      ];
      
      // Mock question bank data
      const mockQuestionBank = [
        {
          id: 101,
          question: 'What is the purpose of React\'s useEffect hook?',
          type: 'multiple_choice',
          difficulty: 'medium',
          category: 'React Hooks',
          tags: ['hooks', 'lifecycle', 'effects'],
          createdAt: new Date(Date.now() - 3600000 * 24 * 30),
          options: [
            { id: 1, text: 'To handle side effects in functional components', correct: true },
            { id: 2, text: 'To create state variables in class components', correct: false },
            { id: 3, text: 'To optimize rendering performance', correct: false },
            { id: 4, text: 'To define component props', correct: false }
          ]
        },
        {
          id: 102,
          question: 'Which of the following is NOT a JavaScript primitive type?',
          type: 'multiple_choice',
          difficulty: 'easy',
          category: 'JavaScript Basics',
          tags: ['primitives', 'types', 'javascript'],
          createdAt: new Date(Date.now() - 3600000 * 24 * 45),
          options: [
            { id: 1, text: 'String', correct: false },
            { id: 2, text: 'Number', correct: false },
            { id: 3, text: 'Object', correct: true },
            { id: 4, text: 'Boolean', correct: false }
          ]
        },
        {
          id: 103,
          question: 'Explain the concept of closures in JavaScript and provide an example.',
          type: 'essay',
          difficulty: 'hard',
          category: 'JavaScript Advanced',
          tags: ['closures', 'scope', 'functions'],
          createdAt: new Date(Date.now() - 3600000 * 24 * 60),
          sampleAnswer: 'A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment). In JavaScript, closures are created every time a function is created, at function creation time. Example: function createCounter() { let count = 0; return function() { return ++count; }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchAssessmentData();
  }, [instructorId, fetchAssessmentData]);
  
   }'
        },
        {
          id: 104,
          question: 'What is the correct way to create a Node.js HTTP server?',
          type: 'code',
          difficulty: 'medium',
          category: 'Node.js Basics',
          tags: ['node', 'server', 'http'],
          createdAt: new Date(Date.now() - 3600000 * 24 * 20),
          sampleAnswer: 'const http = require(\'http\');\n\nconst server = http.createServer((req, res) => {\n  res.statusCode = 200;\n  res.setHeader(\'Content-Type\', \'text/plain\');\n  res.end(\'Hello World\');\n});\n\nserver.listen(3000, \'localhost\', () => {\n  console.log(\'Server running at http://localhost:3000/\');\n});'
        }
      ];
      
      setAssessments(mockAssessments);
      setQuestionBank(mockQuestionBank);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      setLoading(false);
    }
  };
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedAssessment(null);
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
  
  const getAssessmentTypeIcon = (type) => {
    switch (type) {
      case 'quiz':
        return 'fas fa-clipboard-check';
      case 'test':
        return 'fas fa-file-alt';
      case 'exam':
        return 'fas fa-book-open';
      case 'assignment':
        return 'fas fa-tasks';
      default:
        return 'fas fa-question-circle';
    }
  };
  
  const renderAssessmentsList = () => {
    let filteredAssessments = [...assessments];
    
    if (activeTab === 'published') {
      filteredAssessments = filteredAssessments.filter(assessment => 
        assessment.status === 'published'
      );
    } else if (activeTab === 'drafts') {
      filteredAssessments = filteredAssessments.filter(assessment => 
        assessment.status === 'draft'
      );
    } else if (activeTab === 'archived') {
      filteredAssessments = filteredAssessments.filter(assessment => 
        assessment.status === 'archived'
      );
    }
    
    return (
      <div className="assessments-list">
        {filteredAssessments.length === 0 ? (
          <div className="empty-list-message">
            {activeTab === 'all' 
              ? t('instructor.assessments.noAssessments') 
              : activeTab === 'published'
                ? t('instructor.assessments.noPublished')
                : activeTab === 'drafts'
                  ? t('instructor.assessments.noDrafts')
                  : t('instructor.assessments.noArchived')}
          </div>
        ) : (
          filteredAssessments.map(assessment => (
            <div 
              key={assessment.id} 
              className={`assessment-item ${selectedAssessment?.id === assessment.id ? 'selected' : ''}`}
              onClick={() => handleAssessmentSelect(assessment)}
            >
              <div className="assessment-type-icon">
                <i className={getAssessmentTypeIcon(assessment.type)}></i>
              </div>
              <div className="assessment-info">
                <div className="assessment-title">{assessment.title}</div>
                <div className="assessment-meta">
                  <span className="assessment-course">{assessment.course}</span>
                  <span className="assessment-type">{assessment.type}</span>
                </div>
                <div className="assessment-stats">
                  {assessment.questions && (
                    <span className="assessment-questions">
                      <i className="fas fa-question-circle"></i> {assessment.questions} {t('instructor.assessments.questions')}
                    </span>
                  )}
                  {assessment.completions > 0 && (
                    <span className="assessment-completions">
                      <i className="fas fa-users"></i> {assessment.completions} {t('instructor.assessments.completions')}
                    </span>
                  )}
                </div>
              </div>
              <div className="assessment-status">
                <span className={`status-badge status-${assessment.status}`}>
                  {assessment.status}
                </span>
                <div className="assessment-date">
                  {formatDate(assessment.updatedAt)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderQuestionBankList = () => {
    return (
      <div className="question-bank-list">
        {questionBank.length === 0 ? (
          <div className="empty-list-message">
            {t('instructor.assessments.noQuestions')}
          </div>
        ) : (
          questionBank.map(question => (
            <div 
              key={question.id} 
              className="question-item"
            >
              <div className="question-type-icon">
                {question.type === 'multiple_choice' && <i className="fas fa-list-ul"></i>}
                {question.type === 'essay' && <i className="fas fa-paragraph"></i>}
                {question.type === 'code' && <i className="fas fa-code"></i>}
              </div>
              <div className="question-info">
                <div className="question-text">{question.question}</div>
                <div className="question-meta">
                  <span className={`question-difficulty difficulty-${question.difficulty}`}>
                    {question.difficulty}
                  </span>
                  <span className="question-category">{question.category}</span>
                </div>
                <div className="question-tags">
                  {question.tags.map((tag, index) => (
                    <span key={index} className="question-tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="question-actions">
                <button className="action-btn">
                  <i className="fas fa-plus"></i>
                </button>
                <button className="action-btn">
                  <i className="fas fa-edit"></i>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderAssessmentDetail = () => {
    if (!selectedAssessment) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>{t('instructor.assessments.selectAssessment')}</h3>
          <p>{t('instructor.assessments.selectAssessmentDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="assessment-detail">
        <div className="detail-header">
          <h3>{selectedAssessment.title}</h3>
          <div className="detail-type">
            <i className={getAssessmentTypeIcon(selectedAssessment.type)}></i> {selectedAssessment.type}
          </div>
        </div>
        
        <div className="detail-course">{selectedAssessment.course}</div>
        
        <div className="detail-section">
          <div className="section-label">{t('instructor.assessments.description')}</div>
          <div className="description-content">
            {selectedAssessment.description}
          </div>
        </div>
        
        <div className="detail-section">
          <div className="section-label">{t('instructor.assessments.settings')}</div>
          <div className="settings-grid">
            <div className="setting-item">
              <div className="setting-label">{t('instructor.assessments.questions')}</div>
              <div className="setting-value">{selectedAssessment.questions || 'N/A'}</div>
            </div>
            <div className="setting-item">
              <div className="setting-label">{t('instructor.assessments.timeLimit')}</div>
              <div className="setting-value">
                {selectedAssessment.timeLimit 
                  ? `${selectedAssessment.timeLimit} ${t('instructor.assessments.minutes')}` 
                  : t('instructor.assessments.noLimit')}
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-label">{t('instructor.assessments.passingScore')}</div>
              <div className="setting-value">{selectedAssessment.passingScore}%</div>
            </div>
            <div className="setting-item">
              <div className="setting-label">{t('instructor.assessments.attempts')}</div>
              <div className="setting-value">
                {selectedAssessment.attempts 
                  ? selectedAssessment.attempts 
                  : t('instructor.assessments.unlimited')}
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-label">{t('instructor.assessments.randomize')}</div>
              <div className="setting-value">
                {selectedAssessment.settings.randomizeQuestions 
                  ? t('instructor.assessments.yes') 
                  : t('instructor.assessments.no')}
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-label">{t('instructor.assessments.showResults')}</div>
              <div className="setting-value">{selectedAssessment.settings.showResults}</div>
            </div>
          </div>
        </div>
        
        {selectedAssessment.completions > 0 && (
          <div className="detail-section">
            <div className="section-label">{t('instructor.assessments.performance')}</div>
            <div className="performance-stats">
              <div className="stat-item">
                <div className="stat-value">{selectedAssessment.completions}</div>
                <div className="stat-label">{t('instructor.assessments.completions')}</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{selectedAssessment.averageScore}%</div>
                <div className="stat-label">{t('instructor.assessments.averageScore')}</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">
                  {Math.round((selectedAssessment.averageScore >= selectedAssessment.passingScore 
                    ? selectedAssessment.completions * 0.85 
                    : selectedAssessment.completions * 0.65))}
                </div>
                <div className="stat-label">{t('instructor.assessments.passed')}</div>
              </div>
            </div>
          </div>
        )}
        
        <div className="detail-actions">
          <button className="action-btn primary">
            <i className="fas fa-edit"></i> {t('instructor.assessments.edit')}
          </button>
          {selectedAssessment.status === 'draft' ? (
            <button className="action-btn success">
              <i className="fas fa-check-circle"></i> {t('instructor.assessments.publish')}
            </button>
          ) : selectedAssessment.status === 'published' ? (
            <button className="action-btn warning">
              <i className="fas fa-archive"></i> {t('instructor.assessments.archive')}
            </button>
          ) : (
            <button className="action-btn success">
              <i className="fas fa-redo"></i> {t('instructor.assessments.republish')}
            </button>
          )}
          <button className="action-btn">
            <i className="fas fa-copy"></i> {t('instructor.assessments.duplicate')}
          </button>
          <button className="action-btn danger">
            <i className="fas fa-trash"></i> {t('instructor.assessments.delete')}
          </button>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="assessment-management-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.assessments.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="assessment-management">
      <div className="assessment-header">
        <h2>{t('instructor.assessments.title')}</h2>
        <div className="header-actions">
          <button className="new-assessment-btn">
            <i className="fas fa-plus"></i> {t('instructor.assessments.newAssessment')}
          </button>
          <button className="import-questions-btn">
            <i className="fas fa-file-import"></i> {t('instructor.assessments.importQuestions')}
          </button>
        </div>
      </div>
      
      <div className="assessment-tabs">
        <button 
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => handleTabChange('all')}
        >
          <i className="fas fa-th-list"></i> {t('instructor.assessments.all')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'published' ? 'active' : ''}`}
          onClick={() => handleTabChange('published')}
        >
          <i className="fas fa-check-circle"></i> {t('instructor.assessments.published')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'drafts' ? 'active' : ''}`}
          onClick={() => handleTabChange('drafts')}
        >
          <i className="fas fa-edit"></i> {t('instructor.assessments.drafts')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'archived' ? 'active' : ''}`}
          onClick={() => handleTabChange('archived')}
        >
          <i className="fas fa-archive"></i> {t('instructor.assessments.archived')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'question-bank' ? 'active' : ''}`}
          onClick={() => handleTabChange('question-bank')}
        >
          <i className="fas fa-database"></i> {t('instructor.assessments.questionBank')}
        </button>
      </div>
      
      <div className="assessment-content">
        {activeTab === 'question-bank' ? (
          <div className="question-bank-container">
            <div className="question-bank-header">
              <div className="search-container">
                <input 
                  type="text" 
                  placeholder={t('instructor.assessments.searchQuestions')} 
                  className="search-input"
                />
                <button className="search-btn">
                  <i className="fas fa-search"></i>
                </button>
              </div>
              <div className="filter-container">
                <select className="filter-select">
                  <option value="all">{t('instructor.assessments.allTypes')}</option>
                  <option value="multiple_choice">{t('instructor.assessments.multipleChoice')}</option>
                  <option value="essay">{t('instructor.assessments.essay')}</option>
                  <option value="code">{t('instructor.assessments.code')}</option>
                </select>
                <select className="filter-select">
                  <option value="all">{t('instructor.assessments.allDifficulties')}</option>
                  <option value="easy">{t('instructor.assessments.easy')}</option>
                  <option value="medium">{t('instructor.assessments.medium')}</option>
                  <option value="hard">{t('instructor.assessments.hard')}</option>
                </select>
              </div>
              <button className="new-question-btn">
                <i className="fas fa-plus"></i> {t('instructor.assessments.newQuestion')}
              </button>
            </div>
            {renderQuestionBankList()}
          </div>
        ) : (
          <div className="assessments-grid">
            <div className="assessments-sidebar">
              <div className="sidebar-header">
                <div className="search-container">
                  <input 
                    type="text" 
                    placeholder={t('instructor.assessments.searchAssessments')} 
                    className="search-input"
                  />
                  <button className="search-btn">
                    <i className="fas fa-search"></i>
                  </button>
                </div>
                <div className="filter-container">
                  <select className="filter-select">
                    <option value="all">{t('instructor.assessments.allCourses')}</option>
                    <option value="React Fundamentals">React Fundamentals</option>
                    <option value="Advanced JavaScript">Advanced JavaScript</option>
                    <option value="Node.js Microservices">Node.js Microservices</option>
                  </select>
                </div>
              </div>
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

export default AssessmentManagement;
