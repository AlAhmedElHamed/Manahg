import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './EmailCampaignTool.css';

const EmailCampaignTool = ({ instructorId }) => {
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    content: '',
    targetAudience: 'all',
    customAudience: [],
    scheduledDate: '',
    status: 'draft'
  });
  const [templates, setTemplates] = useState([]);
  const [audiences, setAudiences] = useState([]);
  const [stats, setStats] = useState(null);
  
  
const fetchData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data
      const mockTemplates = [
        { id: 'template-1', name: 'Course Welcome', subject: 'Welcome to the course!', content: 'Welcome to our course! We\'re excited to have you join us on this learning journey...' },
        { id: 'template-2', name: 'New Module Release', subject: 'New Module Available', content: 'We\'ve just released a new module in your course. Check it out now...' },
        { id: 'template-3', name: 'Assignment Reminder', subject: 'Assignment Due Soon', content: 'This is a friendly reminder that your assignment is due soon...' },
        { id: 'template-4', name: 'Course Completion', subject: 'Congratulations on Completing the Course!', content: 'Congratulations on completing the course! We hope you enjoyed the learning experience...' }
      ];
      
      const mockAudiences = [
        { id: 'audience-1', name: 'All Students', count: 256 },
        { id: 'audience-2', name: 'Active Students', count: 189 },
        { id: 'audience-3', name: 'Inactive Students', count: 67 },
        { id: 'audience-4', name: 'New Enrollments', count: 42 },
        { id: 'audience-5', name: 'Near Completion', count: 28 }
      ];
      
      const mockCampaigns = [
        {
          id: 'campaign-1',
          name: 'Welcome Email',
          subject: 'Welcome to JavaScript Mastery!',
          content: 'Dear student,\n\nWelcome to JavaScript Mastery! We\'re excited to have you join our course.\n\nIn this course, you\'ll learn everything from the basics to advanced concepts of JavaScript. Here\'s what you can expect in the coming weeks:\n\n- Fundamentals of JavaScript\n- Working with DOM\n- Asynchronous JavaScript\n- Modern JavaScript features\n\nIf you have any questions, feel free to reach out to your instructor.\n\nHappy learning!\nThe Course Team',
          targetAudience: 'audience-4',
          scheduledDate: '2025-05-15',
          status: 'sent',
          sentDate: '2025-05-15',
          createdAt: '2025-05-10',
          updatedAt: '2025-05-15',
          stats: {
            sent: 42,
            delivered: 42,
            opened: 38,
            clicked: 31,
            bounced: 0
          }
        },
        {
          id: 'campaign-2',
          name: 'Module 3 Release',
          subject: 'New Module Available: Asynchronous JavaScript',
          content: 'Hello,\n\nWe\'ve just released Module 3: Asynchronous JavaScript.\n\nIn this module, you\'ll learn about:\n- Promises\n- Async/Await\n- Fetch API\n- Error handling\n\nLog in to your dashboard to access the new content.\n\nBest regards,\nYour Instructor',
          targetAudience: 'audience-2',
          scheduledDate: '2025-05-20',
          status: 'scheduled',
          sentDate: null,
          createdAt: '2025-05-18',
          updatedAt: '2025-05-18',
          stats: null
        },
        {
          id: 'campaign-3',
          name: 'Assignment Reminder',
          subject: 'Reminder: JavaScript Project Due in 3 Days',
          content: 'Hi there,\n\nThis is a friendly reminder that your JavaScript project is due in 3 days.\n\nPlease make sure to submit your work through the course platform before the deadline.\n\nIf you need any assistance, don\'t hesitate to reach out.\n\nGood luck!\nYour Instructor',
          targetAudience: 'all',
          scheduledDate: '2025-05-22',
          status: 'draft',
          sentDate: null,
          createdAt: '2025-05-19',
          updatedAt: '2025-05-19',
          stats: null
        }
      ];
      
      setTemplates(mockTemplates);
      setAudiences(mockAudiences);
      setCampaigns(mockCampaigns);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching email campaign data:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchData();
  }, [instructorId, fetchData]);
  
  
  
  const handleCreateNew = () => {
    setSelectedCampaign(null);
    setFormData({
      name: '',
      subject: '',
      content: '',
      targetAudience: 'all',
      customAudience: [],
      scheduledDate: '',
      status: 'draft'
    });
    setIsEditing(true);
    setStats(null);
  };
  
  const handleEdit = (campaign) => {
    setSelectedCampaign(campaign);
    setFormData({
      name: campaign.name,
      subject: campaign.subject,
      content: campaign.content,
      targetAudience: campaign.targetAudience,
      customAudience: campaign.customAudience || [],
      scheduledDate: campaign.scheduledDate || '',
      status: campaign.status
    });
    setIsEditing(true);
    setStats(campaign.stats);
  };
  
  const handleSelect = (campaign) => {
    setSelectedCampaign(campaign);
    setIsEditing(false);
    setStats(campaign.stats);
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    if (selectedCampaign) {
      setFormData({
        name: selectedCampaign.name,
        subject: selectedCampaign.subject,
        content: selectedCampaign.content,
        targetAudience: selectedCampaign.targetAudience,
        customAudience: selectedCampaign.customAudience || [],
        scheduledDate: selectedCampaign.scheduledDate || '',
        status: selectedCampaign.status
      });
    }
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim() || !formData.subject.trim() || !formData.content.trim()) {
      alert(t('instructor.email.validationError'));
      return;
    }
    
    if (selectedCampaign) {
      // Update existing campaign
      const updatedCampaigns = campaigns.map(campaign => 
        campaign.id === selectedCampaign.id 
          ? { 
              ...campaign, 
              ...formData,
              updatedAt: new Date().toISOString().split('T')[0]
            } 
          : campaign
      );
      
      setCampaigns(updatedCampaigns);
      setSelectedCampaign({
        ...selectedCampaign,
        ...formData,
        updatedAt: new Date().toISOString().split('T')[0]
      });
    } else {
      // Create new campaign
      const newCampaign = {
        id: `campaign-${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        sentDate: null,
        stats: null
      };
      
      setCampaigns([newCampaign, ...campaigns]);
      setSelectedCampaign(newCampaign);
    }
    
    setIsEditing(false);
  };
  
  const handleDelete = (campaignId) => {
    if (window.confirm(t('instructor.email.confirmDelete'))) {
      const updatedCampaigns = campaigns.filter(campaign => campaign.id !== campaignId);
      setCampaigns(updatedCampaigns);
      
      if (selectedCampaign && selectedCampaign.id === campaignId) {
        setSelectedCampaign(null);
        setIsEditing(false);
      }
    }
  };
  
  const handleSend = (campaign) => {
    if (window.confirm(t('instructor.email.confirmSend'))) {
      const updatedCampaigns = campaigns.map(c => 
        c.id === campaign.id 
          ? { 
              ...c, 
              status: 'sent',
              sentDate: new Date().toISOString().split('T')[0],
              updatedAt: new Date().toISOString().split('T')[0],
              stats: {
                sent: getAudienceCount(c.targetAudience),
                delivered: getAudienceCount(c.targetAudience),
                opened: Math.floor(getAudienceCount(c.targetAudience) * 0.85),
                clicked: Math.floor(getAudienceCount(c.targetAudience) * 0.65),
                bounced: 0
              }
            } 
          : c
      );
      
      setCampaigns(updatedCampaigns);
      
      if (selectedCampaign && selectedCampaign.id === campaign.id) {
        const updatedCampaign = updatedCampaigns.find(c => c.id === campaign.id);
        setSelectedCampaign(updatedCampaign);
        setStats(updatedCampaign.stats);
      }
    }
  };
  
  const handleSchedule = (campaign) => {
    if (!campaign.scheduledDate) {
      alert(t('instructor.email.noScheduleDate'));
      return;
    }
    
    if (window.confirm(t('instructor.email.confirmSchedule'))) {
      const updatedCampaigns = campaigns.map(c => 
        c.id === campaign.id 
          ? { 
              ...c, 
              status: 'scheduled',
              updatedAt: new Date().toISOString().split('T')[0]
            } 
          : c
      );
      
      setCampaigns(updatedCampaigns);
      
      if (selectedCampaign && selectedCampaign.id === campaign.id) {
        setSelectedCampaign({
          ...selectedCampaign,
          status: 'scheduled',
          updatedAt: new Date().toISOString().split('T')[0]
        });
      }
    }
  };
  
  const handleApplyTemplate = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setFormData(prev => ({
        ...prev,
        subject: template.subject,
        content: template.content
      }));
    }
  };
  
  const getAudienceCount = (audienceId) => {
    if (audienceId === 'all') {
      return audiences.reduce((total, audience) => total + audience.count, 0);
    }
    
    const audience = audiences.find(a => a.id === audienceId);
    return audience ? audience.count : 0;
  };
  
  const getAudienceName = (audienceId) => {
    if (audienceId === 'all') {
      return t('instructor.email.allStudents');
    }
    
    const audience = audiences.find(a => a.id === audienceId);
    return audience ? audience.name : '';
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'sent':
        return 'status-sent';
      case 'scheduled':
        return 'status-scheduled';
      case 'draft':
        return 'status-draft';
      default:
        return '';
    }
  };
  
  const renderCampaignsList = () => {
    return (
      <div className="campaigns-list">
        {campaigns.length === 0 ? (
          <div className="empty-list-message">
            {t('instructor.email.noCampaigns')}
          </div>
        ) : (
          campaigns.map(campaign => (
            <div 
              key={campaign.id} 
              className={`campaign-item ${selectedCampaign?.id === campaign.id ? 'selected' : ''}`}
              onClick={() => handleSelect(campaign)}
            >
              <div className="campaign-header">
                <div className="campaign-name">{campaign.name}</div>
                <div className={`status-badge ${getStatusBadgeClass(campaign.status)}`}>
                  {t(`instructor.email.status.${campaign.status}`)}
                </div>
              </div>
              
              <div className="campaign-subject">
                {campaign.subject}
              </div>
              
              <div className="campaign-meta">
                <div className="audience-info">
                  <i className="fas fa-users"></i> {getAudienceName(campaign.targetAudience)}
                </div>
                
                {campaign.scheduledDate && (
                  <div className="schedule-info">
                    <i className="fas fa-calendar"></i> {formatDate(campaign.scheduledDate)}
                  </div>
                )}
              </div>
              
              {campaign.status === 'sent' && campaign.stats && (
                <div className="campaign-stats">
                  <div className="stat-item">
                    <i className="fas fa-paper-plane"></i> {campaign.stats.sent}
                  </div>
                  <div className="stat-item">
                    <i className="fas fa-envelope-open"></i> {campaign.stats.opened}
                  </div>
                  <div className="stat-item">
                    <i className="fas fa-mouse-pointer"></i> {campaign.stats.clicked}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderCampaignDetail = () => {
    if (!selectedCampaign) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📧</div>
          <h3>{t('instructor.email.selectCampaign')}</h3>
          <p>{t('instructor.email.selectCampaignDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="campaign-detail">
        <div className="detail-header">
          <h3>{selectedCampaign.name}</h3>
          <div className={`status-badge ${getStatusBadgeClass(selectedCampaign.status)}`}>
            {t(`instructor.email.status.${selectedCampaign.status}`)}
          </div>
        </div>
        
        <div className="detail-meta">
          <div className="meta-item">
            <i className="fas fa-users"></i>
            <span>{t('instructor.email.audience')}: {getAudienceName(selectedCampaign.targetAudience)} ({getAudienceCount(selectedCampaign.targetAudience)})</span>
          </div>
          {selectedCampaign.scheduledDate && (
            <div className="meta-item">
              <i className="fas fa-calendar"></i>
              <span>{t('instructor.email.scheduled')}: {formatDate(selectedCampaign.scheduledDate)}</span>
            </div>
          )}
          {selectedCampaign.sentDate && (
            <div className="meta-item">
              <i className="fas fa-paper-plane"></i>
              <span>{t('instructor.email.sent')}: {formatDate(selectedCampaign.sentDate)}</span>
            </div>
          )}
          <div className="meta-item">
            <i className="fas fa-clock"></i>
            <span>{t('instructor.email.lastUpdated')}: {formatDate(selectedCampaign.updatedAt)}</span>
          </div>
        </div>
        
        <div className="email-preview">
          <div className="email-subject">
            <strong>{t('instructor.email.subject')}:</strong> {selectedCampaign.subject}
          </div>
          <div className="email-content">
            {selectedCampaign.content.split('\n').map((line, index) => (
              <div key={index} className="content-line">
                {line || <br />}
              </div>
            ))}
          </div>
        </div>
        
        {stats && (
          <div className="email-stats">
            <h4>{t('instructor.email.campaignStats')}</h4>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.sent}</div>
                <div className="stat-label">{t('instructor.email.sent')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.delivered}</div>
                <div className="stat-label">{t('instructor.email.delivered')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.opened}</div>
                <div className="stat-label">{t('instructor.email.opened')}</div>
                <div className="stat-percentage">
                  {Math.round((stats.opened / stats.delivered) * 100)}%
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.clicked}</div>
                <div className="stat-label">{t('instructor.email.clicked')}</div>
                <div className="stat-percentage">
                  {Math.round((stats.clicked / stats.delivered) * 100)}%
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.bounced}</div>
                <div className="stat-label">{t('instructor.email.bounced')}</div>
                <div className="stat-percentage">
                  {Math.round((stats.bounced / stats.sent) * 100)}%
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="detail-actions">
          {selectedCampaign.status === 'draft' && (
            <>
              <button 
                className="edit-btn"
                onClick={() => handleEdit(selectedCampaign)}
              >
                <i className="fas fa-edit"></i> {t('instructor.email.edit')}
              </button>
              <button 
                className="send-btn"
                onClick={() => handleSend(selectedCampaign)}
              >
                <i className="fas fa-paper-plane"></i> {t('instructor.email.sendNow')}
              </button>
              <button 
                className="schedule-btn"
                onClick={() => handleSchedule(selectedCampaign)}
                disabled={!selectedCampaign.scheduledDate}
              >
                <i className="fas fa-calendar"></i> {t('instructor.email.schedule')}
              </button>
            </>
          )}
          
          {selectedCampaign.status === 'scheduled' && (
            <>
              <button 
                className="edit-btn"
                onClick={() => handleEdit(selectedCampaign)}
              >
                <i className="fas fa-edit"></i> {t('instructor.email.edit')}
              </button>
              <button 
                className="send-btn"
                onClick={() => handleSend(selectedCampaign)}
              >
                <i className="fas fa-paper-plane"></i> {t('instructor.email.sendNow')}
              </button>
            </>
          )}
          
          <button 
            className="delete-btn"
            onClick={() => handleDelete(selectedCampaign.id)}
          >
            <i className="fas fa-trash"></i> {t('instructor.email.delete')}
          </button>
        </div>
      </div>
    );
  };
  
  const renderCampaignForm = () => {
    return (
      <div className="campaign-form">
        <div className="form-header">
          <h3>
            {selectedCampaign 
              ? t('instructor.email.editCampaign') 
              : t('instructor.email.createCampaign')}
          </h3>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">{t('instructor.email.campaignName')}</label>
            <input 
              type="text" 
              id="name" 
              name="name" 
              value={formData.name} 
              onChange={handleInputChange}
              placeholder={t('instructor.email.campaignNamePlaceholder')}
              required
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="targetAudience">{t('instructor.email.targetAudience')}</label>
              <select 
                id="targetAudience" 
                name="targetAudience" 
                value={formData.targetAudience} 
                onChange={handleInputChange}
              >
                <option value="all">{t('instructor.email.allStudents')} ({getAudienceCount('all')})</option>
                {audiences.map(audience => (
                  <option key={audience.id} value={audience.id}>
                    {audience.name} ({audience.count})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="scheduledDate">{t('instructor.email.scheduledDate')}</label>
              <input 
                type="date" 
                id="scheduledDate" 
                name="scheduledDate" 
                value={formData.scheduledDate} 
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="template">{t('instructor.email.useTemplate')}</label>
            <select 
              id="template" 
              onChange={(e) => handleApplyTemplate(e.target.value)}
              defaultValue=""
            >
              <option value="" disabled>{t('instructor.email.selectTemplate')}</option>
              {templates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="subject">{t('instructor.email.subject')}</label>
            <input 
              type="text" 
              id="subject" 
              name="subject" 
              value={formData.subject} 
              onChange={handleInputChange}
              placeholder={t('instructor.email.subjectPlaceholder')}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="content">{t('instructor.email.content')}</label>
            <textarea 
              id="content" 
              name="content" 
              value={formData.content} 
              onChange={handleInputChange}
              placeholder={t('instructor.email.contentPlaceholder')}
              rows="10"
              required
            ></textarea>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn"
              onClick={handleCancel}
            >
              {t('instructor.email.cancel')}
            </button>
            <button 
              type="submit" 
              className="save-btn"
            >
              {t('instructor.email.save')}
            </button>
          </div>
        </form>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="campaigns-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.email.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="email-campaign-tool">
      <div className="campaigns-header">
        <h3>{t('instructor.email.title')}</h3>
        <button 
          className="new-campaign-btn"
          onClick={handleCreateNew}
        >
          <i className="fas fa-plus"></i> {t('instructor.email.createNew')}
        </button>
      </div>
      
      <div className="campaigns-grid">
        <div className="campaigns-sidebar">
          {renderCampaignsList()}
        </div>
        <div className="campaigns-detail">
          {isEditing ? renderCampaignForm() : renderCampaignDetail()}
        </div>
      </div>
    </div>
  );
};

export default EmailCampaignTool;
