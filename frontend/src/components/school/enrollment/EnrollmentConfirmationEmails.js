import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEnvelope, FaEdit, FaSave, FaUndo, FaEye, FaCog, FaHistory, FaCheck } from 'react-icons/fa';
import '../students/school-students.css';

const EnrollmentConfirmationEmails = () => {
  const { t } = useTranslation();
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

  useEffect(() => {
    // Load mock templates
    const mockTemplates = generateMockTemplates();
    setTemplates(mockTemplates);
    setSelectedTemplate(mockTemplates[0]);
    
    // Load mock email history
    const mockHistory = generateMockEmailHistory(20);
    setEmailHistory(mockHistory);
  }, []);

  const generateMockTemplates = () => {
    return [
      {
        id: 'welcome-email',
        name: 'Welcome Email',
        subject: 'Welcome to {{course.name}} at {{school.name}}',
        body: `<p>Dear {{student.name}},</p>
<p>Welcome to <strong>{{course.name}}</strong>! We're excited to have you join us at {{school.name}}.</p>
<p>Your enrollment has been confirmed and you can now access the course materials. Here are some details about your enrollment:</p>
<ul>
  <li><strong>Course:</strong> {{course.name}}</li>
  <li><strong>Instructor:</strong> {{course.instructor}}</li>
  <li><strong>Start Date:</strong> {{course.startDate}}</li>
  <li><strong>Access Until:</strong> {{enrollment.expiryDate}}</li>
</ul>
<p>To get started, simply log in to your student dashboard and navigate to "My Courses" where you'll find {{course.name}} listed.</p>
<p>If you have any questions, please don't hesitate to contact us.</p>
<p>Best regards,<br>The {{school.name}} Team</p>`,
        variables: ['student.name', 'course.name', 'course.instructor', 'course.startDate', 'enrollment.expiryDate', 'school.name'],
        lastModified: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'enrollment-confirmation',
        name: 'Enrollment Confirmation',
        subject: 'Your enrollment in {{course.name}} is confirmed',
        body: `<p>Dear {{student.name}},</p>
<p>This email confirms your enrollment in <strong>{{course.name}}</strong> at {{school.name}}.</p>
<p>Your enrollment details:</p>
<ul>
  <li><strong>Course ID:</strong> {{course.id}}</li>
  <li><strong>Enrollment Date:</strong> {{enrollment.date}}</li>
  <li><strong>Enrollment ID:</strong> {{enrollment.id}}</li>
</ul>
<p>You can access your course by logging into your account.</p>
<p>Thank you for choosing {{school.name}}!</p>`,
        variables: ['student.name', 'course.name', 'course.id', 'enrollment.date', 'enrollment.id', 'school.name'],
        lastModified: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'course-access-instructions',
        name: 'Course Access Instructions',
        subject: 'How to access your new course: {{course.name}}',
        body: `<p>Dear {{student.name}},</p>
<p>Thank you for enrolling in <strong>{{course.name}}</strong>. This email contains instructions on how to access your course materials.</p>
<p>Follow these steps to get started:</p>
<ol>
  <li>Log in to your student account at {{school.url}}</li>
  <li>Navigate to "My Courses" in your dashboard</li>
  <li>Click on "{{course.name}}" to access the course content</li>
  <li>Review the course syllabus and schedule</li>
</ol>
<p>If you encounter any technical issues, please contact our support team at {{school.supportEmail}}.</p>
<p>We hope you enjoy the course!</p>
<p>Best regards,<br>{{school.name}} Support Team</p>`,
        variables: ['student.name', 'course.name', 'school.url', 'school.supportEmail', 'school.name'],
        lastModified: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    ];
  };

  const generateMockEmailHistory = (count) => {
    const emails = [];
    const templates = ['Welcome Email', 'Enrollment Confirmation', 'Course Access Instructions'];
    const courses = ['Introduction to Marketing', 'Advanced Web Development', 'Business Analytics', 'Graphic Design Fundamentals', 'Data Science Basics'];
    const statuses = ['sent', 'failed', 'opened', 'clicked'];
    
    for (let i = 0; i < count; i++) {
      const template = templates[Math.floor(Math.random() * templates.length)];
      const course = courses[Math.floor(Math.random() * courses.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const sentDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
      
      emails.push({
        id: `email-${i + 1}`,
        recipient: `student${Math.floor(Math.random() * 100) + 1}@example.com`,
        template,
        course,
        sentDate,
        status,
        openedDate: status === 'opened' || status === 'clicked' ? new Date(sentDate.getTime() + Math.floor(Math.random() * 48) * 60 * 60 * 1000) : null,
        clickedDate: status === 'clicked' ? new Date(sentDate.getTime() + Math.floor(Math.random() * 72) * 60 * 60 * 1000) : null
      });
    }
    
    return emails.sort((a, b) => b.sentDate - a.sentDate);
  };

  const handleTemplateSelect = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    setSelectedTemplate(template);
    setEditMode(false);
    setEditedTemplate(null);
  };

  const handleEditTemplate = () => {
    setEditMode(true);
    setEditedTemplate({...selectedTemplate});
  };

  const handleSaveTemplate = () => {
    if (!editedTemplate) return;
    
    // Update the template in the templates array
    const updatedTemplates = templates.map(t => 
      t.id === editedTemplate.id ? {...editedTemplate, lastModified: new Date()} : t
    );
    
    setTemplates(updatedTemplates);
    setSelectedTemplate(editedTemplate);
    setEditMode(false);
    setEditedTemplate(null);
    
    // Show success message
    alert(t('Template saved successfully'));
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditedTemplate(null);
  };

  const handlePreviewTemplate = () => {
    setShowPreview(true);
  };

  const closePreview = () => {
    setShowPreview(false);
  };

  const handleSettingsToggle = () => {
    setShowSettings(!showSettings);
  };

  const handleSettingsChange = (setting, value) => {
    setEmailSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleHistoryToggle = () => {
    setShowHistory(!showHistory);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'sent': return 'status-badge invited';
      case 'failed': return 'status-badge error';
      case 'opened': return 'status-badge pending';
      case 'clicked': return 'status-badge enrolled';
      default: return 'status-badge';
    }
  };

  // Replace template variables with sample values for preview
  const previewTemplate = (template) => {
    if (!template) return { subject: '', body: '' };
    
    const sampleData = {
      'student.name': 'John Smith',
      'course.name': 'Introduction to Marketing',
      'course.instructor': 'Dr. Jane Wilson',
      'course.startDate': '2025-06-01',
      'course.id': 'MKT101',
      'enrollment.expiryDate': '2025-12-31',
      'enrollment.date': '2025-05-25',
      'enrollment.id': 'ENR-12345',
      'school.name': 'Business Academy',
      'school.url': 'https://business-academy.example.com',
      'school.supportEmail': 'support@business-academy.example.com'
    };
    
    let subject = template.subject;
    let body = template.body;
    
    // Replace all variables in subject and body
    Object.entries(sampleData).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, value);
      body = body.replace(regex, value);
    });
    
    return { subject, body };
  };

  return (
    <div className="school-enrollment-system">
      <div className="page-header">
        <h1 className="page-title">{t('Enrollment Confirmation Emails')}</h1>
        <p className="page-description">
          {t('Manage email templates sent to students when they are enrolled in courses.')}
        </p>
      </div>

      <div className="email-actions">
        <button 
          className="btn btn-outline"
          onClick={handleSettingsToggle}
        >
          <FaCog className="icon" /> {t('Email Settings')}
        </button>
        <button 
          className="btn btn-outline"
          onClick={handleHistoryToggle}
        >
          <FaHistory className="icon" /> {t('Email History')}
        </button>
      </div>

      {showSettings && (
        <div className="email-settings-card">
          <h2 className="section-title">
            <FaCog className="section-icon" /> {t('Email Settings')}
          </h2>
          <div className="settings-grid">
            <div className="setting-item">
              <label className="setting-label">
                <input 
                  type="checkbox" 
                  checked={emailSettings.sendAutomatically}
                  onChange={(e) => handleSettingsChange('sendAutomatically', e.target.checked)}
                />
                {t('Send emails automatically when students are enrolled')}
              </label>
            </div>
            <div className="setting-item">
              <label className="setting-label">
                <input 
                  type="checkbox" 
                  checked={emailSettings.ccAdmins}
                  onChange={(e) => handleSettingsChange('ccAdmins', e.target.checked)}
                />
                {t('CC school administrators on enrollment emails')}
              </label>
            </div>
            <div className="setting-item">
              <label className="setting-label">
                <input 
                  type="checkbox" 
                  checked={emailSettings.includeAttachments}
                  onChange={(e) => handleSettingsChange('includeAttachments', e.target.checked)}
                />
                {t('Include course materials as attachments')}
              </label>
            </div>
            <div className="setting-item">
              <label className="setting-label">
                {t('Delay sending emails by')}
                <select 
                  value={emailSettings.delayHours}
                  onChange={(e) => handleSettingsChange('delayHours', parseInt(e.target.value))}
                  className="setting-select"
                >
                  <option value="0">{t('No delay')}</option>
                  <option value="1">1 {t('hour')}</option>
                  <option value="2">2 {t('hours')}</option>
                  <option value="6">6 {t('hours')}</option>
                  <option value="12">12 {t('hours')}</option>
                  <option value="24">24 {t('hours')}</option>
                </select>
              </label>
            </div>
          </div>
          <div className="settings-actions">
            <button className="btn btn-primary">
              <FaSave className="icon" /> {t('Save Settings')}
            </button>
          </div>
        </div>
      )}

      {showHistory && (
        <div className="email-history-card">
          <h2 className="section-title">
            <FaHistory className="section-icon" /> {t('Email History')}
          </h2>
          <div className="email-history-table-container">
            <table className="students-table">
              <thead>
                <tr>
                  <th>{t('Recipient')}</th>
                  <th>{t('Template')}</th>
                  <th>{t('Course')}</th>
                  <th>{t('Sent Date')}</th>
                  <th>{t('Status')}</th>
                  <th>{t('Opened')}</th>
                  <th>{t('Clicked')}</th>
                </tr>
              </thead>
              <tbody>
                {emailHistory.map(email => (
                  <tr key={email.id}>
                    <td>{email.recipient}</td>
                    <td>{email.template}</td>
                    <td>{email.course}</td>
                    <td>{formatDate(email.sentDate)}</td>
                    <td>
                      <span className={getStatusBadgeClass(email.status)}>
                        {email.status === 'sent' && <FaCheck className="status-icon" />}
                        {email.status === 'failed' && <FaExclamationTriangle className="status-icon" />}
                        {email.status === 'opened' && <FaEnvelope className="status-icon" />}
                        {email.status === 'clicked' && <FaCheck className="status-icon" />}
                        {t(email.status.charAt(0).toUpperCase() + email.status.slice(1))}
                      </span>
                    </td>
                    <td>{formatDate(email.openedDate)}</td>
                    <td>{formatDate(email.clickedDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="email-templates-container">
        <div className="templates-sidebar">
          <h2 className="section-title">{t('Email Templates')}</h2>
          <ul className="templates-list">
            {templates.map(template => (
              <li 
                key={template.id} 
                className={`template-item ${selectedTemplate && selectedTemplate.id === template.id ? 'active' : ''}`}
                onClick={() => handleTemplateSelect(template.id)}
              >
                <div className="template-name">{template.name}</div>
                <div className="template-modified">{t('Last modified')}: {formatDate(template.lastModified)}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="template-editor">
          {selectedTemplate && !editMode && (
            <div className="template-view">
              <div className="template-header">
                <h2 className="template-title">{selectedTemplate.name}</h2>
                <div className="template-actions">
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={handleEditTemplate}
                  >
                    <FaEdit className="icon" /> {t('Edit')}
                  </button>
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={handlePreviewTemplate}
                  >
                    <FaEye className="icon" /> {t('Preview')}
                  </button>
                </div>
              </div>
              <div className="template-content">
                <div className="template-field">
                  <label className="field-label">{t('Subject')}:</label>
                  <div className="field-value">{selectedTemplate.subject}</div>
                </div>
                <div className="template-field">
                  <label className="field-label">{t('Body')}:</label>
                  <div 
                    className="field-value template-body"
                    dangerouslySetInnerHTML={{ __html: selectedTemplate.body }}
                  ></div>
                </div>
                <div className="template-field">
                  <label className="field-label">{t('Available Variables')}:</label>
                  <div className="field-value variables-list">
                    {selectedTemplate.variables.map(variable => (
                      <span key={variable} className="variable-tag">{{variable}}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedTemplate && editMode && editedTemplate && (
            <div className="template-edit-form">
              <div className="template-header">
                <h2 className="template-title">{t('Edit Template')}: {editedTemplate.name}</h2>
                <div className="template-actions">
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={handleSaveTemplate}
                  >
                    <FaSave className="icon" /> {t('Save')}
                  </button>
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={handleCancelEdit}
                  >
                    <FaUndo className="icon" /> {t('Cancel')}
                  </button>
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={handlePreviewTemplate}
                  >
                    <FaEye className="icon" /> {t('Preview')}
                  </button>
                </div>
              </div>
              <div className="template-form">
                <div className="form-group">
                  <label className="form-label">{t('Template Name')}:</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={editedTemplate.name}
                    onChange={(e) => setEditedTemplate({...editedTemplate, name: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Subject')}:</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={editedTemplate.subject}
                    onChange={(e) => setEditedTemplate({...editedTemplate, subject: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Body')}:</label>
                  <textarea 
                    className="form-control template-body-editor"
                    value={editedTemplate.body}
                    onChange={(e) => setEditedTemplate({...editedTemplate, body: e.target.value})}
                    rows="15"
                  ></textarea>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Available Variables')}:</label>
                  <div className="variables-list">
                    {editedTemplate.variables.map(variable => (
                      <span 
                        key={variable} 
                        className="variable-tag clickable"
                        onClick={() => {
                          const textArea = document.querySelector('.template-body-editor');
                          if (textArea) {
                            const cursorPos = textArea.selectionStart;
                            const textBefore = editedTemplate.body.substring(0, cursorPos);
                            const textAfter = editedTemplate.body.substring(cursorPos);
                            const newText = textBefore + `{{${variable}}}` + textAfter;
                            setEditedTemplate({...editedTemplate, body: newText});
                          }
                        }}
                      >
                        {{variable}}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!selectedTemplate && (
            <div className="no-template-selected">
              <FaEnvelope className="icon" />
              <p>{t('Select a template from the list to view or edit')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Email Preview Modal */}
      {showPreview && selectedTemplate && (
        <div className="modal-overlay">
          <div className="modal-container email-preview-modal">
            <div className="modal-header">
              <h2>{t('Email Preview')}</h2>
              <button className="close-button" onClick={closePreview}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="email-preview">
                <div className="email-preview-header">
                  <div className="preview-field">
                    <span className="preview-label">{t('From')}:</span>
                    <span className="preview-value">Business Academy &lt;noreply@business-academy.example.com&gt;</span>
                  </div>
                  <div className="preview-field">
                    <span className="preview-label">{t('To')}:</span>
                    <span className="preview-value">John Smith &lt;john.smith@example.com&gt;</span>
                  </div>
                  <div className="preview-field">
                    <span className="preview-label">{t('Subject')}:</span>
                    <span className="preview-value">{previewTemplate(selectedTemplate).subject}</span>
                  </div>
                </div>
                <div className="email-preview-body">
                  <div 
                    className="email-content"
                    dangerouslySetInnerHTML={{ __html: previewTemplate(selectedTemplate).body }}
                  ></div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={closePreview}
              >
                {t('Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnrollmentConfirmationEmails;
