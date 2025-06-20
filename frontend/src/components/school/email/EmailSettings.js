import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCog, 
  FaSpinner, 
  FaExclamationTriangle, 
  FaCheck, 
  FaSave, 
  FaEnvelope,
  FaInfoCircle,
  FaUndo
} from 'react-icons/fa';
import { getEmailSettings, updateEmailSettings, sendTestEmail } from '../../../services/schoolService';

/**
 * EmailSettings component allows users to configure email-related settings
 * such as default sender, reply-to address, signature, and notification preferences.
 */
const EmailSettings = () => {
  const { t } = useTranslation();
  
  // State variables
  const [settings, setSettings] = useState({
    defaultSenderName: '',
    defaultSenderEmail: '',
    replyToEmail: '',
    emailSignature: '',
    enableNotifications: true,
    notificationTypes: {
      newEnrollment: true,
      courseCompletion: true,
      paymentReceived: true,
      courseReview: true,
      systemAlerts: true
    },
    batchSendingLimit: 100,
    defaultTemplateId: '',
    bounceHandling: 'automatic',
    unsubscribeFooter: true
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [originalSettings, setOriginalSettings] = useState(null);

  // Fetch email settings on component mount
  useEffect(() => {
    fetchEmailSettings();
  }, []);

  // Fetch email settings from API
  const fetchEmailSettings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getEmailSettings();
      setSettings(data);
      setOriginalSettings(data);
    } catch (err) {
      console.error('Error fetching email settings:', err);
      setError(t('emailSettings.fetchError', 'Failed to load email settings'));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle checkbox change
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  // Handle notification type checkbox change
  const handleNotificationTypeChange = (e) => {
    const { name, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      notificationTypes: {
        ...prev.notificationTypes,
        [name]: checked
      }
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    
    try {
      await updateEmailSettings(settings);
      setSuccess(t('emailSettings.saveSuccess', 'Email settings saved successfully'));
      setOriginalSettings(settings);
    } catch (err) {
      console.error('Error updating email settings:', err);
      setError(t('emailSettings.saveError', 'Failed to save email settings'));
    } finally {
      setIsSaving(false);
    }
  };

  // Handle sending test email
  const handleSendTestEmail = async () => {
    setIsSendingTest(true);
    setError(null);
    setSuccess(null);
    
    try {
      await sendTestEmail(settings.defaultTemplateId);
      setSuccess(t('emailSettings.testEmailSent', 'Test email sent successfully'));
    } catch (err) {
      console.error('Error sending test email:', err);
      setError(t('emailSettings.testEmailError', 'Failed to send test email'));
    } finally {
      setIsSendingTest(false);
    }
  };

  // Reset form to original settings
  const handleReset = () => {
    if (originalSettings) {
      setSettings(originalSettings);
    }
  };

  // Check if form has been modified
  const isFormModified = () => {
    if (!originalSettings) return false;
    return JSON.stringify(settings) !== JSON.stringify(originalSettings);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('emailSettings.loading', 'Loading email settings...')}</p>
      </div>
    );
  }

  // Error state
  if (error && !settings) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p>{error}</p>
        <button 
          className="btn btn-primary" 
          onClick={fetchEmailSettings}
        >
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="email-settings-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaCog className="header-icon" />
            {t('emailSettings.title', 'Email Settings')}
          </h1>
          <p className="page-description">
            {t('emailSettings.description', 'Configure your email settings and notification preferences.')}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <FaExclamationTriangle className="alert-icon" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <FaCheck className="alert-icon" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="settings-form">
        <div className="settings-section">
          <h2 className="section-title">{t('emailSettings.senderSettings', 'Sender Settings')}</h2>
          
          <div className="form-group">
            <label htmlFor="defaultSenderName">{t('emailSettings.defaultSenderName', 'Default Sender Name')}*</label>
            <input
              type="text"
              id="defaultSenderName"
              name="defaultSenderName"
              value={settings.defaultSenderName}
              onChange={handleInputChange}
              placeholder={t('emailSettings.schoolName', 'Your School Name')}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="defaultSenderEmail">{t('emailSettings.defaultSenderEmail', 'Default Sender Email')}*</label>
            <input
              type="email"
              id="defaultSenderEmail"
              name="defaultSenderEmail"
              value={settings.defaultSenderEmail}
              onChange={handleInputChange}
              placeholder="noreply@yourschool.com"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="replyToEmail">{t('emailSettings.replyToEmail', 'Reply-To Email')}</label>
            <input
              type="email"
              id="replyToEmail"
              name="replyToEmail"
              value={settings.replyToEmail}
              onChange={handleInputChange}
              placeholder="support@yourschool.com"
            />
            <small className="form-text text-muted">
              <FaInfoCircle className="info-icon" />
              {t('emailSettings.replyToHelp', 'Leave blank to use the default sender email as reply-to address.')}
            </small>
          </div>
        </div>

        <div className="settings-section">
          <h2 className="section-title">{t('emailSettings.emailSignature', 'Email Signature')}</h2>
          
          <div className="form-group">
            <label htmlFor="emailSignature">{t('emailSettings.signature', 'Signature')}</label>
            <textarea
              id="emailSignature"
              name="emailSignature"
              value={settings.emailSignature}
              onChange={handleInputChange}
              rows={5}
              placeholder={t('emailSettings.signaturePlaceholder', 'Your email signature (supports HTML)')}
            />
            <small className="form-text text-muted">
              <FaInfoCircle className="info-icon" />
              {t('emailSettings.signatureHelp', 'This signature will be appended to all outgoing emails. HTML is supported.')}
            </small>
          </div>
        </div>

        <div className="settings-section">
          <h2 className="section-title">{t('emailSettings.notificationSettings', 'Notification Settings')}</h2>
          
          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="enableNotifications"
              name="enableNotifications"
              checked={settings.enableNotifications}
              onChange={handleCheckboxChange}
            />
            <label htmlFor="enableNotifications">
              {t('emailSettings.enableNotifications', 'Enable Email Notifications')}
            </label>
          </div>
          
          {settings.enableNotifications && (
            <div className="notification-types">
              <p className="subsection-title">{t('emailSettings.notifyOn', 'Send notifications for:')}</p>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="newEnrollment"
                  name="newEnrollment"
                  checked={settings.notificationTypes.newEnrollment}
                  onChange={handleNotificationTypeChange}
                />
                <label htmlFor="newEnrollment">
                  {t('emailSettings.newEnrollment', 'New student enrollments')}
                </label>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="courseCompletion"
                  name="courseCompletion"
                  checked={settings.notificationTypes.courseCompletion}
                  onChange={handleNotificationTypeChange}
                />
                <label htmlFor="courseCompletion">
                  {t('emailSettings.courseCompletion', 'Course completions')}
                </label>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="paymentReceived"
                  name="paymentReceived"
                  checked={settings.notificationTypes.paymentReceived}
                  onChange={handleNotificationTypeChange}
                />
                <label htmlFor="paymentReceived">
                  {t('emailSettings.paymentReceived', 'Payments received')}
                </label>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="courseReview"
                  name="courseReview"
                  checked={settings.notificationTypes.courseReview}
                  onChange={handleNotificationTypeChange}
                />
                <label htmlFor="courseReview">
                  {t('emailSettings.courseReview', 'New course reviews')}
                </label>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="systemAlerts"
                  name="systemAlerts"
                  checked={settings.notificationTypes.systemAlerts}
                  onChange={handleNotificationTypeChange}
                />
                <label htmlFor="systemAlerts">
                  {t('emailSettings.systemAlerts', 'System alerts and important notifications')}
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="settings-section">
          <h2 className="section-title">{t('emailSettings.advancedSettings', 'Advanced Settings')}</h2>
          
          <div className="form-group">
            <label htmlFor="batchSendingLimit">{t('emailSettings.batchSendingLimit', 'Batch Sending Limit')}</label>
            <input
              type="number"
              id="batchSendingLimit"
              name="batchSendingLimit"
              value={settings.batchSendingLimit}
              onChange={handleInputChange}
              min={1}
              max={1000}
            />
            <small className="form-text text-muted">
              <FaInfoCircle className="info-icon" />
              {t('emailSettings.batchLimitHelp', 'Maximum number of emails to send in a single batch.')}
            </small>
          </div>
          
          <div className="form-group">
            <label htmlFor="bounceHandling">{t('emailSettings.bounceHandling', 'Bounce Handling')}</label>
            <select
              id="bounceHandling"
              name="bounceHandling"
              value={settings.bounceHandling}
              onChange={handleInputChange}
            >
              <option value="automatic">{t('emailSettings.automatic', 'Automatic (Recommended)')}</option>
              <option value="manual">{t('emailSettings.manual', 'Manual')}</option>
              <option value="ignore">{t('emailSettings.ignore', 'Ignore')}</option>
            </select>
            <small className="form-text text-muted">
              <FaInfoCircle className="info-icon" />
              {t('emailSettings.bounceHandlingHelp', 'How to handle bounced emails.')}
            </small>
          </div>
          
          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="unsubscribeFooter"
              name="unsubscribeFooter"
              checked={settings.unsubscribeFooter}
              onChange={handleCheckboxChange}
            />
            <label htmlFor="unsubscribeFooter">
              {t('emailSettings.unsubscribeFooter', 'Add unsubscribe link to email footer')}
            </label>
            <small className="form-text text-muted">
              <FaInfoCircle className="info-icon" />
              {t('emailSettings.unsubscribeHelp', 'Required for compliance with anti-spam regulations.')}
            </small>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={!isFormModified() || isSaving}
          >
            <FaUndo className="button-icon" />
            {t('common.reset', 'Reset')}
          </button>
          
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleSendTestEmail}
            disabled={isSaving || isSendingTest}
          >
            <FaEnvelope className="button-icon" />
            {isSendingTest ? (
              <>
                <FaSpinner className="spinner" />
                {t('emailSettings.sendingTest', 'Sending...')}
              </>
            ) : (
              t('emailSettings.sendTestEmail', 'Send Test Email')
            )}
          </button>
          
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isFormModified() || isSaving}
          >
            {isSaving ? (
              <>
                <FaSpinner className="spinner" />
                {t('common.saving', 'Saving...')}
              </>
            ) : (
              <>
                <FaSave className="button-icon" />
                {t('common.save', 'Save Changes')}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmailSettings;
