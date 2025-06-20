import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEnvelope, FaEdit, FaSave, FaUndo, FaEye, FaCog, FaHistory, FaCheck, FaSpinner, FaExclamationTriangle, FaPaperPlane, FaSync, FaTimes, FaDownload, FaTrash } from 'react-icons/fa';
import '../students/school-students.css';
import { getEmailTemplates, saveEmailTemplate, getEmailHistory, sendTestEmail, updateEmailSettings, getEmailSettings, deleteEmailTemplate } from '../../../services/schoolService';

const EnrollmentConfirmationEmails = () => {
  const { t } = useTranslation(['courses', 'common']);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editedTemplate, setEditedTemplate] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [emailSettings, setEmailSettings] = useState({
    sendAutomatically: true,
    ccAdmins: false,
    includeAttachments: true,
    delayHours: 0
  });
  const [emailHistory, setEmailHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestSending, setIsTestSending] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [testEmailSuccess, setTestEmailSuccess] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    // Load data from API
    fetchEmailTemplates();
    fetchEmailSettings();
    
    // Cleanup function to cancel any pending state updates when component unmounts
    return () => {
      // This is empty but helps prevent memory leaks from state updates after unmount
    };
  }, []);
  
  // Fetch email templates from API
  const fetchEmailTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await getEmailTemplates();
      if (response && response.data) {
        setTemplates(response.data);
        
        if (response.data.length > 0) {
          setSelectedTemplate(response.data[0]);
        }
      } else {
        setTemplates([]);
      }
    } catch (err) {
      console.error('Error loading email templates:', err);
      setError(t('enrollment.emailTemplates.errors.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);
  
  // Fetch email settings from API
  const fetchEmailSettings = useCallback(async () => {
    try {
      const response = await getEmailSettings();
      if (response && response.data) {
        setEmailSettings(response.data);
      }
    } catch (err) {
      console.error('Error loading email settings:', err);
      // Don't set error state here to avoid blocking the UI
      // We'll still show the UI with default settings
    }
  }, []);
  
  // Fetch email history from API
  const fetchEmailHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await getEmailHistory();
      if (response && response.data) {
        setEmailHistory(response.data);
      } else {
        setEmailHistory([]);
      }
      setShowHistory(true);
    } catch (err) {
      console.error('Error loading email history:', err);
      setError(t('enrollment.emailTemplates.errors.historyLoadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  // Handle template selection
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setEditMode(false);
    setEditedTemplate(null);
  };

  // Enter edit mode for a template
  const handleEditTemplate = () => {
    setEditMode(true);
    setEditedTemplate({ ...selectedTemplate });
  };

  // Handle changes to template fields in edit mode
  const handleTemplateChange = (field, value) => {
    setEditedTemplate(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save edited template to API
  const handleSaveTemplate = useCallback(async () => {
    if (!editedTemplate) return;
    
    setIsSaving(true);
    setError(null);
    
    try {
      const response = await saveEmailTemplate(editedTemplate);
      
      if (response && response.data) {
        // Update templates list with the saved template
        if (editedTemplate.id) {
          // Update existing template
          setTemplates(prev => 
            prev.map(t => t.id === editedTemplate.id ? response.data : t)
          );
        } else {
          // Add new template
          setTemplates(prev => [...prev, response.data]);
        }
        
        // Update selected template
        setSelectedTemplate(response.data);
        setEditMode(false);
        setEditedTemplate(null);
        
        // Show success message
        const successMessage = editedTemplate.id ? 
          t('enrollment.emailTemplates.success.updated') : 
          t('enrollment.emailTemplates.success.created');
        setSuccessMessage(successMessage);
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err) {
      console.error('Error saving email template:', err);
      setError(t('enrollment.emailTemplates.errors.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  }, [editedTemplate, t]);

  // Cancel editing and revert to original template
  const handleCancelEdit = () => {
    setEditMode(false);
    setEditedTemplate(null);
  };

  // Toggle preview mode
  const handleTogglePreview = () => {
    setShowPreview(!showPreview);
  };

  // Toggle settings panel
  const handleToggleSettings = () => {
    setShowSettings(!showSettings);
  };

  // Refresh email history
  const handleRefreshHistory = useCallback(async () => {
    setIsHistoryLoading(true);
    setError(null);
    
    try {
      const response = await getEmailHistory();
      if (response && response.data) {
        setEmailHistory(response.data);
      } else {
        setEmailHistory([]);
      }
    } catch (err) {
      console.error('Error refreshing email history:', err);
      setError(t('enrollment.emailTemplates.errors.historyLoadFailed'));
    } finally {
      setIsHistoryLoading(false);
    }
  }, [t]);

  // Download email history as CSV
  const handleDownloadHistory = useCallback(() => {
    if (!emailHistory.length) return;
    
    // Create CSV content
    const headers = [
      t('enrollment.emailTemplates.history.recipient'),
      t('enrollment.emailTemplates.history.template'),
      t('enrollment.emailTemplates.history.sentDate'),
      t('enrollment.emailTemplates.history.status')
    ];
    
    const csvContent = [
      headers.join(','),
      ...emailHistory.map(item => [
        `"${item.recipient}"`,
        `"${item.templateName}"`,
        `"${new Date(item.sentDate).toLocaleString()}"`,
        `"${item.status}"`
      ].join(','))
    ].join('\n');
    
    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `email-history-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [emailHistory, t]);

  // Toggle history panel
  const handleToggleHistory = useCallback(() => {
    if (!showHistory) {
      fetchEmailHistory();
    } else {
      setShowHistory(false);
    }
  }, [showHistory, fetchEmailHistory]);

  // Update email settings
  const handleUpdateSettings = useCallback(async () => {
    setIsSaving(true);
    setError(null);
    
    try {
      const response = await updateEmailSettings(emailSettings);
      
      if (response && response.data) {
        setEmailSettings(response.data);
        setShowSettings(false);
        setSuccessMessage(t('enrollment.emailTemplates.success.settingsUpdated'));
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err) {
      console.error('Error updating email settings:', err);
      setError(t('enrollment.emailTemplates.errors.settingsUpdateFailed'));
    } finally {
      setIsSaving(false);
    }
  }, [emailSettings, t]);

  // Handle email settings changes
  const handleSettingChange = useCallback((setting, value) => {
    setEmailSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  }, []);
  
  // Handle showing delete confirmation modal
  const handleShowDeleteConfirmation = useCallback((template) => {
    setTemplateToDelete(template);
    setShowDeleteConfirmation(true);
  }, []);
  
  // Handle canceling template deletion
  const handleCancelDelete = useCallback(() => {
    setShowDeleteConfirmation(false);
    setTemplateToDelete(null);
  }, []);
  
  // Handle confirming template deletion
  const handleConfirmDelete = useCallback(async () => {
    if (!templateToDelete) return;
    
    setIsDeleting(true);
    setError(null);
    
    try {
      await deleteEmailTemplate(templateToDelete.id);
      
      // Remove the deleted template from the list
      setTemplates(prev => prev.filter(t => t.id !== templateToDelete.id));
      
      // If the deleted template was selected, select another one
      if (selectedTemplate && selectedTemplate.id === templateToDelete.id) {
        const remainingTemplates = templates.filter(t => t.id !== templateToDelete.id);
        setSelectedTemplate(remainingTemplates.length > 0 ? remainingTemplates[0] : null);
      }
      
      setShowDeleteConfirmation(false);
      setTemplateToDelete(null);
      setSuccessMessage(t('enrollment.emailTemplates.success.deleted', { name: templateToDelete.name }));
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error(`Error deleting email template ${templateToDelete.id}:`, err);
      setError(t('enrollment.emailTemplates.errors.deleteFailed'));
    } finally {
      setIsDeleting(false);
    }
  }, [templateToDelete, selectedTemplate, templates, t]);
  
  // Create a new template
  const handleCreateTemplate = useCallback(() => {
    const newTemplate = {
      name: t('enrollment.emailTemplates.newTemplate'),
      subject: '',
      body: ''
    };
    
    setEditedTemplate(newTemplate);
    setEditMode(true);
    setSelectedTemplate(null);
  }, [t]);

  // Send test email
  const handleSendTestEmail = useCallback(async () => {
    if (!selectedTemplate || !testEmailAddress) return;
    
    setIsTestSending(true);
    setError(null);
    setTestEmailSuccess(false);
    
    try {
      await sendTestEmail(selectedTemplate.id, { recipient: testEmailAddress });
      
      // Show success message
      setTestEmailSuccess(true);
      setSuccessMessage(t('enrollment.emailTemplates.success.testEmailSent', { email: testEmailAddress }));
      
      // Auto-dismiss success message after 5 seconds
      setTimeout(() => {
        setTestEmailSuccess(false);
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      console.error('Error sending test email:', err);
      setError(t('enrollment.emailTemplates.errors.testEmailFailed', { email: testEmailAddress }));
      
      // Auto-dismiss error message after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsTestSending(false);
    }
  }, [selectedTemplate, testEmailAddress, t]);

  // This duplicate handleSettingChange function has been removed

  // Render loading state
  if (isLoading && !templates.length) {
    return (
      <div className="email-templates-container" role="region" aria-live="polite">
        <div className="loading-container">
          <FaSpinner className="spinner" aria-hidden="true" />
          <p>{t('loading.emailTemplates', { ns: 'common' })}</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error && !templates.length) {
    return (
      <div className="email-templates-container" role="region" aria-live="assertive">
        <div className="error-container">
          <FaExclamationTriangle className="error-icon" aria-hidden="true" />
          <p>{error}</p>
          <button 
            className="btn btn-primary" 
            onClick={fetchEmailTemplates}
            aria-label={t('retry', { ns: 'common' })}
          >
            <FaSync aria-hidden="true" /> {t('retry', { ns: 'common' })}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="email-templates-container">
      <div className="email-templates-header">
        <h2><FaEnvelope aria-hidden="true" /> {t('enrollment.emailTemplates.title')}</h2>
        <div className="email-templates-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleCreateTemplate}
            aria-label={t('enrollment.emailTemplates.createNew')}
          >
            <FaEdit aria-hidden="true" /> {t('enrollment.emailTemplates.createNew')}
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={handleToggleSettings}
            title={t('enrollment.emailTemplates.settings.title')}
            aria-label={t('settings', { ns: 'common' })}
          >
            <FaCog aria-hidden="true" /> {t('settings', { ns: 'common' })}
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={handleToggleHistory}
            title={t('enrollment.emailTemplates.history.title')}
            aria-label={t('history', { ns: 'common' })}
          >
            <FaHistory aria-hidden="true" /> {t('history', { ns: 'common' })}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <FaExclamationTriangle aria-hidden="true" /> {error}
          <button 
            className="btn btn-sm btn-link" 
            onClick={() => setError(null)}
            aria-label={t('dismiss', { ns: 'common' })}
          >
            {t('dismiss', { ns: 'common' })}
          </button>
        </div>
      )}
      
      {/* Success message */}
      {successMessage && (
        <div className="alert alert-success" role="status">
          <FaCheck aria-hidden="true" /> {successMessage}
          <button 
            className="btn btn-sm btn-link" 
            onClick={() => setSuccessMessage(null)}
            aria-label={t('dismiss', { ns: 'common' })}
          >
            {t('dismiss', { ns: 'common' })}
          </button>
        </div>
      )}

      <div className="email-templates-content">
        <div className="email-templates-sidebar">
          <h3 id="templates-heading">{t('enrollment.emailTemplates.availableTemplates')}</h3>
          <div 
            className="template-list" 
            role="listbox" 
            aria-labelledby="templates-heading"
          >
            {templates.map(template => (
              <div 
                key={template.id} 
                className={`template-item ${selectedTemplate?.id === template.id ? 'selected' : ''}`}
                onClick={() => handleTemplateSelect(template)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTemplateSelect(template);
                  }
                }}
                role="option"
                aria-selected={selectedTemplate?.id === template.id}
                tabIndex={0}
              >
                <span>{template.name}</span>
                <button 
                  className="btn btn-sm btn-danger template-delete-btn" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShowDeleteConfirmation(template);
                  }}
                  aria-label={t('enrollment.emailTemplates.deleteTemplate', { name: template.name })}
                  title={t('enrollment.emailTemplates.deleteTemplate', { name: template.name })}
                >
                  <FaTrash aria-hidden="true" size={12} />
                </button>
              </div>
            ))}
            {templates.length === 0 && !isLoading && (
              <div className="no-templates-message">
                <p>{t('enrollment.emailTemplates.noTemplatesAvailable')}</p>
              </div>
            )}
          </div>
        </div>

        <div className="email-template-editor">
          {selectedTemplate || editMode ? (
            <>
              <div className="template-header">
                <h3>
                  {editMode ? 
                    (editedTemplate?.id ? 
                      t('enrollment.emailTemplates.editing', { name: editedTemplate.name }) : 
                      t('enrollment.emailTemplates.creating')
                    ) : 
                    selectedTemplate?.name
                  }
                </h3>
                <div className="template-actions">
                  {!editMode ? (
                    <>
                      <button 
                        className="btn btn-primary" 
                        onClick={handleEditTemplate}
                        disabled={isLoading}
                        aria-label={t('edit', { ns: 'common' })}
                      >
                        <FaEdit aria-hidden="true" /> {t('edit', { ns: 'common' })}
                      </button>
                      <button 
                        className="btn btn-outline-secondary" 
                        onClick={handleTogglePreview}
                        disabled={isLoading}
                        aria-label={t('preview', { ns: 'common' })}
                      >
                        <FaEye aria-hidden="true" /> {t('preview', { ns: 'common' })}
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        className="btn btn-success" 
                        onClick={handleSaveTemplate}
                        disabled={isSaving || !editedTemplate?.name || !editedTemplate?.subject}
                        aria-label={t('save', { ns: 'common' })}
                      >
                        {isSaving ? 
                          <>
                            <FaSpinner className="spinner" aria-hidden="true" /> 
                            <span className="sr-only">{t('saving', { ns: 'common' })}</span>
                            {t('save', { ns: 'common' })}
                          </> : 
                          <>
                            <FaSave aria-hidden="true" /> {t('save', { ns: 'common' })}
                          </>
                        }
                      </button>
                      <button 
                        className="btn btn-outline-secondary" 
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                        aria-label={t('cancel', { ns: 'common' })}
                      >
                        <FaUndo aria-hidden="true" /> {t('cancel', { ns: 'common' })}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {editMode ? (
                <div className="template-edit-form">
                  <div className="form-group">
                    <label htmlFor="templateName">
                      {t('enrollment.emailTemplates.fields.name')}
                      <span className="required-asterisk" aria-hidden="true">*</span>
                      <span className="sr-only">{t('required', { ns: 'common' })}</span>
                    </label>
                    <input
                      type="text"
                      id="templateName"
                      className="form-control"
                      value={editedTemplate?.name || ''}
                      onChange={(e) => handleTemplateChange('name', e.target.value)}
                      required
                      aria-required="true"
                      aria-invalid={!editedTemplate?.name}
                      placeholder={t('enrollment.emailTemplates.placeholders.name')}
                    />
                    {!editedTemplate?.name && (
                      <div className="invalid-feedback d-block">
                        {t('enrollment.emailTemplates.validation.nameRequired')}
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="templateSubject">
                      {t('enrollment.emailTemplates.fields.subject')}
                      <span className="required-asterisk" aria-hidden="true">*</span>
                      <span className="sr-only">{t('required', { ns: 'common' })}</span>
                    </label>
                    <input
                      type="text"
                      id="templateSubject"
                      className="form-control"
                      value={editedTemplate?.subject || ''}
                      onChange={(e) => handleTemplateChange('subject', e.target.value)}
                      required
                      aria-required="true"
                      aria-invalid={!editedTemplate?.subject}
                      placeholder={t('enrollment.emailTemplates.placeholders.subject')}
                    />
                    {!editedTemplate?.subject && (
                      <div className="invalid-feedback d-block">
                        {t('enrollment.emailTemplates.validation.subjectRequired')}
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="templateBody">{t('enrollment.emailTemplates.fields.body')}</label>
                    <textarea
                      id="templateBody"
                      className="form-control"
                      rows="10"
                      value={editedTemplate?.body || ''}
                      onChange={(e) => handleTemplateChange('body', e.target.value)}
                      placeholder={t('enrollment.emailTemplates.placeholders.body')}
                      aria-describedby="template-variables-heading"
                    />
                  </div>
                  <div className="template-variables" role="region" aria-labelledby="template-variables-heading">
                    <h4 id="template-variables-heading">{t('enrollment.emailTemplates.availableVariables')}</h4>
                    <p className="text-muted">{t('enrollment.emailTemplates.variablesHelp')}</p>
                    <ul className="variables-list">
                      <li><code>{'{{studentName}}'}</code> - {t('enrollment.emailTemplates.variables.studentName')}</li>
                      <li><code>{'{{courseName}}'}</code> - {t('enrollment.emailTemplates.variables.courseName')}</li>
                      <li><code>{'{{startDate}}'}</code> - {t('enrollment.emailTemplates.variables.startDate')}</li>
                      <li><code>{'{{instructorName}}'}</code> - {t('enrollment.emailTemplates.variables.instructorName')}</li>
                      <li><code>{'{{schoolName}}'}</code> - {t('enrollment.emailTemplates.variables.schoolName')}</li>
                    </ul>
                    <button 
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => {
                        const sampleText = t('enrollment.emailTemplates.sampleTemplate');
                        handleTemplateChange('body', sampleText);
                      }}
                      type="button"
                      aria-label={t('enrollment.emailTemplates.insertSampleTemplate')}
                    >
                      {t('enrollment.emailTemplates.insertSampleTemplate')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="template-view">
                  <div className="template-info">
                    <div className="info-item">
                      <strong id="template-subject-label">{t('enrollment.emailTemplates.fields.subject')}:</strong>
                      <span aria-labelledby="template-subject-label">{selectedTemplate.subject}</span>
                    </div>
                    <div className="info-item">
                      <strong id="template-body-label">{t('enrollment.emailTemplates.fields.body')}:</strong>
                      <div className="template-body" aria-labelledby="template-body-label">
                        {selectedTemplate.body.split('\n').map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </div>
                    </div>
                    <div className="template-test-email" aria-labelledby="test-email-heading">
                      <h4 id="test-email-heading">{t('enrollment.emailTemplates.sendTestEmail')}</h4>
                      <div className="form-group">
                        <label htmlFor="testEmailAddress">
                          {t('enrollment.emailTemplates.fields.testEmailAddress')}
                          <span className="required-asterisk" aria-hidden="true">*</span>
                          <span className="sr-only">{t('required', { ns: 'common' })}</span>
                        </label>
                        <div className="input-group">
                          <input
                            type="email"
                            id="testEmailAddress"
                            className="form-control"
                            value={testEmailAddress}
                            onChange={(e) => setTestEmailAddress(e.target.value)}
                            placeholder="email@example.com"
                            required
                            aria-required="true"
                            aria-invalid={!testEmailAddress}
                          />
                          <div className="input-group-append">
                            <button 
                              className="btn btn-primary" 
                              onClick={handleSendTestEmail}
                              disabled={!testEmailAddress || isSendingTest}
                              aria-label={t('enrollment.emailTemplates.sendTestEmailTo', { email: testEmailAddress || t('enrollment.emailTemplates.specifiedAddress') })}
                            >
                              {isSendingTest ? (
                                <>
                                  <FaSpinner className="spinner" aria-hidden="true" /> 
                                  <span className="sr-only">{t('sending', { ns: 'common' })}</span>
                                  {t('send', { ns: 'common' })}
                                </>
                              ) : (
                                <>
                                  <FaPaperPlane aria-hidden="true" /> {t('send', { ns: 'common' })}
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        {testEmailSent && (
                          <div className="alert alert-success mt-2" role="status">
                            <FaCheck aria-hidden="true" /> {t('enrollment.emailTemplates.testEmailSent')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="no-template-selected">
              <p>{t('enrollment.emailTemplates.noTemplateSelected')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && selectedTemplate && (
        <div 
          className="modal-overlay" 
          role="dialog" 
          aria-labelledby="preview-modal-title"
          aria-modal="true"
        >
          <div className="modal-content">
            <div className="modal-header">
              <h3 id="preview-modal-title">{t('enrollment.emailTemplates.preview')}: {selectedTemplate.name}</h3>
              <button 
                className="close-button" 
                onClick={handleTogglePreview}
                aria-label={t('close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="modal-body">
              <div className="email-preview" role="region" aria-label={t('enrollment.emailTemplates.previewDescription')}>
                <div className="email-preview-header">
                  <div>
                    <strong id="preview-from-label">{t('from', { ns: 'common' })}:</strong> 
                    <span aria-labelledby="preview-from-label">School Admin &lt;admin@school.edu&gt;</span>
                  </div>
                  <div>
                    <strong id="preview-to-label">{t('to', { ns: 'common' })}:</strong> 
                    <span aria-labelledby="preview-to-label">Student Name &lt;student@example.com&gt;</span>
                  </div>
                  <div>
                    <strong id="preview-subject-label">{t('subject', { ns: 'common' })}:</strong> 
                    <span aria-labelledby="preview-subject-label">{selectedTemplate.subject}</span>
                  </div>
                </div>
                <div className="email-preview-body" aria-label={t('enrollment.emailTemplates.previewBody')}>
                  {selectedTemplate.body
                    .replace(/{{studentName}}/g, 'John Doe')
                    .replace(/{{courseName}}/g, 'Introduction to Programming')
                    .replace(/{{startDate}}/g, '2023-09-01')
                    .replace(/{{instructorName}}/g, 'Dr. Jane Smith')
                    .replace(/{{schoolName}}/g, 'Tech Academy')
                    .split('\n').map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={handleTogglePreview}
                  aria-label={t('close', { ns: 'common' })}
                >
                  {t('close', { ns: 'common' })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div 
          className="modal-overlay" 
          role="dialog" 
          aria-labelledby="settings-modal-title"
          aria-modal="true"
        >
          <div className="modal-content">
            <div className="modal-header">
              <h3 id="settings-modal-title">{t('enrollment.emailTemplates.settings.title')}</h3>
              <button 
                className="close-button" 
                onClick={handleToggleSettings}
                aria-label={t('close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="modal-body">
              <div className="settings-form">
                <fieldset>
                  <legend className="sr-only">{t('enrollment.emailTemplates.settings.emailOptions')}</legend>
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="sendAutomatically"
                      className="form-check-input"
                      checked={emailSettings.sendAutomatically}
                      onChange={(e) => handleSettingChange('sendAutomatically', e.target.checked)}
                      aria-describedby="sendAutomatically-help"
                    />
                    <label className="form-check-label" htmlFor="sendAutomatically">
                      {t('enrollment.emailTemplates.settings.sendAutomatically')}
                    </label>
                    <small id="sendAutomatically-help" className="form-text text-muted">
                      {t('enrollment.emailTemplates.settings.sendAutomaticallyHelp')}
                    </small>
                  </div>
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="ccAdmins"
                      className="form-check-input"
                      checked={emailSettings.ccAdmins}
                      onChange={(e) => handleSettingChange('ccAdmins', e.target.checked)}
                      aria-describedby="ccAdmins-help"
                    />
                    <label className="form-check-label" htmlFor="ccAdmins">
                      {t('enrollment.emailTemplates.settings.ccAdmins')}
                    </label>
                    <small id="ccAdmins-help" className="form-text text-muted">
                      {t('enrollment.emailTemplates.settings.ccAdminsHelp')}
                    </small>
                  </div>
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="includeAttachments"
                      className="form-check-input"
                      checked={emailSettings.includeAttachments}
                      onChange={(e) => handleSettingChange('includeAttachments', e.target.checked)}
                      aria-describedby="includeAttachments-help"
                    />
                    <label className="form-check-label" htmlFor="includeAttachments">
                      {t('enrollment.emailTemplates.settings.includeAttachments')}
                    </label>
                    <small id="includeAttachments-help" className="form-text text-muted">
                      {t('enrollment.emailTemplates.settings.includeAttachmentsHelp')}
                    </small>
                  </div>
                </fieldset>
                <div className="form-group">
                  <label htmlFor="delayHours">{t('enrollment.emailTemplates.settings.delayHours')}</label>
                  <input
                    type="number"
                    id="delayHours"
                    className="form-control"
                    min="0"
                    max="72"
                    value={emailSettings.delayHours}
                    onChange={(e) => handleSettingChange('delayHours', parseInt(e.target.value) || 0)}
                    aria-describedby="delayHours-help"
                  />
                  <small id="delayHours-help" className="form-text text-muted">
                    {t('enrollment.emailTemplates.settings.delayHoursHelp')}
                  </small>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={handleToggleSettings}
                    disabled={isSaving}
                    aria-label={t('cancel', { ns: 'common' })}
                  >
                    {t('cancel', { ns: 'common' })}
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleUpdateSettings}
                    disabled={isSaving}
                    aria-label={t('save', { ns: 'common' })}
                  >
                    {isSaving ? (
                      <>
                        <FaSpinner className="spinner" aria-hidden="true" /> 
                        <span className="sr-only">{t('saving', { ns: 'common' })}</span>
                        {t('save', { ns: 'common' })}
                      </>
                    ) : (
                      <>
                        <FaSave aria-hidden="true" /> {t('save', { ns: 'common' })}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email History Modal */}
      {showHistory && (
        <div 
          className="modal-overlay" 
          role="dialog" 
          aria-labelledby="history-modal-title"
          aria-modal="true"
        >
          <div className="modal-content">
            <div className="modal-header">
              <h3 id="history-modal-title">{t('enrollment.emailTemplates.history.title')}</h3>
              <button 
                className="close-button" 
                onClick={handleToggleHistory}
                aria-label={t('close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="modal-body">
              {isHistoryLoading ? (
                <div className="loading-container">
                  <FaSpinner className="spinner" aria-hidden="true" />
                  <p>{t('loading.emailHistory', { ns: 'common' })}</p>
                </div>
              ) : emailHistory.length === 0 ? (
                <p>{t('enrollment.emailTemplates.history.noHistory')}</p>
              ) : (
                <div className="email-history-table" role="region" aria-label={t('enrollment.emailTemplates.history.tableDescription')}>
                  <table className="table">
                    <caption className="sr-only">{t('enrollment.emailTemplates.history.tableCaption')}</caption>
                    <thead>
                      <tr>
                        <th scope="col">{t('enrollment.emailTemplates.history.recipient')}</th>
                        <th scope="col">{t('enrollment.emailTemplates.history.template')}</th>
                        <th scope="col">{t('enrollment.emailTemplates.history.sentDate')}</th>
                        <th scope="col">{t('enrollment.emailTemplates.history.status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emailHistory.map(item => (
                        <tr key={item.id}>
                          <td>{item.recipient}</td>
                          <td>{item.templateName}</td>
                          <td>{new Date(item.sentDate).toLocaleString()}</td>
                          <td>
                            {item.status === 'delivered' ? (
                              <span className="text-success">
                                <FaCheck aria-hidden="true" /> 
                                <span>{t('enrollment.emailTemplates.history.delivered')}</span>
                              </span>
                            ) : (
                              <span className="text-danger">
                                <FaExclamationTriangle aria-hidden="true" /> 
                                <span>{t('enrollment.emailTemplates.history.failed')}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="history-actions mt-3">
                    <button 
                      className="btn btn-outline-secondary mr-2" 
                      onClick={handleRefreshHistory}
                      disabled={isHistoryLoading}
                      aria-label={t('enrollment.emailTemplates.history.refresh')}
                    >
                      <FaSync aria-hidden="true" /> {t('refresh', { ns: 'common' })}
                    </button>
                    <button 
                      className="btn btn-outline-secondary" 
                      onClick={handleDownloadHistory}
                      aria-label={t('enrollment.emailTemplates.history.download')}
                    >
                      <FaDownload aria-hidden="true" /> {t('download', { ns: 'common' })}
                    </button>
                  </div>
                </div>
              )}
              <div className="modal-footer mt-3">
                <button 
                  className="btn btn-secondary" 
                  onClick={handleToggleHistory}
                  aria-label={t('close', { ns: 'common' })}
                >
                  {t('close', { ns: 'common' })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && templateToDelete && (
        <div 
          className="modal-overlay" 
          role="alertdialog"
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-description"
          aria-modal="true"
        >
          <div className="modal-content delete-confirmation-modal">
            <div className="modal-header">
              <h3 id="delete-modal-title">{t('enrollment.emailTemplates.deleteConfirmation.title')}</h3>
            </div>
            <div className="modal-body">
              <p id="delete-modal-description">
                {t('enrollment.emailTemplates.deleteConfirmation.message', { name: templateToDelete.name })}
              </p>
              <div className="alert alert-warning" role="alert">
                <FaExclamationTriangle aria-hidden="true" /> 
                {t('enrollment.emailTemplates.deleteConfirmation.warning')}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={handleCancelDelete}
                aria-label={t('cancel', { ns: 'common' })}
              >
                {t('cancel', { ns: 'common' })}
              </button>
              <button 
                className="btn btn-danger" 
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                aria-label={t('delete', { ns: 'common' })}
              >
                {isDeleting ? (
                  <>
                    <FaSpinner className="spinner" aria-hidden="true" /> 
                    <span className="sr-only">{t('deleting', { ns: 'common' })}</span>
                    {t('delete', { ns: 'common' })}
                  </>
                ) : (
                  <>
                    <FaTrash aria-hidden="true" /> {t('delete', { ns: 'common' })}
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

export default EnrollmentConfirmationEmails;
