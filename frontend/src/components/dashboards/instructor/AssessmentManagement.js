import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import './AssessmentManagement.css';
import { getAssessments, getQuestionBank, deleteAssessment, createAssessment, updateAssessment } from '../../../services/assessmentService';

const AssessmentManagement = ({ instructorId }) => {
  const { t } = useTranslation();
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questionBank, setQuestionBank] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  
  const fetchAssessmentData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch real assessment data from API
      const assessmentData = await getAssessments({
        instructorId,
        limit: 100
      });
      
      // Fetch real question bank data from API
      const questionBankData = await getQuestionBank();
      
      // Set state with fetched data
      setAssessments(assessmentData || []);
      setQuestionBank(questionBankData || []);
      
      // If no assessment is selected and we have assessments, select the first one
      if (!selectedAssessment && assessmentData && assessmentData.length > 0) {
        setSelectedAssessment(assessmentData[0]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      setLoading(false);
      
      // Fallback to empty arrays if API fails
      setAssessments([]);
      setQuestionBank([]);
    }
  }, [instructorId, selectedAssessment]);
  
  useEffect(() => {
    fetchAssessmentData();
  }, [fetchAssessmentData]);
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  const handleSelectAssessment = (assessment) => {
    setSelectedAssessment(assessment);
  };
  
  const handleCreateAssessment = async (newAssessmentData) => {
    try {
      setLoading(true);
      
      // Call API to create assessment
      const createdAssessment = await createAssessment({
        ...newAssessmentData,
        instructorId
      });
      
      // Update local state
      setAssessments(prev => [...prev, createdAssessment]);
      setSelectedAssessment(createdAssessment);
      setLoading(false);
      
      return { success: true, assessment: createdAssessment };
    } catch (error) {
      console.error('Error creating assessment:', error);
      setLoading(false);
      return { success: false, error };
    }
  };
  
  const handleUpdateAssessment = async (id, updatedData) => {
    try {
      setLoading(true);
      
      // Call API to update assessment
      const updatedAssessment = await updateAssessment(id, updatedData);
      
      // Update local state
      setAssessments(prev => 
        prev.map(assessment => 
          assessment.id === id ? updatedAssessment : assessment
        )
      );
      
      if (selectedAssessment && selectedAssessment.id === id) {
        setSelectedAssessment(updatedAssessment);
      }
      
      setLoading(false);
      return { success: true, assessment: updatedAssessment };
    } catch (error) {
      console.error(`Error updating assessment ${id}:`, error);
      setLoading(false);
      return { success: false, error };
    }
  };
  
  const handleDeleteAssessment = async (id) => {
    try {
      setLoading(true);
      
      // Call API to delete assessment
      const success = await deleteAssessment(id);
      
      if (success) {
        // Update local state
        const updatedAssessments = assessments.filter(assessment => assessment.id !== id);
        setAssessments(updatedAssessments);
        
        // If the deleted assessment was selected, select another one
        if (selectedAssessment && selectedAssessment.id === id) {
          setSelectedAssessment(updatedAssessments.length > 0 ? updatedAssessments[0] : null);
        }
      }
      
      setLoading(false);
      return { success };
    } catch (error) {
      console.error(`Error deleting assessment ${id}:`, error);
      setLoading(false);
      return { success: false, error };
    }
  };
  
  // Filter assessments based on active tab
  const filteredAssessments = assessments.filter(assessment => {
    if (activeTab === 'all') return true;
    if (activeTab === 'published') return assessment.status === 'published';
    if (activeTab === 'draft') return assessment.status === 'draft';
    if (activeTab === 'archived') return assessment.status === 'archived';
    return true;
  });
  
  return (
    <div className="assessment-management">
      <div className="assessment-management__header">
        <h2>{t('Assessments & Quizzes')}</h2>
        <button className="btn btn-primary">
          {t('Create New Assessment')}
        </button>
      </div>
      
      <div className="assessment-management__tabs">
        <button 
          className={`tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => handleTabChange('all')}
        >
          {t('All')}
        </button>
        <button 
          className={`tab ${activeTab === 'published' ? 'active' : ''}`}
          onClick={() => handleTabChange('published')}
        >
          {t('Published')}
        </button>
        <button 
          className={`tab ${activeTab === 'draft' ? 'active' : ''}`}
          onClick={() => handleTabChange('draft')}
        >
          {t('Drafts')}
        </button>
        <button 
          className={`tab ${activeTab === 'archived' ? 'active' : ''}`}
          onClick={() => handleTabChange('archived')}
        >
          {t('Archived')}
        </button>
      </div>
      
      <div className="assessment-management__content">
        {loading ? (
          <div className="loading-spinner">
            <span>{t('Loading...')}</span>
          </div>
        ) : (
          <>
            <div className="assessment-list">
              <h3>{t('Your Assessments')}</h3>
              
              {filteredAssessments.length === 0 ? (
                <div className="empty-state">
                  <p>{t('No assessments found.')}</p>
                  {activeTab !== 'all' && (
                    <p>{t('Try changing your filter or create a new assessment.')}</p>
                  )}
                </div>
              ) : (
                <ul>
                  {filteredAssessments.map(assessment => (
                    <li 
                      key={assessment.id}
                      className={`assessment-item ${selectedAssessment && selectedAssessment.id === assessment.id ? 'selected' : ''}`}
                      onClick={() => handleSelectAssessment(assessment)}
                    >
                      <div className="assessment-item__title">
                        {assessment.title}
                      </div>
                      <div className="assessment-item__meta">
                        <span className={`status status-${assessment.status}`}>
                          {assessment.status}
                        </span>
                        <span className="question-count">
                          {assessment.questionCount || 0} {t('questions')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            
            <div className="assessment-detail">
              {selectedAssessment ? (
                <>
                  <div className="assessment-detail__header">
                    <h3>{selectedAssessment.title}</h3>
                    <div className="actions">
                      <button className="btn btn-secondary">
                        {t('Edit')}
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleDeleteAssessment(selectedAssessment.id)}
                      >
                        {t('Delete')}
                      </button>
                    </div>
                  </div>
                  
                  <div className="assessment-detail__content">
                    <div className="detail-section">
                      <h4>{t('Description')}</h4>
                      <p>{selectedAssessment.description || t('No description provided.')}</p>
                    </div>
                    
                    <div className="detail-section">
                      <h4>{t('Settings')}</h4>
                      <div className="settings-grid">
                        <div className="setting">
                          <span className="label">{t('Time Limit')}:</span>
                          <span className="value">
                            {selectedAssessment.timeLimit 
                              ? `${selectedAssessment.timeLimit} ${t('minutes')}` 
                              : t('No limit')}
                          </span>
                        </div>
                        <div className="setting">
                          <span className="label">{t('Passing Score')}:</span>
                          <span className="value">
                            {selectedAssessment.passingScore 
                              ? `${selectedAssessment.passingScore}%` 
                              : t('Not set')}
                          </span>
                        </div>
                        <div className="setting">
                          <span className="label">{t('Attempts Allowed')}:</span>
                          <span className="value">
                            {selectedAssessment.maxAttempts 
                              ? selectedAssessment.maxAttempts 
                              : t('Unlimited')}
                          </span>
                        </div>
                        <div className="setting">
                          <span className="label">{t('Randomize Questions')}:</span>
                          <span className="value">
                            {selectedAssessment.randomizeQuestions 
                              ? t('Yes') 
                              : t('No')}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="detail-section">
                      <h4>{t('Questions')}</h4>
                      {selectedAssessment.questions && selectedAssessment.questions.length > 0 ? (
                        <ul className="question-list">
                          {selectedAssessment.questions.map((question, index) => (
                            <li key={question.id || index} className="question-item">
                              <div className="question-number">#{index + 1}</div>
                              <div className="question-content">
                                <div className="question-text">{question.text}</div>
                                <div className="question-type">{question.type}</div>
                              </div>
                              <div className="question-points">
                                {question.points || 1} {t('points')}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>{t('No questions added to this assessment yet.')}</p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <p>{t('Select an assessment to view details.')}</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      
      <div className="assessment-management__question-bank">
        <h3>{t('Question Bank')}</h3>
        {questionBank.length === 0 ? (
          <p>{t('Your question bank is empty.')}</p>
        ) : (
          <div className="question-bank-categories">
            {questionBank.map(category => (
              <div key={category.id} className="question-bank-category">
                <h4>{category.title}</h4>
                <div className="question-count">
                  {category.questionCount} {t('questions')}
                </div>
                <div className="category-tags">
                  {category.categories && category.categories.map(tag => (
                    <span key={tag} className="category-tag">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <button className="btn btn-secondary">
          {t('Manage Question Bank')}
        </button>
      </div>
    </div>
  );
};

export default AssessmentManagement;
