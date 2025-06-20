import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  getEmailCampaignById, 
  createEmailCampaign, 
  updateEmailCampaign, 
  getEmailTemplates, 
  getEmailTemplateById,
  getEmailProviders, 
  getProviderLists, 
  sendCampaignTestEmail 
} from '../../services/schoolService';
import './EmailCampaignEditor.css';
 


const EmailCampaignEditor = () => {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation(['email', 'common']);
  const isEditing = !!campaignId;
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [providers, setProviders] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [lists, setLists] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [loadingLists, setLoadingLists] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    description: '',
    providerId: '',
    templateId: '',
    listIds: [],
    content: '',
    scheduledAt: '',
    status: 'draft',
    sendTestTo: '',
    settings: {
      fromName: '',
      fromEmail: '',
      replyTo: '',
      trackOpens: true,
      trackClicks: true
    }
  });
  
  

const fetchTemplates = useCallback(async () => {
    try {
      setLoadingTemplates(true);
      const templatesData = await getEmailTemplates();
      setTemplates(templatesData || []);
    } catch (err) {
      console.error('Error fetching templates:', err);
      setError(t('email:templatesLoadError', 'Failed to load email templates. Some features may be limited.'));
    } finally {
      setLoadingTemplates(false);
    }
  }, [t]);

