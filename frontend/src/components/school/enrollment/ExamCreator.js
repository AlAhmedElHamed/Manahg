import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSpinner, 
  FaTimes, 
  FaCheck,
  FaArrowUp,
  FaArrowDown,
  FaCopy,
  FaSave,
  FaEye,
  FaQuestionCircle
} from 'react-icons/fa';
import { 
  createExam, 
  updateExam, 
  deleteExam, 
  getExamById,
  getQuestionBank
} from '../../../services/schoolService';
import './ExamCreator.css';

const ExamCreator = ({ examId }) => {
  const { t } = useTranslation(['courses', 'common']);
  
  // State for exam data
  const [exam, setExam] = useState({
    title: '',
    description: '',
    instructions: '',
    timeLimit: 60,
    passingScore: 70,
    randomizeQuestions: true,
    showResults: true,
    questions: []
  });
  
  // State for question bank
  const [questionBank, setQuestionBank] = useState([]);
  
  // UI state
  const [activeSection, setActiveSection] = useState('general');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // Modal states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showQuestionBank, setShowQuestionBank] = useState(false);
  
  // Current question being edited
  const [currentQuestion, setCurrentQuestion] = useState({
    id: null,
    type: 'multiple-choice',
    text: '',
    options: [
      { id: 1, text: '', isCorrect: false },
      { id: 2, text: '', isCorrect: false },
      { id: 3, text: '', isCorrect: false },
      { id: 4, text: '', isCorrect: false }
    ],
    explanation: '',
    points: 1
  });
  
  // Fetch exam data if examId is provided
  useEffect(() => {
    const fetchExamData = async () => {
      if (!examId) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const examData = await getExamById(examId);
        if (examData) {
          setExam(examData);
        }
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching exam data:', err);
        setError(t('errors.fetchFailed', 'Failed to fetch exam data. Please try again.', { ns: 'common' }));
        setIsLoading(false);
      }
    };
    
    fetchExamData();
  }, [examId, t]);
  
  // Fetch question bank
  const fetchQuestionBank = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const questions = await getQuestionBank();
      setQuestionBank(questions || []);
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching question bank:', err);
      setError(t('errors.fetchFailed', 'Failed to fetch question bank. Please try again.', { ns: 'common' }));
      setIsLoading(false);
    }
  }, [t]);
  
  useEffect(() => {
    fetchQuestionBank();
  }, [fetchQuestionBank]);
  
  // Handle form input changes
  const handleExamChange = (e) => {
    const { name, value, type, checked } = e.target;
    setExam(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle question changes
  const handleQuestionChange = (e) => {
    const { name, value } = e.target;
    setCurrentQuestion(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle option changes
  const handleOptionChange = (optionId, field, value) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.map(option => 
        option.id === optionId 
          ? { ...option, [field]: field === 'isCorrect' ? value : value } 
          : field === 'isCorrect' && value 
            ? { ...option, isCorrect: false } 
            : option
      )
    }));
  };
  
  // Add new option
  const handleAddOption = () => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: [
        ...prev.options, 
        { 
          id: prev.options.length > 0 
            ? Math.max(...prev.options.map(o => o.id)) + 1 
            : 1, 
          text: '', 
          isCorrect: false 
        }
      ]
    }));
  };
  
  // Remove option
  const handleRemoveOption = (optionId) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.filter(option => option.id !== optionId)
    }));
  };
  
  // Add question to exam
  const handleAddQuestion = () => {
    // Validate question
    if (!currentQuestion.text.trim()) {
      setError(t('exam.questionRequired', 'Question text is required', { ns: 'courses' }));
      return;
    }
    
    // For multiple choice, ensure at least one correct answer
    if (currentQuestion.type === 'multiple-choice' && 
        !currentQuestion.options.some(option => option.isCorrect)) {
      setError(t('exam.correctAnswerRequired', 'At least one correct answer must be selected', { ns: 'courses' }));
      return;
    }
    
    const newQuestion = {
      ...currentQuestion,
      id: currentQuestion.id || Date.now().toString()
    };
    
    setExam(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    
    // Reset current question
    setCurrentQuestion({
      id: null,
      type: 'multiple-choice',
      text: '',
      options: [
        { id: 1, text: '', isCorrect: false },
        { id: 2, text: '', isCorrect: false },
        { id: 3, text: '', isCorrect: false },
        { id: 4, text: '', isCorrect: false }
      ],
      explanation: '',
      points: 1
    });
    
    setSuccessMessage(t('exam.questionAdded', 'Question added successfully', { ns: 'courses' }));
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  // Update existing question
  const handleUpdateQuestion = () => {
    // Validate question
    if (!currentQuestion.text.trim()) {
      setError(t('exam.questionRequired', 'Question text is required', { ns: 'courses' }));
      return;
    }
    
    // For multiple choice, ensure at least one correct answer
    if (currentQuestion.type === 'multiple-choice' && 
        !currentQuestion.options.some(option => option.isCorrect)) {
      setError(t('exam.correctAnswerRequired', 'At least one correct answer must be selected', { ns: 'courses' }));
      return;
    }
    
    setExam(prev => ({
      ...prev,
      questions: prev.questions.map(q => 
        q.id === currentQuestion.id ? currentQuestion : q
      )
    }));
    
    // Reset current question
    setCurrentQuestion({
      id: null,
      type: 'multiple-choice',
      text: '',
      options: [
        { id: 1, text: '', isCorrect: false },
        { id: 2, text: '', isCorrect: false },
        { id: 3, text: '', isCorrect: false },
        { id: 4, text: '', isCorrect: false }
      ],
      explanation: '',
      points: 1
    });
    
    setSuccessMessage(t('exam.questionUpdated', 'Question updated successfully', { ns: 'courses' }));
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  // Edit question
  const handleEditQuestion = (questionId) => {
    const questionToEdit = exam.questions.find(q => q.id === questionId);
    if (questionToEdit) {
      setCurrentQuestion(questionToEdit);
    }
  };
  
  // Delete question
  const handleDeleteQuestion = (questionId) => {
    setExam(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId)
    }));
    
    setSuccessMessage(t('exam.questionDeleted', 'Question deleted successfully', { ns: 'courses' }));
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  // Move question up in the list
  const handleMoveQuestionUp = (index) => {
    if (index === 0) return;
    
    const newQuestions = [...exam.questions];
    [newQuestions[index], newQuestions[index - 1]] = [newQuestions[index - 1], newQuestions[index]];
    
    setExam(prev => ({
      ...prev,
      questions: newQuestions
    }));
  };
  
  // Move question down in the list
  const handleMoveQuestionDown = (index) => {
    if (index === exam.questions.length - 1) return;
    
    const newQuestions = [...exam.questions];
    [newQuestions[index], newQuestions[index + 1]] = [newQuestions[index + 1], newQuestions[index]];
    
    setExam(prev => ({
      ...prev,
      questions: newQuestions
    }));
  };
  
  // Add question from question bank
  const handleAddFromQuestionBank = (question) => {
    const newQuestion = {
      ...question,
      id: Date.now().toString()
    };
    
    setExam(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    
    setShowQuestionBank(false);
    setSuccessMessage(t('exam.questionAdded', 'Question added successfully', { ns: 'courses' }));
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  // Save exam
  const handleSaveExam = async () => {
    // Validate exam
    if (!exam.title.trim()) {
      setError(t('exam.titleRequired', 'Exam title is required', { ns: 'courses' }));
      return;
    }
    
    setIsSaving(true);
    setError(null);
    
    try {
      let savedExam;
      
      if (examId) {
        // Update existing exam
        savedExam = await updateExam(examId, exam);
        setSuccessMessage(t('exam.updateSuccess', 'Exam updated successfully', { ns: 'courses' }));
      } else {
        // Create new exam
        savedExam = await createExam(exam);
        setSuccessMessage(t('exam.createSuccess', 'Exam created successfully', { ns: 'courses' }));
      }
      
      setExam(savedExam);
      setIsSaving(false);
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error saving exam:', err);
      setError(t('errors.saveFailed', 'Failed to save exam. Please try again.', { ns: 'common' }));
      setIsSaving(false);
    }
  };
  
  // Delete exam
  const handleDeleteExam = async () => {
    if (!examId) return;
    
    setIsSaving(true);
    setError(null);
    
    try {
      await deleteExam(examId);
      setShowDeleteConfirm(false);
      setIsSaving(false);
      setSuccessMessage(t('exam.deleteSuccess', 'Exam deleted successfully', { ns: 'courses' }));
      
      // Redirect or handle deletion success
      // For now, just reset the form
      setExam({
        title: '',
        description: '',
        instructions: '',
        timeLimit: 60,
        passingScore: 70,
        randomizeQuestions: true,
        showResults: true,
        questions: []
      });
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error deleting exam:', err);
      setError(t('errors.deleteFailed', 'Failed to delete exam. Please try again.', { ns: 'common' }));
      setIsSaving(false);
      setShowDeleteConfirm(false);
    }
  };
  
  // Toggle preview mode
  const handleTogglePreview = () => {
    setIsPreviewMode(!isPreviewMode);
    setCurrentPreviewQuestion(0);
  };
  
  // Navigate through questions in preview mode
  const handleNextQuestion = () => {
    if (currentPreviewQuestion < examData.questions.length - 1) {
      setCurrentPreviewQuestion(prev => prev + 1);
    }
  };
  
  const handlePrevQuestion = () => {
    if (currentPreviewQuestion > 0) {
      setCurrentPreviewQuestion(prev => prev - 1);
    }
  };
  
  // Render component
  return (
    <div className="exam-creator">
      {/* Header section */}
      <div className="exam-creator-header">
        <h2>{examId ? t('exam.editTitle', 'Edit Exam', { ns: 'courses' }) : t('exam.createTitle', 'Create New Exam', { ns: 'courses' })}</h2>
        <div className="header-actions">
          <button 
            className="btn btn-secondary"
            onClick={handleTogglePreview}
            disabled={examData.questions.length === 0}
            aria-label={isPreviewMode ? t('exam.exitPreview', 'Exit Preview', { ns: 'courses' }) : t('exam.preview', 'Preview Exam', { ns: 'courses' })}
          >
            <FaEye aria-hidden="true" />
            {isPreviewMode ? t('exam.exitPreview', 'Exit Preview', { ns: 'courses' }) : t('exam.preview', 'Preview Exam', { ns: 'courses' })}
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleSaveExam}
            disabled={isSubmitting || examData.title.trim() === ''}
            aria-label={t('actions.save', 'Save', { ns: 'common' })}
          >
            <FaSave aria-hidden="true" />
            {isSubmitting ? (
              <>
                <FaSpinner className="icon spinner" aria-hidden="true" />
                {t('status.saving', 'Saving...', { ns: 'common' })}
              </>
            ) : (
              t('actions.save', 'Save', { ns: 'common' })
            )}
          </button>
          {examId && (
            <button 
              className="btn btn-danger"
              onClick={() => setShowDeleteConfirm(true)}
              aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
            >
              <FaTrash aria-hidden="true" />
              {t('actions.delete', 'Delete', { ns: 'common' })}
            </button>
          )}
        </div>
      </div>
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message">
          <FaCheck aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}
      
      {/* Error message */}
      {error && (
        <div className="error-message">
          <FaTimes aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      
      {/* Main content */}
      {isLoading ? (
        <div className="loading-spinner">
          <FaSpinner className="spinner" aria-hidden="true" />
          <span>{t('status.loading', 'Loading...', { ns: 'common' })}</span>
        </div>
      ) : isPreviewMode ? (
        <div className="exam-preview">
          <div className="preview-header">
            <h3>{examData.title}</h3>
            <p className="preview-info">
              {examData.questions.length} {t('exam.questions', 'questions', { ns: 'courses' })}
              {examData.timeLimit ? ` • ${examData.timeLimit} ${t('exam.minutes', 'minutes', { ns: 'courses' })}` : ''}
              {examData.passingScore ? ` • ${t('exam.passingScore', 'Passing score', { ns: 'courses' })}: ${examData.passingScore}%` : ''}
            </p>
          </div>
          
          {examData.questions.length > 0 ? (
            <div className="preview-question">
              <div className="question-navigation">
                <button 
                  onClick={handlePrevQuestion}
                  disabled={currentPreviewQuestion === 0}
                  className="nav-button"
                  aria-label={t('exam.prevQuestion', 'Previous question', { ns: 'courses' })}
                >
                  &lt; {t('exam.prev', 'Previous', { ns: 'courses' })}
                </button>
                <span className="question-counter">
                  {currentPreviewQuestion + 1} / {examData.questions.length}
                </span>
                <button 
                  onClick={handleNextQuestion}
                  disabled={currentPreviewQuestion === examData.questions.length - 1}
                  className="nav-button"
                  aria-label={t('exam.nextQuestion', 'Next question', { ns: 'courses' })}
                >
                  {t('exam.next', 'Next', { ns: 'courses' })} &gt;
                </button>
              </div>
              
              {/* Current question preview */}
              <div className="question-preview">
                <h4 className="question-text">
                  {currentPreviewQuestion + 1}. {examData.questions[currentPreviewQuestion].text}
                </h4>
                <div className="question-options">
                  {examData.questions[currentPreviewQuestion].type === 'multiple-choice' && 
                    examData.questions[currentPreviewQuestion].options.map((option, index) => (
                      <div key={option.id || index} className="option">
                        <input 
                          type="radio" 
                          id={`option-${index}`} 
                          name="preview-option"
                          disabled
                        />
                        <label htmlFor={`option-${index}`}>{option.text}</label>
                        {option.isCorrect && <span className="correct-answer"> ✓ {t('exam.correctAnswer', 'Correct answer', { ns: 'courses' })}</span>}
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
          ) : (
            <p className="no-questions">{t('exam.noQuestions', 'No questions added yet.', { ns: 'courses' })}</p>
          )}
        </div>
      ) : (
        <div className="exam-editor">
          {/* Exam details form */}
          <div className="exam-form">
            <div className="form-group">
              <label htmlFor="title">{t('exam.title', 'Exam Title', { ns: 'courses' })} *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={examData.title}
                onChange={handleExamChange}
                required
                aria-required="true"
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="timeLimit">{t('exam.timeLimit', 'Time Limit (minutes)', { ns: 'courses' })}</label>
                <input
                  type="number"
                  id="timeLimit"
                  name="timeLimit"
                  value={examData.timeLimit}
                  onChange={handleExamChange}
                  min="0"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="passingScore">{t('exam.passingScore', 'Passing Score (%)', { ns: 'courses' })}</label>
                <input
                  type="number"
                  id="passingScore"
                  name="passingScore"
                  value={examData.passingScore}
                  onChange={handleExamChange}
                  min="0"
                  max="100"
                />
              </div>
            </div>
          </div>
          
          {/* Question editor */}
          <div className="question-editor">
            <h3>{t('exam.questionEditor', 'Question Editor', { ns: 'courses' })}</h3>
            
            <div className="form-group">
              <label htmlFor="questionText">{t('exam.questionText', 'Question Text', { ns: 'courses' })} *</label>
              <textarea
                id="questionText"
                name="text"
                value={currentQuestion.text}
                onChange={handleQuestionChange}
                rows="3"
                required
                aria-required="true"
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="questionType">{t('exam.questionType', 'Question Type', { ns: 'courses' })}</label>
                <select
                  id="questionType"
                  name="type"
                  value={currentQuestion.type}
                  onChange={handleQuestionChange}
                >
                  <option value="multiple-choice">{t('exam.multipleChoice', 'Multiple Choice', { ns: 'courses' })}</option>
                  <option value="true-false">{t('exam.trueFalse', 'True/False', { ns: 'courses' })}</option>
                  <option value="short-answer">{t('exam.shortAnswer', 'Short Answer', { ns: 'courses' })}</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="questionPoints">{t('exam.points', 'Points', { ns: 'courses' })}</label>
                <input
                  type="number"
                  id="questionPoints"
                  name="points"
                  value={currentQuestion.points}
                  onChange={handleQuestionChange}
                  min="1"
                />
              </div>
            </div>
            
            {currentQuestion.type === 'multiple-choice' && (
              <div className="options-editor">
                <h4>{t('exam.options', 'Answer Options', { ns: 'courses' })}</h4>
                
                {currentQuestion.options.map((option, index) => (
                  <div key={option.id || index} className="option-item">
                    <div className="option-content">
                      <input
                        type="radio"
                        id={`correct-${index}`}
                        name="correctOption"
                        checked={option.isCorrect}
                        onChange={() => handleOptionChange(option.id, 'isCorrect', true)}
                        aria-label={t('exam.markCorrect', 'Mark as correct answer', { ns: 'courses' })}
                      />
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) => handleOptionChange(option.id, 'text', e.target.value)}
                        placeholder={t('exam.optionText', 'Option text', { ns: 'courses' })}
                        aria-label={t('exam.optionText', 'Option text', { ns: 'courses' })}
                      />
                    </div>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => handleRemoveOption(option.id)}
                      aria-label={t('actions.remove', 'Remove', { ns: 'common' })}
                    >
                      <FaTrash aria-hidden="true" />
                    </button>
                  </div>
                ))}
                
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleAddOption}
                  aria-label={t('exam.addOption', 'Add Option', { ns: 'courses' })}
                >
                  <FaPlus aria-hidden="true" />
                  {t('exam.addOption', 'Add Option', { ns: 'courses' })}
                </button>
              </div>
            )}
            
            <div className="question-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={editingQuestionId ? handleUpdateQuestion : handleAddQuestion}
                disabled={!currentQuestion.text.trim()}
                aria-label={editingQuestionId ? t('actions.update', 'Update Question', { ns: 'common' }) : t('exam.addQuestion', 'Add Question', { ns: 'courses' })}
              >
                {editingQuestionId ? (
                  <>
                    <FaEdit aria-hidden="true" />
                    {t('actions.update', 'Update Question', { ns: 'common' })}
                  </>
                ) : (
                  <>
                    <FaPlus aria-hidden="true" />
                    {t('exam.addQuestion', 'Add Question', { ns: 'courses' })}
                  </>
                )}
              </button>
            </div>
          </div>
          
          {/* Questions list */}
          <div className="questions-list">
            <h3>{t('exam.questions', 'Questions', { ns: 'courses' })} ({examData.questions.length})</h3>
            
            {examData.questions.length === 0 ? (
              <p className="no-questions">{t('exam.noQuestions', 'No questions added yet.', { ns: 'courses' })}</p>
            ) : (
              <ul className="question-items">
                {examData.questions.map((question, index) => (
                  <li key={question.id} className="question-item">
                    <div className="question-content">
                      <div className="question-number">#{index + 1}</div>
                      <div className="question-text">{question.text}</div>
                      <div className="question-meta">
                        <span className="question-type">{question.type}</span>
                        <span className="question-points">{question.points} {t('exam.points', 'points', { ns: 'courses' })}</span>
                      </div>
                    </div>
                    <div className="question-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleMoveQuestionUp(index)}
                        disabled={index === 0}
                        aria-label={t('actions.moveUp', 'Move up', { ns: 'common' })}
                      >
                        <FaArrowUp aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleMoveQuestionDown(index)}
                        disabled={index === examData.questions.length - 1}
                        aria-label={t('actions.moveDown', 'Move down', { ns: 'common' })}
                      >
                        <FaArrowDown aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleEditQuestion(question.id)}
                        aria-label={t('actions.edit', 'Edit', { ns: 'common' })}
                      >
                        <FaEdit aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleDeleteQuestion(question.id)}
                        aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
                      >
                        <FaTrash aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          {/* Question bank */}
          {questionBank.length > 0 && (
            <div className="question-bank">
              <h3>{t('exam.questionBank', 'Question Bank', { ns: 'courses' })}</h3>
              <p>{t('exam.questionBankHelp', 'Click on a question to add it to your exam.', { ns: 'courses' })}</p>
              
              <ul className="bank-items">
                {questionBank.map(question => (
                  <li 
                    key={question.id} 
                    className="bank-item"
                    onClick={() => handleAddFromQuestionBank(question)}
                  >
                    <div className="bank-item-text">{question.text}</div>
                    <div className="bank-item-meta">
                      <span className="bank-item-type">{question.type}</span>
                      <span className="bank-item-points">{question.points} {t('exam.points', 'points', { ns: 'courses' })}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content delete-confirm-modal">
            <div className="modal-header">
              <h2>{t('exam.confirmDelete', 'Confirm Deletion', { ns: 'courses' })}</h2>
              <button 
                className="close-button" 
                onClick={() => setShowDeleteConfirm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <div className="modal-body">
              <p>{t('exam.deleteWarning', 'Are you sure you want to delete this exam? This action cannot be undone.', { ns: 'courses' })}</p>
            </div>
            
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isSubmitting}
                aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
              >
                {t('actions.cancel', 'Cancel', { ns: 'common' })}
              </button>
              
              <button 
                className="btn btn-danger"
                onClick={handleDeleteExam}
                disabled={isSubmitting}
                aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="icon spinner" aria-hidden="true" /> 
                    {t('status.processing', 'Processing...', { ns: 'common' })}
                  </>
                ) : (
                  <>
                    <FaTrash aria-hidden="true" />
                    {t('actions.delete', 'Delete', { ns: 'common' })}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamCreator;
