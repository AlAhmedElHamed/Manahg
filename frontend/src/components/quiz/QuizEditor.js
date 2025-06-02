import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './QuizEditor.css';
import QuestionBankSelector from './QuestionBankSelector';
import QuestionBankManager from './QuestionBankManager';
import QuizAIGradingTab from './QuizAIGradingTab';
import ProctoringSettings from './ProctoringSettings';
import ProctoringSessions from './ProctoringSessions';

const QuizEditor = () => {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('settings');
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [quizSettings, setQuizSettings] = useState({
    title: '',
    description: '',
    moduleId: '',
    lessonId: '',
    timeLimit: '',
    passingScore: 70,
    allowRetake: true,
    maxAttempts: 3,
    randomizeQuestions: false,
    showCorrectAnswers: true,
    useQuestionBanks: false,
    questionBankSettings: {
      preventRepetition: true,
      selectionStrategy: 'random'
    },
    questionBanks: []
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [showQuestionEditor, setShowQuestionEditor] = useState(false);
  const [showCertificateSettings, setShowCertificateSettings] = useState(false);
  const [certificateSettings, setCertificateSettings] = useState({
    enabled: false,
    template: 'default',
    customTemplate: '',
    title: 'Certificate of Completion',
    message: 'This is to certify that %NAME% has successfully completed the quiz %QUIZ_TITLE%',
    issuerName: '',
    issuerTitle: '',
    includeDate: true,
    includeLogo: true,
    logoUrl: ''
  });

  // Fetch quiz data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch modules with lessons
        const modulesResponse = await axios.get(`/api/courses/${courseId}/modules?includeLessons=true`);
        setModules(modulesResponse.data);
        
        if (quizId) {
          // Fetch quiz details
          const quizResponse = await axios.get(`/api/quizzes/${quizId}`);
          const quizData = quizResponse.data;
          
          setQuiz(quizData);
          setQuizSettings({
            title: quizData.title || '',
            description: quizData.description || '',
            moduleId: quizData.moduleId || '',
            lessonId: quizData.lessonId || '',
            timeLimit: quizData.timeLimit || '',
            passingScore: quizData.passingScore || 70,
            allowRetake: quizData.allowRetake !== undefined ? quizData.allowRetake : true,
            maxAttempts: quizData.maxAttempts || 3,
            randomizeQuestions: quizData.randomizeQuestions || false,
            showCorrectAnswers: quizData.showCorrectAnswers !== undefined ? quizData.showCorrectAnswers : true,
            useQuestionBanks: quizData.useQuestionBanks || false,
            questionBankSettings: quizData.questionBankSettings || {
              preventRepetition: true,
              selectionStrategy: 'random'
            },
            questionBanks: quizData.questionBanks || []
          });
          
          if (quizData.moduleId) {
            setSelectedModule(modules.find(m => m._id === quizData.moduleId));
          }
          
          setQuestions(quizData.questions || []);
          
          if (quizData.certificate) {
            setCertificateSettings({
              enabled: quizData.certificate.enabled || false,
              template: quizData.certificate.template || 'default',
              customTemplate: quizData.certificate.customTemplate || '',
              title: quizData.certificate.title || 'Certificate of Completion',
              message: quizData.certificate.message || 'This is to certify that %NAME% has successfully completed the quiz %QUIZ_TITLE%',
              issuerName: quizData.certificate.issuerName || '',
              issuerTitle: quizData.certificate.issuerTitle || '',
              includeDate: quizData.certificate.includeDate !== undefined ? quizData.certificate.includeDate : true,
              includeLogo: quizData.certificate.includeLogo !== undefined ? quizData.certificate.includeLogo : true,
              logoUrl: quizData.certificate.logoUrl || ''
            });
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load quiz data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [courseId, quizId]);

  // Handle quiz settings changes
  const handleSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle nested properties (e.g., questionBankSettings.preventRepetition)
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setQuizSettings(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setQuizSettings(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    if (name === 'moduleId' && value) {
      setSelectedModule(modules.find(m => m._id === value));
      setQuizSettings(prev => ({
        ...prev,
        lessonId: ''
      }));
    }
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      
      const data = {
        ...quizSettings,
        courseId
      };
      
      let response;
      
      if (quizId) {
        // Update existing quiz
        response = await axios.put(`/api/quizzes/${quizId}`, data);
      } else {
        // Create new quiz
        response = await axios.post(`/api/courses/${courseId}/quizzes`, data);
        
        // Redirect to the new quiz
        navigate(`/courses/${courseId}/quizzes/${response.data.quiz._id}/edit`);
        return;
      }
      
      setQuiz(response.data.quiz);
      setSuccessMessage('Quiz settings saved successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save quiz settings');
    } finally {
      setLoading(false);
      
      // Clear success message after 3 seconds
      if (successMessage) {
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      }
    }
  };

  const handleSaveCertificateSettings = async () => {
    try {
      setLoading(true);
      
      const response = await axios.put(`/api/quizzes/${quizId}/certificate`, certificateSettings);
      
      setQuiz(response.data.quiz);
      setSuccessMessage('Certificate settings saved successfully');
      setShowCertificateSettings(false);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save certificate settings');
    } finally {
      setLoading(false);
      
      // Clear success message after 3 seconds
      if (successMessage) {
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      }
    }
  };

  const handleCertificateSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setCertificateSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle deleting a question
  const handleDeleteQuestion = (questionId) => {
    setQuestions(questions.filter(q => q._id !== questionId));
    setSuccessMessage('Question removed. Remember to save your changes.');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  if (loading && !quiz) {
    return (
      <div className="quiz-editor loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-editor">
      <div className="quiz-editor-header">
        <h1>{quizId ? 'Edit Quiz' : 'Create Quiz'}</h1>
        <div className="header-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate(`/courses/${courseId}/quizzes`)}
          >
            <i className="fas fa-arrow-left"></i> Back to Quizzes
          </button>
          
          {quizId && (
            <button 
              className="btn btn-outline-primary"
              onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/preview`)}
            >
              <i className="fas fa-eye"></i> Preview Quiz
            </button>
          )}
        </div>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="quiz-editor-tabs">
        <button 
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <i className="fas fa-cog"></i> Settings
        </button>
        <button 
          className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`}
          onClick={() => setActiveTab('questions')}
          disabled={!quizId}
        >
          <i className="fas fa-question-circle"></i> Questions
        </button>
        <button 
          className={`tab-btn ${activeTab === 'question-banks' ? 'active' : ''}`}
          onClick={() => setActiveTab('question-banks')}
          disabled={!quizId}
        >
          <i className="fas fa-database"></i> Question Banks
        </button>
        <button 
          className={`tab-btn ${activeTab === 'certificate' ? 'active' : ''}`}
          onClick={() => setActiveTab('certificate')}
          disabled={!quizId}
        >
          <i className="fas fa-certificate"></i> Certificate
        </button>
        <button 
          className={`tab-btn ${activeTab === 'ai-grading' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai-grading')}
          disabled={!quizId}
        >
          <i className="fas fa-robot"></i> AI Grading
        </button>
        <button 
          className={`tab-btn ${activeTab === 'proctoring' ? 'active' : ''}`}
          onClick={() => setActiveTab('proctoring')}
          disabled={!quizId}
        >
          <i className="fas fa-user-shield"></i> Proctoring
        </button>
      </div>
      
      <div className="quiz-editor-content">
        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="settings-tab">
            <div className="form-group">
              <label htmlFor="title">Quiz Title</label>
              <input
                id="title"
                name="title"
                type="text"
                className="form-control"
                value={quizSettings.title}
                onChange={handleSettingsChange}
                placeholder="Enter quiz title"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                value={quizSettings.description}
                onChange={handleSettingsChange}
                placeholder="Enter quiz description"
                rows={3}
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="moduleId">Module (Optional)</label>
                <select
                  id="moduleId"
                  name="moduleId"
                  className="form-control"
                  value={quizSettings.moduleId}
                  onChange={handleSettingsChange}
                >
                  <option value="">Not assigned to a module</option>
                  {modules.map(module => (
                    <option key={module._id} value={module._id}>
                      {module.title}
                    </option>
                  ))}
                </select>
              </div>
              
              {selectedModule && selectedModule.lessons && selectedModule.lessons.length > 0 && (
                <div className="form-group">
                  <label htmlFor="lessonId">Lesson (Optional)</label>
                  <select
                    id="lessonId"
                    name="lessonId"
                    className="form-control"
                    value={quizSettings.lessonId}
                    onChange={handleSettingsChange}
                  >
                    <option value="">Not assigned to a lesson</option>
                    {selectedModule.lessons.map(lesson => (
                      <option key={lesson._id} value={lesson._id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="timeLimit">Time Limit (minutes, optional)</label>
                <input
                  id="timeLimit"
                  name="timeLimit"
                  type="number"
                  className="form-control"
                  value={quizSettings.timeLimit}
                  onChange={handleSettingsChange}
                  placeholder="No time limit"
                  min="0"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="passingScore">Passing Score (%)</label>
                <input
                  id="passingScore"
                  name="passingScore"
                  type="number"
                  className="form-control"
                  value={quizSettings.passingScore}
                  onChange={handleSettingsChange}
                  min="0"
                  max="100"
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group checkbox-group">
                <input
                  id="allowRetake"
                  name="allowRetake"
                  type="checkbox"
                  checked={quizSettings.allowRetake}
                  onChange={handleSettingsChange}
                />
                <label htmlFor="allowRetake">Allow students to retake the quiz</label>
              </div>
              
              {quizSettings.allowRetake && (
                <div className="form-group">
                  <label htmlFor="maxAttempts">Maximum Attempts</label>
                  <input
                    id="maxAttempts"
                    name="maxAttempts"
                    type="number"
                    className="form-control"
                    value={quizSettings.maxAttempts}
                    onChange={handleSettingsChange}
                    min="1"
                    required
                  />
                </div>
              )}
            </div>
            
            <div className="form-row">
              <div className="form-group checkbox-group">
                <input
                  id="randomizeQuestions"
                  name="randomizeQuestions"
                  type="checkbox"
                  checked={quizSettings.randomizeQuestions}
                  onChange={handleSettingsChange}
                />
                <label htmlFor="randomizeQuestions">Randomize question order</label>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  id="showCorrectAnswers"
                  name="showCorrectAnswers"
                  type="checkbox"
                  checked={quizSettings.showCorrectAnswers}
                  onChange={handleSettingsChange}
                />
                <label htmlFor="showCorrectAnswers">Show correct answers after submission</label>
              </div>
            </div>
            
            <div className="form-actions">
              <button 
                className="btn btn-primary"
                onClick={handleSaveSettings}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        )}
        
        {/* Questions Tab */}
        {activeTab === 'questions' && (
          <div className="questions-tab">
            <div className="questions-header">
              <h2>Quiz Questions</h2>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setCurrentQuestion(null);
                  setShowQuestionEditor(true);
                }}
              >
                <i className="fas fa-plus"></i> Add Question
              </button>
            </div>
            
            {questions.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-question-circle"></i>
                <p>No questions added yet</p>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => {
                    setCurrentQuestion(null);
                    setShowQuestionEditor(true);
                  }}
                >
                  Add Your First Question
                </button>
              </div>
            ) : (
              <div className="questions-list">
                {questions.map((question, index) => (
                  <div key={question._id || index} className="question-item">
                    <div className="question-number">{index + 1}</div>
                    <div className="question-content">
                      <div className="question-type">
                        {getQuestionTypeLabel(question.questionType)}
                      </div>
                      <div className="question-text">
                        {question.questionText}
                      </div>
                      <div className="question-points">
                        {question.points} {question.points === 1 ? 'point' : 'points'}
                      </div>
                    </div>
                    <div className="question-actions">
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => {
                          setCurrentQuestion(question);
                          setShowQuestionEditor(true);
                        }}
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteQuestion(question._id)}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Question Editor will be implemented in a separate component */}
          </div>
        )}
        
        {/* Question Banks Tab */}
        {activeTab === 'question-banks' && (
          <div className="question-banks-tab">
            <div className="tab-header">
              <h2>Question Banks</h2>
              <p className="tab-description">
                Question banks allow you to create pools of questions that can be randomly selected for each quiz attempt.
                This helps prevent cheating and provides a varied testing experience for students.
              </p>
            </div>
            
            <div className="question-banks-container">
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                      <h5 className="mb-0">Question Bank Settings</h5>
                    </div>
                    <div className="card-body">
                      <div className="form-check form-switch mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="useQuestionBanks"
                          name="useQuestionBanks"
                          checked={quizSettings.useQuestionBanks}
                          onChange={handleSettingsChange}
                        />
                        <label className="form-check-label" htmlFor="useQuestionBanks">
                          Use Question Banks
                        </label>
                      </div>
                      
                      {quizSettings.useQuestionBanks && (
                        <div className="question-bank-options">
                          <div className="form-check form-switch mb-3">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id="preventRepetition"
                              name="questionBankSettings.preventRepetition"
                              checked={quizSettings.questionBankSettings.preventRepetition}
                              onChange={handleSettingsChange}
                            />
                            <label className="form-check-label" htmlFor="preventRepetition">
                              Prevent Question Repetition
                              <i className="fas fa-info-circle ms-2" title="When enabled, the system will try to avoid giving the same questions to a student across multiple attempts"></i>
                            </label>
                          </div>
                          
                          <div className="form-group mb-3">
                            <label htmlFor="selectionStrategy">Selection Strategy</label>
                            <select
                              className="form-select"
                              id="selectionStrategy"
                              name="questionBankSettings.selectionStrategy"
                              value={quizSettings.questionBankSettings.selectionStrategy}
                              onChange={handleSettingsChange}
                            >
                              <option value="random">Random Selection</option>
                              <option value="difficulty_balanced">Balanced by Difficulty</option>
                              <option value="category_balanced">Balanced by Category</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {quizSettings.useQuestionBanks && (
                <div className="row">
                  <div className="col-md-12">
                    <QuestionBankSelector
                      courseId={courseId}
                      quizId={quizId}
                      value={quizSettings.questionBanks}
                      onChange={(banks) => {
                        setQuizSettings({
                          ...quizSettings,
                          questionBanks: banks
                        });
                        setSuccessMessage('Question banks updated. Remember to save your changes.');
                        setTimeout(() => setSuccessMessage(''), 3000);
                      }}
                      disabled={loading}
                    />
                  </div>
                </div>
              )}
              
              <div className="row mt-4">
                <div className="col-md-12">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">Manage Question Banks</h5>
                    </div>
                    <div className="card-body">
                      <p>
                        Create and manage question banks that can be used across multiple quizzes in this course.
                      </p>
                      <QuestionBankManager
                        courseId={courseId}
                        onSelectQuestionBank={(bank) => {
                          // Handle selecting a question bank if needed
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* AI Grading Tab */}
        {activeTab === 'ai-grading' && (
          <div className="ai-grading-tab">
            <div className="tab-header">
              <h2>AI Essay Grading</h2>
              <p className="tab-description">
                Configure AI-powered grading for essay and short answer questions. 
                AI grading can help you save time and provide consistent feedback to students.
              </p>
            </div>
            
            {quiz && (
              <QuizAIGradingTab
                quiz={quiz}
                onSave={(updatedQuiz) => {
                  setQuiz(updatedQuiz);
                  setSuccessMessage('AI grading settings saved successfully');
                  setTimeout(() => setSuccessMessage(''), 3000);
                }}
              />
            )}
          </div>
        )}
        
        {/* Proctoring Tab */}
        {activeTab === 'proctoring' && (
          <div className="proctoring-tab">
            <div className="tab-header">
              <h2>Proctoring & Anti-Cheating</h2>
              <p className="tab-description">
                Configure proctoring and anti-cheating settings for this quiz to ensure academic integrity.
                Enable webcam monitoring, screen sharing, and browser lockdown features to prevent cheating.
              </p>
            </div>
            
            {quiz && quizId && (
              <div className="proctoring-content">
                <div className="row">
                  <div className="col-md-12 mb-4">
                    <div className="card">
                      <div className="card-header">
                        <h5 className="mb-0">Proctoring Settings</h5>
                      </div>
                      <div className="card-body">
                        <ProctoringSettings 
                          quizId={quizId} 
                          onSave={() => {
                            setSuccessMessage('Proctoring settings saved successfully');
                            setTimeout(() => setSuccessMessage(''), 3000);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="row">
                  <div className="col-md-12">
                    <div className="card">
                      <div className="card-header">
                        <h5 className="mb-0">Proctoring Sessions</h5>
                      </div>
                      <div className="card-body">
                        <ProctoringSessions quizId={quizId} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Certificate Tab */}
        {activeTab === 'certificate' && (
          <div className="certificate-tab">
            <div className="certificate-header">
              <h2>Certificate Settings</h2>
              <button 
                className="btn btn-primary"
                onClick={() => setShowCertificateSettings(true)}
              >
                <i className="fas fa-cog"></i> Configure Certificate
              </button>
            </div>
            
            {!quiz.certificate || !quiz.certificate.enabled ? (
              <div className="empty-state">
                <i className="fas fa-certificate"></i>
                <p>Certificates are not enabled for this quiz</p>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => setShowCertificateSettings(true)}
                >
                  Enable Certificates
                </button>
              </div>
            ) : (
              <div className="certificate-preview">
                <div className="certificate-info">
                  <h3>Certificate Enabled</h3>
                  <p>Students who pass this quiz will receive a certificate</p>
                  
                  <div className="certificate-details">
                    <div className="detail-item">
                      <span className="detail-label">Template:</span>
                      <span className="detail-value">{getCertificateTemplateLabel(quiz.certificate.template)}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Title:</span>
                      <span className="detail-value">{quiz.certificate.title}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Issuer:</span>
                      <span className="detail-value">
                        {quiz.certificate.issuerName}
                        {quiz.certificate.issuerTitle && ` (${quiz.certificate.issuerTitle})`}
                      </span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Message:</span>
                      <span className="detail-value">{quiz.certificate.message}</span>
                    </div>
                  </div>
                  
                  <button 
                    className="btn btn-outline-primary"
                    onClick={() => setShowCertificateSettings(true)}
                  >
                    Edit Certificate Settings
                  </button>
                </div>
                
                <div className="certificate-image">
                  {/* Certificate preview image would go here */}
                  <div className="certificate-placeholder">
                    <i className="fas fa-certificate"></i>
                    <span>Certificate Preview</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* Certificate Settings Modal */}
            {showCertificateSettings && (
              <div className="modal-backdrop">
                <div className="modal-content">
                  <div className="modal-header">
                    <h4>Certificate Settings</h4>
                    <button 
                      className="close-btn"
                      onClick={() => setShowCertificateSettings(false)}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                  
                  <div className="modal-body">
                    <div className="form-group checkbox-group">
                      <input
                        id="certificateEnabled"
                        name="enabled"
                        type="checkbox"
                        checked={certificateSettings.enabled}
                        onChange={handleCertificateSettingsChange}
                      />
                      <label htmlFor="certificateEnabled">Enable certificates for this quiz</label>
                    </div>
                    
                    {certificateSettings.enabled && (
                      <>
                        <div className="form-group">
                          <label htmlFor="certificateTemplate">Certificate Template</label>
                          <select
                            id="certificateTemplate"
                            name="template"
                            className="form-control"
                            value={certificateSettings.template}
                            onChange={handleCertificateSettingsChange}
                          >
                            <option value="default">Default</option>
                            <option value="professional">Professional</option>
                            <option value="academic">Academic</option>
                            <option value="creative">Creative</option>
                            <option value="custom">Custom</option>
                          </select>
                        </div>
                        
                        {certificateSettings.template === 'custom' && (
                          <div className="form-group">
                            <label htmlFor="customTemplate">Custom Template URL</label>
                            <input
                              id="customTemplate"
                              name="customTemplate"
                              type="text"
                              className="form-control"
                              value={certificateSettings.customTemplate}
                              onChange={handleCertificateSettingsChange}
                              placeholder="Enter URL to custom template image"
                            />
                          </div>
                        )}
                        
                        <div className="form-group">
                          <label htmlFor="certificateTitle">Certificate Title</label>
                          <input
                            id="certificateTitle"
                            name="title"
                            type="text"
                            className="form-control"
                            value={certificateSettings.title}
                            onChange={handleCertificateSettingsChange}
                            placeholder="e.g., Certificate of Completion"
                            required
                          />
                        </div>
                        
                        <div className="form-group">
                          <label htmlFor="certificateMessage">Certificate Message</label>
                          <textarea
                            id="certificateMessage"
                            name="message"
                            className="form-control"
                            value={certificateSettings.message}
                            onChange={handleCertificateSettingsChange}
                            placeholder="Use %NAME% for student name and %QUIZ_TITLE% for quiz title"
                            rows={3}
                            required
                          />
                        </div>
                        
                        <div className="form-row">
                          <div className="form-group">
                            <label htmlFor="issuerName">Issuer Name</label>
                            <input
                              id="issuerName"
                              name="issuerName"
                              type="text"
                              className="form-control"
                              value={certificateSettings.issuerName}
                              onChange={handleCertificateSettingsChange}
                              placeholder="e.g., John Smith"
                            />
                          </div>
                          
                          <div className="form-group">
                            <label htmlFor="issuerTitle">Issuer Title</label>
                            <input
                              id="issuerTitle"
                              name="issuerTitle"
                              type="text"
                              className="form-control"
                              value={certificateSettings.issuerTitle}
                              onChange={handleCertificateSettingsChange}
                              placeholder="e.g., Course Instructor"
                            />
                          </div>
                        </div>
                        
                        <div className="form-row">
                          <div className="form-group checkbox-group">
                            <input
                              id="includeDate"
                              name="includeDate"
                              type="checkbox"
                              checked={certificateSettings.includeDate}
                              onChange={handleCertificateSettingsChange}
                            />
                            <label htmlFor="includeDate">Include issue date on certificate</label>
                          </div>
                          
                          <div className="form-group checkbox-group">
                            <input
                              id="includeLogo"
                              name="includeLogo"
                              type="checkbox"
                              checked={certificateSettings.includeLogo}
                              onChange={handleCertificateSettingsChange}
                            />
                            <label htmlFor="includeLogo">Include logo on certificate</label>
                          </div>
                        </div>
                        
                        {certificateSettings.includeLogo && (
                          <div className="form-group">
                            <label htmlFor="logoUrl">Logo URL</label>
                            <input
                              id="logoUrl"
                              name="logoUrl"
                              type="text"
                              className="form-control"
                              value={certificateSettings.logoUrl}
                              onChange={handleCertificateSettingsChange}
                              placeholder="Enter URL to logo image"
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  
                  <div className="modal-footer">
                    <button 
                      className="btn btn-secondary"
                      onClick={() => setShowCertificateSettings(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      className="btn btn-primary"
                      onClick={handleSaveCertificateSettings}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Certificate Settings'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Helper functions
const getQuestionTypeLabel = (type) => {
  switch (type) {
    case 'multiple_choice':
      return 'Multiple Choice';
    case 'single_choice':
      return 'Single Choice';
    case 'true_false':
      return 'True/False';
    case 'short_answer':
      return 'Short Answer';
    case 'essay':
      return 'Essay';
    case 'matching':
      return 'Matching';
    case 'fill_in_blanks':
      return 'Fill in the Blanks';
    default:
      return type;
  }
};

const getCertificateTemplateLabel = (template) => {
  switch (template) {
    case 'default':
      return 'Default';
    case 'professional':
      return 'Professional';
    case 'academic':
      return 'Academic';
    case 'creative':
      return 'Creative';
    case 'custom':
      return 'Custom';
    default:
      return template;
  }
};

export default QuizEditor;
