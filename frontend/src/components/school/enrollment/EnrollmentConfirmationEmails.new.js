import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEnvelope, FaEdit, FaSave, FaUndo, FaEye, FaCog, FaHistory, FaCheck, FaSpinner, FaExclamationTriangle, FaPaperPlane, FaSync, FaTimes, FaDownload, FaTrash, FaPlus } from 'react-icons/fa';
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
  }, [fetchEmailTemplates, fetchEmailSettings]);
  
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
    setIsHistoryLoading(true);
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
      setIsHistoryLoading(false);
    }
  }, [t]);

  // Handle template selection
  const handleTemplateSelect = useCallback((template) => {
    setSelectedTemplate(template);
    setEditMode(false);
    setEditedTemplate(null);
  }, []);

  // Enter edit mode for a template
  const handleEditTemplate = useCallback(() => {
    setEditMode(true);
    setEditedTemplate({ ...selectedTemplate });
  }, [selectedTemplate]);

  // Handle changes to template fields in edit mode
  const handleTemplateChange = useCallback((field, value) => {
    setEditedTemplate(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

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
  const handleCancelEdit = useCallback(() => {
    setEditMode(false);
    setEditedTemplate(null);
  }, []);

  // Toggle preview mode
  const handleTogglePreview = useCallback(() => {
    setShowPreview(!showPreview);
  }, [showPreview]);

  // Toggle settings panel
  const handleToggleSettings = useCallback(() => {
    setShowSettings(!showSettings);
  }, [showSettings]);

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
    setTestEmailSuccess(false);
    setError(null);
    
    try {
      await sendTestEmail(selectedTemplate.id, {
        recipient: testEmailAddress
      });
      setTestEmailSuccess(true);
      setSuccessMessage(t('enrollment.emailTemplates.success.testEmailSent', { email: testEmailAddress }));
      setTimeout(() => {
        setTestEmailSuccess(false);
        setSuccessMessage(null);
      }, 3000);
    } catch (err) {
      console.error('Error sending test email:', err);
      setError(t('enrollment.emailTemplates.errors.testEmailFailed', { email: testEmailAddress }));
      
      // Auto-dismiss error message after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsTestSending(false);
    }
  }, [selectedTemplate, testEmailAddress, t]);
  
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

  // Render loading state
  if (isLoading && !templates.length) {
    return (
      <div className="email-templates-container" role="region" aria-label={t('enrollment.emailTemplates.title')}>
        <div className="loading-container" aria-live="polite">
          <FaSpinner className="spinner" aria-hidden="true" />
          <p>{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error && !templates.length) {
    return (
      <div className="email-templates-container">
        <div className="error-container">
          <FaExclamationTriangle className="error-icon" />
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchEmailTemplates}>
            <FaSync /> {t('retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="email-templates-container" role="region" aria-label={t('enrollment.emailTemplates.title')}>
      {/* Success message */}
      {successMessage && (
        <div className="success-message" role="alert">
          <FaCheck aria-hidden="true" /> {successMessage}
        </div>
      )}
      
      {/* Error message */}
      {error && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle aria-hidden="true" /> {error}
        </div>
      )}
      
      <div className="email-templates-header">
        <h2><FaEnvelope aria-hidden="true" /> {t('enrollment.emailTemplates.title')}</h2>
        <div className="email-templates-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleCreateTemplate}
            aria-label={t('enrollment.emailTemplates.createNew')}
          >
            <FaPlus aria-hidden="true" /> {t('enrollment.emailTemplates.createNew')}
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={handleToggleSettings}
            aria-label={t('enrollment.emailTemplates.settings')}
            disabled={isSaving}
          >
            <FaCog aria-hidden="true" /> {t('enrollment.emailTemplates.settings')}
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={handleToggleHistory}
            aria-label={t('enrollment.emailTemplates.history.title')}
            disabled={isHistoryLoading}
          >
            {isHistoryLoading ? (
              <>
                <FaSpinner className="spinner" aria-hidden="true" /> {t('common.loading')}
              </>
            ) : (
              <>
                <FaHistory aria-hidden="true" /> {t('enrollment.emailTemplates.history.title')}
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <FaExclamationTriangle /> {error}
          <button className="btn btn-sm btn-link" onClick={() => setError(null)}>
            {t('dismiss')}
          </button>
        </div>
      )}

      <div className="email-templates-content">
        <div className="email-templates-sidebar">
          <h3>{t('enrollment.emailTemplates.availableTemplates')}</h3>
          <div className="template-list">
            {templates.map(template => (
              <div 
                key={template.id} 
                className={`template-item ${selectedTemplate?.id === template.id ? 'selected' : ''}`}
                onClick={() => handleTemplateSelect(template)}
              >
                <span>{template.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="email-template-editor">
          {selectedTemplate ? (
            <>
              <div className="template-header">
                <h3>
                  {editMode ? t('enrollment.emailTemplates.editing') : ''} {selectedTemplate.name}
                </h3>
                <div className="template-actions">
                  {!editMode ? (
                    <>
                      <button 
                        className="btn btn-primary" 
                        onClick={handleEditTemplate}
                        disabled={isLoading}
                      >
                        <FaEdit /> {t('edit')}
                      </button>
                      <button 
                        className="btn btn-outline-secondary" 
                        onClick={handleTogglePreview}
                        disabled={isLoading}
                      >
                        <FaEye /> {t('preview')}
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        className="btn btn-success" 
                        onClick={handleSaveTemplate}
                        disabled={isSaving}
                      >
                        {isSaving ? <FaSpinner className="spinner" /> : <FaSave />} {t('save')}
                      </button>
                      <button 
                        className="btn btn-outline-secondary" 
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                      >
                        <FaUndo /> {t('cancel')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {editMode ? (
                <div className="template-edit-form">
                  <div className="form-group">
                    <label htmlFor="templateName">{t('enrollment.emailTemplates.fields.name')}</label>
                    <input
                      type="text"
                      id="templateName"
                      className="form-control"
                      value={editedTemplate.name}
                      onChange={(e) => handleTemplateChange('name', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="templateSubject">{t('enrollment.emailTemplates.fields.subject')}</label>
                    <input
                      type="text"
                      id="templateSubject"
                      className="form-control"
                      value={editedTemplate.subject}
                      onChange={(e) => handleTemplateChange('subject', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="templateBody">{t('enrollment.emailTemplates.fields.body')}</label>
                    <textarea
                      id="templateBody"
                      className="form-control"
                      rows="10"
                      value={editedTemplate.body}
                      onChange={(e) => handleTemplateChange('body', e.target.value)}
                    />
                  </div>
                  <div className="template-variables">
                    <h4>{t('enrollment.emailTemplates.availableVariables')}</h4>
                    <ul>
                      <li><code>{'{{studentName}}'}</code> - {t('enrollment.emailTemplates.variables.studentName')}</li>
                      <li><code>{'{{courseName}}'}</code> - {t('enrollment.emailTemplates.variables.courseName')}</li>
                      <li><code>{'{{startDate}}'}</code> - {t('enrollment.emailTemplates.variables.startDate')}</li>
                      <li><code>{'{{instructorName}}'}</code> - {t('enrollment.emailTemplates.variables.instructorName')}</li>
                      <li><code>{'{{schoolName}}'}</code> - {t('enrollment.emailTemplates.variables.schoolName')}</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="template-view">
                  <div className="template-field">
                    <strong>{t('enrollment.emailTemplates.fields.subject')}:</strong>
                    <div>{selectedTemplate.subject}</div>
                  </div>
                  <div className="template-field">
                    <strong>{t('enrollment.emailTemplates.fields.body')}:</strong>
                    <div className="template-body">
                      {selectedTemplate.body.split('\n').map((line, i) => (
                        <React.Fragment key={i}>
                          {line}
                          <br />
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  
                  <div className="test-email-section">
                    <h4>{t('enrollment.emailTemplates.sendTest')}</h4>
                    <div className="input-group">
                      <input
                        type="email"
                        className="form-control"
                        placeholder={t('enrollment.emailTemplates.testEmailPlaceholder')}
                        value={testEmailAddress}
                        onChange={(e) => setTestEmailAddress(e.target.value)}
                      />
                      <div className="input-group-append">
                        <button
                          className="btn btn-primary"
                          onClick={handleSendTestEmail}
                          disabled={isTestSending || !testEmailAddress}
                        >
                          {isTestSending ? <FaSpinner className="spinner" /> : <FaPaperPlane />} {t('send')}
                        </button>
                      </div>
                    </div>
                    {testEmailSuccess && (
                      <div className="alert alert-success mt-2">
                        <FaCheck /> {t('enrollment.emailTemplates.testEmailSent')}
                      </div>
                    )}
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
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{t('enrollment.emailTemplates.preview')}: {selectedTemplate.name}</h3>
              <button className="close-button" onClick={handleTogglePreview}>×</button>
            </div>
            <div className="modal-body">
              <div className="email-preview">
                <div className="email-preview-header">
                  <div><strong>{t('from')}:</strong> School Admin &lt;admin@school.edu&gt;</div>
                  <div><strong>{t('to')}:</strong> Student Name &lt;student@example.com&gt;</div>
                  <div><strong>{t('subject')}:</strong> {selectedTemplate.subject}</div>
                </div>
                <div className="email-preview-body">
                  {selectedTemplate.body
                    .replace(/{{studentName}}/g, 'John Doe')
                    .replace(/{{courseName}}/g, 'Introduction to Programming')
                    .replace(/{{startDate}}/g, '2023-09-01')
                    .replace(/{{instructorName}}/g, 'Dr. Jane Smith')
                    .replace(/{{schoolName}}/g, 'Tech Academy')
                    .split('\n').map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        <br />
                      </React.Fragment>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{t('enrollment.emailTemplates.settings.title')}</h3>
              <button className="close-button" onClick={handleToggleSettings}>×</button>
            </div>
            <div className="modal-body">
              <div className="settings-form">
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="sendAutomatically"
                    className="form-check-input"
                    checked={emailSettings.sendAutomatically}
                    onChange={(e) => handleSettingChange('sendAutomatically', e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="sendAutomatically">
                    {t('enrollment.emailTemplates.settings.sendAutomatically')}
                  </label>
                </div>
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="ccAdmins"
                    className="form-check-input"
                    checked={emailSettings.ccAdmins}
                    onChange={(e) => handleSettingChange('ccAdmins', e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="ccAdmins">
                    {t('enrollment.emailTemplates.settings.ccAdmins')}
                  </label>
                </div>
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="includeAttachments"
                    className="form-check-input"
                    checked={emailSettings.includeAttachments}
                    onChange={(e) => handleSettingChange('includeAttachments', e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="includeAttachments">
                    {t('enrollment.emailTemplates.settings.includeAttachments')}
                  </label>
                </div>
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
                  />
                </div>
                <button
                  className="btn btn-primary"
                  onClick={handleUpdateSettings}
                  disabled={isSaving}
                >
                  {isSaving ? <FaSpinner className="spinner" /> : <FaSave />} {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email History Modal */}
      {showHistory && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="history-modal-title">
          <div className="modal-content">
            <div className="modal-header">
              <h3 id="history-modal-title">{t('enrollment.emailTemplates.history.title')}</h3>
              <button 
                className="close-button" 
                onClick={handleToggleHistory} 
                aria-label={t('common.close')}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="modal-body">
              <div className="history-actions">
                <button 
                  className="btn btn-outline-secondary" 
                  onClick={handleRefreshHistory}
                  disabled={isHistoryLoading}
                  aria-label={t('enrollment.emailTemplates.history.refresh')}
                >
                  {isHistoryLoading ? (
                    <>
                      <FaSpinner className="spinner" aria-hidden="true" /> {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <FaSync aria-hidden="true" /> {t('enrollment.emailTemplates.history.refresh')}
                    </>
                  )}
                </button>
                <button 
                  className="btn btn-outline-secondary" 
                  onClick={handleDownloadHistory}
                  disabled={emailHistory.length === 0 || isHistoryLoading}
                  aria-label={t('enrollment.emailTemplates.history.download')}
                >
                  <FaDownload aria-hidden="true" /> {t('enrollment.emailTemplates.history.download')}
                </button>
              </div>
              
              {emailHistory.length === 0 ? (
                <p>{t('enrollment.emailTemplates.history.noHistory')}</p>
              ) : (
                <div className="email-history-table">
                  <table className="table" aria-label={t('enrollment.emailTemplates.history.tableLabel')}>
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
                              <span className="text-success" role="status">
                                <FaCheck aria-hidden="true" /> {t('enrollment.emailTemplates.history.delivered')}
                              </span>
                            ) : (
                              <span className="text-danger" role="status">
                                <FaExclamationTriangle aria-hidden="true" /> {t('enrollment.emailTemplates.history.failed')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && templateToDelete && (
        <div 
          className="modal-overlay" 
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-description"
        >
          <div className="modal-content delete-confirmation">
            <div className="modal-header">
              <h3 id="delete-modal-title">
                {t('enrollment.emailTemplates.delete.title')}
              </h3>
            </div>
            <div className="modal-body">
              <p id="delete-modal-description">
                {t('enrollment.emailTemplates.delete.confirmation', { name: templateToDelete.name })}
              </p>
              <div className="delete-actions">
                <button 
                  className="btn btn-secondary" 
                  onClick={handleCancelDelete}
                  disabled={isDeleting}
                  aria-label={t('common.cancel')}
                >
                  {t('common.cancel')}
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  aria-label={t('enrollment.emailTemplates.delete.confirm')}
                >
                  {isDeleting ? (
                    <>
                      <FaSpinner className="spinner" aria-hidden="true" /> {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <FaTrash aria-hidden="true" /> {t('enrollment.emailTemplates.delete.confirm')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnrollmentConfirmationEmails;
