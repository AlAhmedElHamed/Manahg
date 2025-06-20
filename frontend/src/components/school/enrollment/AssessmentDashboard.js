import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaSearch, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSpinner, 
  FaTimes, 
  FaCheck,
  FaFilter,
  FaFileAlt,
  FaChartBar,
  FaCalendarAlt,
  FaUserGraduate
} from 'react-icons/fa';
import { 
  getAssessments, 
  getAssessmentById, 
  createAssessment, 
  updateAssessment, 
  deleteAssessment,
  getAssessmentResults
} from '../../../services/schoolService';
import './AssessmentDashboard.css';

const AssessmentDashboard = () => {
  const { t } = useTranslation(['courses', 'common']);
  
  // State variables
  const [assessments, setAssessments] = useState([]);
  const [filteredAssessments, setFilteredAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [assessmentResults, setAssessmentResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingResults, setIsLoadingResults] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Modal states
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [assessmentForm, setAssessmentForm] = useState({
    title: '',
    description: '',
    timeLimit: 60,
    passingScore: 70,
    maxAttempts: 3,
    randomizeQuestions: true,
    showResults: true,
    status: 'draft',
    courseId: '',
    questions: []
  });
  
  // Editing state
  const [editingAssessmentId, setEditingAssessmentId] = useState(null);
  
  // Fetch assessments data
  const fetchAssessments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getAssessments();
      setAssessments(data || []);
      setFilteredAssessments(data || []);
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching assessments:', err);
      setError(t('errors.fetchFailed', 'Failed to fetch assessments. Please try again.', { ns: 'common' }));
      setIsLoading(false);
    }
  }, [t]);
  
  // Fetch assessment results
  const fetchAssessmentResults = useCallback(async (assessmentId) => {
    if (!assessmentId) return;
    
    setIsLoadingResults(true);
    
    try {
      const results = await getAssessmentResults(assessmentId);
      setAssessmentResults(results || []);
      setIsLoadingResults(false);
    } catch (err) {
      console.error(`Error fetching results for assessment ${assessmentId}:`, err);
      setAssessmentResults([]);
      setIsLoadingResults(false);
    }
  }, []);
  
  // Initial data fetch
  useEffect(() => {
    fetchAssessments();
  }, [fetchAssessments]);
  
  // Fetch results when selected assessment changes
  useEffect(() => {
    if (selectedAssessment) {
      fetchAssessmentResults(selectedAssessment.id);
    }
  }, [selectedAssessment, fetchAssessmentResults]);
  
  // Filter assessments when search term or active tab changes
  useEffect(() => {
    if (!assessments.length) {
      setFilteredAssessments([]);
      return;
    }
    
    let filtered = [...assessments];
    
    // Filter by tab
    if (activeTab !== 'all') {
      filtered = filtered.filter(assessment => assessment.status === activeTab);
    }
    
    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(assessment => 
        assessment.title.toLowerCase().includes(term) || 
        (assessment.description && assessment.description.toLowerCase().includes(term))
      );
    }
    
    setFilteredAssessments(filtered);
  }, [assessments, searchTerm, activeTab]);
  
  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  // Handle assessment selection
  const handleSelectAssessment = async (assessment) => {
    setSelectedAssessment(assessment);
    
    // Fetch full assessment details if needed
    try {
      const fullAssessment = await getAssessmentById(assessment.id);
      setSelectedAssessment(fullAssessment);
    } catch (err) {
      console.error(`Error fetching details for assessment ${assessment.id}:`, err);
    }
  };
  
  // Handle form input change
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAssessmentForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Open create assessment form
  const handleCreateNew = () => {
    setAssessmentForm({
      title: '',
      description: '',
      timeLimit: 60,
      passingScore: 70,
      maxAttempts: 3,
      randomizeQuestions: true,
      showResults: true,
      status: 'draft',
      courseId: '',
      questions: []
    });
    setEditingAssessmentId(null);
    setShowAssessmentForm(true);
  };
  
  // Open edit assessment form
  const handleEditAssessment = () => {
    if (!selectedAssessment) return;
    
    setAssessmentForm({
      title: selectedAssessment.title || '',
      description: selectedAssessment.description || '',
      timeLimit: selectedAssessment.timeLimit || 60,
      passingScore: selectedAssessment.passingScore || 70,
      maxAttempts: selectedAssessment.maxAttempts || 3,
      randomizeQuestions: selectedAssessment.randomizeQuestions || true,
      showResults: selectedAssessment.showResults || true,
      status: selectedAssessment.status || 'draft',
      courseId: selectedAssessment.courseId || '',
      questions: selectedAssessment.questions || []
    });
    setEditingAssessmentId(selectedAssessment.id);
    setShowAssessmentForm(true);
  };
  
  // Handle form submission
  const handleSubmitAssessment = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      let result;
      
      if (editingAssessmentId) {
        // Update existing assessment
        result = await updateAssessment(editingAssessmentId, assessmentForm);
        
        // Update local state
        setAssessments(prev => 
          prev.map(assessment => 
            assessment.id === editingAssessmentId ? result : assessment
          )
        );
        
        setSelectedAssessment(result);
        setSuccessMessage(t('assessment.updateSuccess', 'Assessment updated successfully', { ns: 'courses' }));
      } else {
        // Create new assessment
        result = await createAssessment(assessmentForm);
        
        // Update local state
        setAssessments(prev => [...prev, result]);
        setSelectedAssessment(result);
        setSuccessMessage(t('assessment.createSuccess', 'Assessment created successfully', { ns: 'courses' }));
      }
      
      setShowAssessmentForm(false);
      setIsSubmitting(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      console.error('Error saving assessment:', err);
      setError(t('errors.saveFailed', 'Failed to save assessment. Please try again.', { ns: 'common' }));
      setIsSubmitting(false);
    }
  };
  
  // Open delete confirmation modal
  const handleDeleteClick = () => {
    if (!selectedAssessment) return;
    setShowDeleteConfirm(true);
  };
  
  // Handle assessment deletion
  const handleDeleteAssessment = async () => {
    if (!selectedAssessment) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      await deleteAssessment(selectedAssessment.id);
      
      // Update local state
      setAssessments(prev => prev.filter(assessment => assessment.id !== selectedAssessment.id));
      setSelectedAssessment(null);
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
      setSuccessMessage(t('assessment.deleteSuccess', 'Assessment deleted successfully', { ns: 'courses' }));
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      console.error(`Error deleting assessment ${selectedAssessment.id}:`, err);
      setError(t('errors.deleteFailed', 'Failed to delete assessment. Please try again.', { ns: 'common' }));
      setIsSubmitting(false);
      setShowDeleteConfirm(false);
    }
  };
  
  // Render component
  return (
    <div className="assessment-dashboard">
      {/* Header section */}
      <div className="dashboard-header">
        <h2>{t('assessment.title', 'Assessment Dashboard', { ns: 'courses' })}</h2>
        <button 
          className="btn btn-primary" 
          onClick={handleCreateNew}
          aria-label={t('assessment.createNew', 'Create New Assessment', { ns: 'courses' })}
        >
          <FaPlus aria-hidden="true" />
          {t('assessment.createNew', 'Create New Assessment', { ns: 'courses' })}
        </button>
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
      <div className="dashboard-content">
        {/* Tabs */}
        <div className="assessment-tabs">
          <button 
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => handleTabChange('all')}
            aria-label={t('assessment.allTab', 'All Assessments', { ns: 'courses' })}
          >
            {t('assessment.allTab', 'All Assessments', { ns: 'courses' })}
          </button>
          <button 
            className={`tab ${activeTab === 'draft' ? 'active' : ''}`}
            onClick={() => handleTabChange('draft')}
            aria-label={t('assessment.draftTab', 'Drafts', { ns: 'courses' })}
          >
            {t('assessment.draftTab', 'Drafts', { ns: 'courses' })}
          </button>
          <button 
            className={`tab ${activeTab === 'published' ? 'active' : ''}`}
            onClick={() => handleTabChange('published')}
            aria-label={t('assessment.publishedTab', 'Published', { ns: 'courses' })}
          >
            {t('assessment.publishedTab', 'Published', { ns: 'courses' })}
          </button>
          <button 
            className={`tab ${activeTab === 'archived' ? 'active' : ''}`}
            onClick={() => handleTabChange('archived')}
            aria-label={t('assessment.archivedTab', 'Archived', { ns: 'courses' })}
          >
            {t('assessment.archivedTab', 'Archived', { ns: 'courses' })}
          </button>
        </div>
        
        {/* Search bar */}
        <div className="search-bar">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder={t('assessment.searchPlaceholder', 'Search assessments...', { ns: 'courses' })}
            value={searchTerm}
            onChange={handleSearchChange}
            aria-label={t('assessment.search', 'Search assessments', { ns: 'courses' })}
          />
        </div>
        
        {/* Assessment list and details */}
        <div className="assessment-container">
          {isLoading ? (
            <div className="loading-spinner">
              <FaSpinner className="spinner" aria-hidden="true" />
              <span>{t('status.loading', 'Loading...', { ns: 'common' })}</span>
            </div>
          ) : (
            <div className="assessment-grid">
              {/* Assessment list */}
              <div className="assessment-list">
                <h3>{t('assessment.list', 'Assessments', { ns: 'courses' })}</h3>
                
                {filteredAssessments.length === 0 ? (
                  <div className="empty-state">
                    <p>{t('assessment.noAssessments', 'No assessments found.', { ns: 'courses' })}</p>
                    {searchTerm && (
                      <p>{t('assessment.clearSearch', 'Try clearing your search or creating a new assessment.', { ns: 'courses' })}</p>
                    )}
                  </div>
                ) : (
                  <ul className="assessment-items">
                    {filteredAssessments.map(assessment => (
                      <li 
                        key={assessment.id}
                        className={`assessment-item ${selectedAssessment && selectedAssessment.id === assessment.id ? 'selected' : ''}`}
                        onClick={() => handleSelectAssessment(assessment)}
                      >
                        <div className="assessment-item-title">{assessment.title}</div>
                        <div className="assessment-item-meta">
                          <span className={`status status-${assessment.status}`}>
                            {t(`assessment.status.${assessment.status}`, assessment.status, { ns: 'courses' })}
                          </span>
                          <span className="question-count">
                            {assessment.questions?.length || 0} {t('assessment.questions', 'questions', { ns: 'courses' })}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              
              {/* Assessment details */}
              {selectedAssessment ? (
                <div className="assessment-details">
                  <div className="details-header">
                    <h3>{selectedAssessment.title}</h3>
                    <div className="details-actions">
                      <button 
                        className="btn btn-secondary" 
                        onClick={handleEditAssessment}
                        aria-label={t('actions.edit', 'Edit', { ns: 'common' })}
                      >
                        <FaEdit aria-hidden="true" />
                        {t('actions.edit', 'Edit', { ns: 'common' })}
                      </button>
                      <button 
                        className="btn btn-danger" 
                        onClick={handleDeleteClick}
                        aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
                      >
                        <FaTrash aria-hidden="true" />
                        {t('actions.delete', 'Delete', { ns: 'common' })}
                      </button>
                    </div>
                  </div>
                  
                  <div className="details-content">
                    <div className="details-section">
                      <h4>{t('assessment.description', 'Description', { ns: 'courses' })}</h4>
                      <p>{selectedAssessment.description || t('assessment.noDescription', 'No description provided.', { ns: 'courses' })}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="no-selection">
                  <p>{t('assessment.selectPrompt', 'Select an assessment to view details', { ns: 'courses' })}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Assessment Form Modal */}
      {showAssessmentForm && (
        <div className="modal-overlay">
          <div className="modal-content assessment-form-modal">
            <div className="modal-header">
              <h2>
                {editingAssessmentId 
                  ? t('assessment.editTitle', 'Edit Assessment', { ns: 'courses' })
                  : t('assessment.createTitle', 'Create New Assessment', { ns: 'courses' })}
              </h2>
              <button 
                className="close-button" 
                onClick={() => setShowAssessmentForm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <form onSubmit={handleSubmitAssessment} className="assessment-form">
              <div className="form-group">
                <label htmlFor="title">{t('assessment.formTitle', 'Assessment Title', { ns: 'courses' })} *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={assessmentForm.title}
                  onChange={handleFormChange}
                  required
                  aria-required="true"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="description">{t('assessment.formDescription', 'Description', { ns: 'courses' })}</label>
                <textarea
                  id="description"
                  name="description"
                  value={assessmentForm.description}
                  onChange={handleFormChange}
                  rows="3"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="timeLimit">{t('assessment.formTimeLimit', 'Time Limit (minutes)', { ns: 'courses' })}</label>
                  <input
                    type="number"
                    id="timeLimit"
                    name="timeLimit"
                    value={assessmentForm.timeLimit}
                    onChange={handleFormChange}
                    min="0"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="passingScore">{t('assessment.formPassingScore', 'Passing Score (%)', { ns: 'courses' })}</label>
                  <input
                    type="number"
                    id="passingScore"
                    name="passingScore"
                    value={assessmentForm.passingScore}
                    onChange={handleFormChange}
                    min="0"
                    max="100"
                  />
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowAssessmentForm(false)}
                  disabled={isSubmitting}
                  aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
                >
                  {t('actions.cancel', 'Cancel', { ns: 'common' })}
                </button>
                
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isSubmitting}
                  aria-label={editingAssessmentId ? t('actions.update', 'Update', { ns: 'common' }) : t('actions.create', 'Create', { ns: 'common' })}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="icon spinner" aria-hidden="true" /> 
                      {t('status.processing', 'Processing...', { ns: 'common' })}
                    </>
                  ) : editingAssessmentId ? (
                    t('actions.update', 'Update', { ns: 'common' })
                  ) : (
                    t('actions.create', 'Create', { ns: 'common' })
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content delete-confirm-modal">
            <div className="modal-header">
              <h2>{t('assessment.confirmDelete', 'Confirm Deletion', { ns: 'courses' })}</h2>
              <button 
                className="close-button" 
                onClick={() => setShowDeleteConfirm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <div className="modal-body">
              <p>{t('assessment.deleteWarning', 'Are you sure you want to delete this assessment? This action cannot be undone.', { ns: 'courses' })}</p>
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
                onClick={handleDeleteAssessment}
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

export default AssessmentDashboard;