const fetchProviders = useCallback(async () => {
    try {
      setLoadingProviders(true);
      const providersData = await getEmailProviders();
      setProviders(providersData || []);
    } catch (err) {
      console.error('Error fetching providers:', err);
      setError(t('email:providersLoadError', 'Failed to load email providers. Some features may be limited.'));
    } finally {
      setLoadingProviders(false);
    }
  }, [t]);

  useEffect(() => {
    fetchProviders();
    fetchTemplates();
    
    if (isEditing) {
      fetchCampaign();
    }
  }, [campaignId, fetchProviders, fetchTemplates]);
  
  
  
  
  
  const fetchLists = async (providerId) => {
    if (!providerId) return;
    
    try {
      setLoadingLists(true);
      const listsData = await getProviderLists(providerId);
      setLists(listsData || []);
      setError('');
    } catch (err) {
      console.error('Error fetching provider lists:', err);
      setError(t('email:listsLoadError', 'Failed to load provider lists. Please check your connection settings.'));
    } finally {
      setLoadingLists(false);
    }
  };
  
  const fetchCampaign = async () => {
    try {
      setLoading(true);
      const campaign = await getEmailCampaignById(campaignId);
      
      // Update form data with campaign details
      setFormData({
        name: campaign.name || '',
        subject: campaign.subject || '',
        description: campaign.description || '',
        providerId: campaign.providerId || '',
        templateId: campaign.templateId || '',
        listIds: campaign.listIds || [],
        content: campaign.content || '',
        scheduledAt: campaign.scheduledAt || '',
        status: campaign.status || 'draft',
        sendTestTo: '',
        settings: {
          fromName: campaign.settings?.fromName || '',
          fromEmail: campaign.settings?.fromEmail || '',
          replyTo: campaign.settings?.replyTo || '',
          trackOpens: campaign.settings?.trackOpens !== false,
          trackClicks: campaign.settings?.trackClicks !== false
        }
      });
      
      // If campaign has a provider, fetch its lists
      if (campaign.providerId) {
        fetchLists(campaign.providerId);
      }
      
      setError('');
    } catch (err) {
      console.error('Error fetching campaign:', err);
      setError(t('email:campaignLoadError', 'Failed to load campaign details. Please try again.'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      // Handle nested properties (e.g., settings.fromName)
      const [parent, child] = name.split('.');
      setFormData(prevData => ({
        ...prevData,
        [parent]: {
          ...prevData[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prevData => ({
        ...prevData,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };
  
  const handleListSelection = (listId) => {
    setFormData(prevData => {
      const listIds = [...prevData.listIds];
      
      if (listIds.includes(listId)) {
        // Remove list if already selected
        return {
          ...prevData,
          listIds: listIds.filter(id => id !== listId)
        };
      } else {
        // Add list if not selected
        return {
          ...prevData,
          listIds: [...listIds, listId]
        };
      }
    });
  };
  
  const handleProviderChange = (e) => {
    const providerId = e.target.value;
    
    setFormData(prevData => ({
      ...prevData,
      providerId,
      listIds: [] // Reset selected lists when provider changes
    }));
    
    // Fetch lists for the selected provider
    if (providerId) {
      fetchLists(providerId);
    } else {
      setLists([]);
    }
  };
  
  const handleTemplateChange = async (e) => {
    const templateId = e.target.value;
    
    if (!templateId) {
      setFormData(prevData => ({
        ...prevData,
        templateId: '',
        content: ''
      }));
      return;
    }
    
    try {
      const template = await getEmailTemplateById(templateId);
      
      setFormData(prevData => ({
        ...prevData,
        templateId,
        subject: template.subject || prevData.subject,
        content: template.content || prevData.content
      }));
    } catch (err) {
      console.error('Error fetching template details:', err);
      setError(t('email:templateLoadError', 'Failed to load template content. Please try again.'));
    }
  };
  
  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.name.trim()) {
          setError('Campaign name is required.');
          return false;
        }
        if (!formData.providerId) {
          setError('Please select an email service provider.');
          return false;
        }
        return true;
        
      case 2:
        if (!formData.subject.trim()) {
          setError('Email subject is required.');
          return false;
        }
        if (!formData.content.trim()) {
          setError('Email content cannot be empty.');
          return false;
        }
        return true;
        
      case 3:
        if (formData.listIds.length === 0) {
          setError('Please select at least one recipient list.');
          return false;
        }
        if (!formData.settings.fromName.trim() || !formData.settings.fromEmail.trim()) {
          setError('From name and email are required.');
          return false;
        }
        return true;
        
      default:
        return true;
    }
  };
  
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      setError('');
    }
  };
  
  const prevStep = () => {
    setCurrentStep(currentStep - 1);
    setError('');
  };
  
  const handleSendTest = async () => {
    if (!formData.sendTestTo) {
      setError(t('email:enterTestEmail', 'Please enter an email address to send the test to.'));
      return;
    }
    
    try {
      setSaving(true);
      setError('');
      
      // For existing campaigns, use the campaign ID
      if (isEditing) {
        await sendCampaignTestEmail(campaignId, {
          email: formData.sendTestTo
        });
      } else {
        // For new campaigns, we need to create a temporary campaign or use a different endpoint
        // This depends on the backend implementation
        const tempCampaign = await createEmailCampaign({
          ...formData,
          status: 'draft',
          isTempForTesting: true // Backend flag to indicate this is just for testing
        });
        
        await sendCampaignTestEmail(tempCampaign.id, {
          email: formData.sendTestTo
        });
      }
      
      setError('');
      alert(t('email:testEmailSent', 'Test email sent successfully!'));
      setFormData(prev => ({ ...prev, sendTestTo: '' }));
    } catch (err) {
      console.error('Error sending test email:', err);
      setError(t('email:testEmailError', 'Failed to send test email. Please try again.'));
    } finally {
      setSaving(false);
    }
  };
  
  const handleSubmit = async (e, saveAsDraft = true) => {
    e.preventDefault();
    
    // Validate form data
    if (!validateStep(currentStep)) {
      return;
    }
    
    try {
      setSaving(true);
      setError('');
      
      const campaignData = {
        ...formData,
        status: saveAsDraft ? 'draft' : 'scheduled'
      };
      
      // Remove the test email field as it's not part of the campaign data
      delete campaignData.sendTestTo;
      
      let savedCampaign;
      
      if (isEditing) {
        savedCampaign = await updateEmailCampaign(campaignId, campaignData);
      } else {
        savedCampaign = await createEmailCampaign(campaignData);
      }
      
      // Redirect to campaigns list with success message
      navigate('/email-marketing/campaigns', { 
        state: { 
          success: true, 
          message: t('email:campaignSaveSuccess', 'Campaign {{action}} successfully!', {
            action: isEditing ? t('common:updated', 'updated') : t('common:created', 'created')
          })
        } 
      });
    } catch (err) {
      console.error('Error saving campaign:', err);
      setError(t('email:campaignSaveError', 'Failed to save campaign. Please try again.'));
    } finally {
      setSaving(false);
    }
  };
  
  const handleSchedule = (e) => {
    if (!formData.scheduledAt) {
      setError('Please select a date and time to schedule your campaign.');
      return;
    }
    
    handleSubmit(e, false);
  };
  
  if (loading) {
    return (
      <div className="email-campaign-editor loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading campaign editor...</p>
      </div>
    );
  }
  
  return (
    <div className="email-campaign-editor">
      <div className="editor-header">
        <div className="header-content">
          <h1>{isEditing ? 'Edit Email Campaign' : 'Create Email Campaign'}</h1>
          <p>{isEditing ? 'Update your email campaign details and content.' : 'Create a new email campaign to engage with your audience.'}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/email-marketing/campaigns')}
          >
            <i className="fas fa-times"></i> Cancel
          </button>
          <button 
            className="btn btn-primary"
            onClick={(e) => handleSubmit(e)}
            disabled={saving}
          >
            {saving ? (
              <><i className="fas fa-spinner fa-spin"></i> Saving...</>
            ) : (
              <><i className="fas fa-save"></i> Save as Draft</>
            )}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="stepper">
        <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
          <div className="step-number">1</div>
          <div className="step-label">Campaign Details</div>
        </div>
        <div className={`step-connector ${currentStep > 1 ? 'active' : ''}`}></div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
          <div className="step-number">2</div>
          <div className="step-label">Email Content</div>
        </div>
        <div className={`step-connector ${currentStep > 2 ? 'active' : ''}`}></div>
        <div className={`step ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}>
          <div className="step-number">3</div>
          <div className="step-label">Recipients & Settings</div>
        </div>
        <div className={`step-connector ${currentStep > 3 ? 'active' : ''}`}></div>
        <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>
          <div className="step-number">4</div>
          <div className="step-label">Review & Schedule</div>
        </div>
      </div>
      
      <div className="editor-content">
        {currentStep === 1 && (
          <div className="step-content">
            <h2>Campaign Details</h2>
            <p>Start by providing basic information about your campaign.</p>
            
            <div className="form-group">
              <label htmlFor="name">Campaign Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter a name for your campaign"
                required
              />
              <small>This name is for your reference only and won't be visible to recipients.</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Campaign Description (Optional)</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter a description for your campaign"
                rows="2"
              ></textarea>
            </div>
            
            <div className="form-group">
              <label htmlFor="providerId">Email Service Provider</label>
              <select
                id="providerId"
                name="providerId"
                value={formData.providerId}
                onChange={handleProviderChange}
                disabled={loadingProviders}
                required
              >
                <option value="">Select a provider</option>
                {providers.map(provider => (
                  <option 
                    key={provider._id} 
                    value={provider._id}
                    disabled={!provider.isVerified}
                  >
                    {provider.providerName} {!provider.isVerified && '(Not Verified)'}
                  </option>
                ))}
              </select>
              {providers.length === 0 && (
                <div className="empty-providers-message">
                  <p>{t('email:noProvidersMessage', 'You don\'t have any email service providers connected yet.')}</p>
                  <button 
                    onClick={() => navigate('/email-marketing/providers/connect')} 
                    className="btn btn-sm btn-outline-primary"
                  >
                    {t('email:connectProvider', 'Connect a Provider')}
                  </button>
                </div>
              )}
            </div>
            
            <div className="step-actions">
              <button 
                className="btn btn-primary"
                onClick={nextStep}
              >
                Next <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
        
        {currentStep === 2 && (
          <div className="step-content">
            <h2>Email Content</h2>
            <p>Create the content for your email campaign.</p>
            
            <div className="form-group">
              <label htmlFor="templateId">Email Template (Optional)</label>
              <select
                id="templateId"
                name="templateId"
                value={formData.templateId}
                onChange={handleTemplateChange}
                disabled={loadingTemplates}
              >
                <option value="">Select a template or create from scratch</option>
                {templates.map(template => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </select>
              {templates.length === 0 && (
                <div className="empty-templates-message">
                  <p>{t('email:noTemplatesMessage', 'You don\'t have any email templates yet.')}</p>
                  <button 
                    onClick={() => navigate('/email-marketing/templates/create')} 
                    className="btn btn-sm btn-outline-primary"
                  >
                    {t('email:createTemplate', 'Create a Template')}
                  </button>
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="subject">Email Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Enter subject line for your email"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="content">Email Content</label>
              <div className="email-content-editor">
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="Enter the HTML content for your email"
                  rows="10"
                  required
                ></textarea>
                <small>Enter HTML content or use a template. In a real implementation, a WYSIWYG editor would be integrated here.</small>
              </div>
            </div>
            
            <div className="test-email-section">
              <h3>Send Test Email</h3>
              <div className="test-email-form">
                <input
                  type="email"
                  name="sendTestTo"
                  value={formData.sendTestTo}
                  onChange={handleInputChange}
                  placeholder="Enter email address for test"
                />
                <button 
                  className="btn btn-outline-primary"
                  onClick={handleSendTest}
                >
                  Send Test
                </button>
              </div>
              <small>Send a test email to verify how your campaign will look to recipients.</small>
            </div>
            
            <div className="step-actions">
              <button 
                className="btn btn-outline-secondary"
                onClick={prevStep}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={nextStep}
              >
                Next <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
        
        {currentStep === 3 && (
          <div className="step-content">
            <h2>Recipients & Settings</h2>
            <p>Select your audience and configure campaign settings.</p>
            
            <div className="form-section">
              <h3>Recipient Lists</h3>
              
              {loadingLists ? (
                <div className="loading-lists">
                  <i className="fas fa-spinner fa-spin"></i> Loading lists...
                </div>
              ) : lists.length === 0 ? (
                <div className="empty-lists-message">
                  <p>No lists found for the selected provider. Please make sure your provider is properly connected and has lists available.</p>
                </div>
              ) : (
                <div className="lists-container">
                  {lists.map(list => (
                    <div 
                      key={list.id} 
                      className={`list-item ${formData.listIds.includes(list.id) ? 'selected' : ''}`}
                      onClick={() => handleListSelection(list.id)}
                    >
                      <div className="list-checkbox">
                        <input 
                          type="checkbox" 
                          checked={formData.listIds.includes(list.id)} 
                          onChange={() => {}} 
                        />
                      </div>
                      <div className="list-info">
                        <div className="list-name">{list.name}</div>
                        <div className="list-stats">
                          <span>{list.memberCount} subscribers</span>
                          <span>Created: {new Date(list.dateCreated).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="form-section">
              <h3>Sender Information</h3>
              
              <div className="form-group">
                <label htmlFor="settings.fromName">From Name</label>
                <input
                  type="text"
                  id="settings.fromName"
                  name="settings.fromName"
                  value={formData.settings.fromName}
                  onChange={handleInputChange}
                  placeholder="Enter sender name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="settings.fromEmail">From Email</label>
                <input
                  type="email"
                  id="settings.fromEmail"
                  name="settings.fromEmail"
                  value={formData.settings.fromEmail}
                  onChange={handleInputChange}
                  placeholder="Enter sender email"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="settings.replyTo">Reply-To Email (Optional)</label>
                <input
                  type="email"
                  id="settings.replyTo"
                  name="settings.replyTo"
                  value={formData.settings.replyTo}
                  onChange={handleInputChange}
                  placeholder="Enter reply-to email if different from sender"
                />
              </div>
            </div>
            
            <div className="form-section">
              <h3>Tracking Options</h3>
              
              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="settings.trackOpens"
                    checked={formData.settings.trackOpens}
                    onChange={handleInputChange}
                  />
                  Track Email Opens
                </label>
              </div>
              
              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="settings.trackClicks"
                    checked={formData.settings.trackClicks}
                    onChange={handleInputChange}
                  />
                  Track Link Clicks
                </label>
              </div>
            </div>
            
            <div className="step-actions">
              <button 
                className="btn btn-outline-secondary"
                onClick={prevStep}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={nextStep}
              >
                Next <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
        
        {currentStep === 4 && (
          <div className="step-content">
            <h2>Review & Schedule</h2>
            <p>Review your campaign details and schedule it for sending.</p>
            
            <div className="campaign-summary">
              <div className="summary-section">
                <h3>Campaign Details</h3>
                <div className="summary-row">
                  <div className="summary-label">Name:</div>
                  <div className="summary-value">{formData.name}</div>
                </div>
                {formData.description && (
                  <div className="summary-row">
                    <div className="summary-label">Description:</div>
                    <div className="summary-value">{formData.description}</div>
                  </div>
                )}
                <div className="summary-row">
                  <div className="summary-label">Provider:</div>
                  <div className="summary-value">
                    {providers.find(p => p._id === formData.providerId)?.providerName || 'Not selected'}
                  </div>
                </div>
              </div>
              
              <div className="summary-section">
                <h3>Email Content</h3>
                <div className="summary-row">
                  <div className="summary-label">Subject:</div>
                  <div className="summary-value">{formData.subject}</div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Template:</div>
                  <div className="summary-value">
                    {templates.find(t => t._id === formData.templateId)?.name || 'Custom content'}
                  </div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Content Preview:</div>
                  <div className="summary-value content-preview">
                    <button 
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => window.open(`/api/email-marketing/campaigns/preview?content=${encodeURIComponent(formData.content)}`, '_blank')}
                    >
                      <i className="fas fa-eye"></i> Preview Email
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="summary-section">
                <h3>Recipients & Settings</h3>
                <div className="summary-row">
                  <div className="summary-label">Lists:</div>
                  <div className="summary-value">
                    {formData.listIds.length > 0 ? (
                      <ul className="selected-lists">
                        {formData.listIds.map(listId => {
                          const list = lists.find(l => l.id === listId);
                          return (
                            <li key={listId}>
                              {list ? `${list.name} (${list.memberCount} subscribers)` : listId}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      'No lists selected'
                    )}
                  </div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">From:</div>
                  <div className="summary-value">
                    {formData.settings.fromName} &lt;{formData.settings.fromEmail}&gt;
                  </div>
                </div>
                {formData.settings.replyTo && (
                  <div className="summary-row">
                    <div className="summary-label">Reply-To:</div>
                    <div className="summary-value">{formData.settings.replyTo}</div>
                  </div>
                )}
                <div className="summary-row">
                  <div className="summary-label">Tracking:</div>
                  <div className="summary-value">
                    {formData.settings.trackOpens ? 'Opens, ' : ''}
                    {formData.settings.trackClicks ? 'Clicks' : ''}
                    {!formData.settings.trackOpens && !formData.settings.trackClicks && 'None'}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="schedule-section">
              <h3>Schedule Campaign</h3>
              <p>Choose when to send your campaign:</p>
              
              <div className="schedule-options">
                <div className="form-group">
                  <label htmlFor="scheduledAt">Schedule Date & Time</label>
                  <input
                    type="datetime-local"
                    id="scheduledAt"
                    name="scheduledAt"
                    value={formData.scheduledAt}
                    onChange={handleInputChange}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <small>Leave empty to save as draft without scheduling.</small>
                </div>
                
                <div className="schedule-buttons">
                  <button 
                    className="btn btn-success"
                    onClick={handleSchedule}
                    disabled={saving || !formData.scheduledAt}
                  >
                    <i className="fas fa-calendar-alt"></i> Schedule Campaign
                  </button>
                  <button 
                    className="btn btn-warning"
                    onClick={(e) => {
                      if (window.confirm('Are you sure you want to send this campaign immediately? This action cannot be undone.')) {
                        setFormData(prev => ({ ...prev, scheduledAt: new Date().toISOString() }));
                        handleSchedule(e);
                      }
                    }}
                    disabled={saving}
                  >
                    <i className="fas fa-paper-plane"></i> Send Now
                  </button>
                </div>
              </div>
            </div>
            
            <div className="step-actions">
              <button 
                className="btn btn-outline-secondary"
                onClick={prevStep}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={(e) => handleSubmit(e)}
                disabled={saving}
              >
                <i className="fas fa-save"></i> Save as Draft
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailCampaignEditor;

