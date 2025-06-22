import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import communicationService from '../../../services/communicationService';
import './AutomatedMessaging.css';
 


const AutomatedMessaging = ({ instructorId }) => {
  const [automations, setAutomations] = useState([]);
  const [selectedAutomation, setSelectedAutomation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    trigger: 'enrollment',
    delay: 0,
    delayUnit: 'days',
    subject: '',
    content: '',
    enabled: true
  });
  const [triggers, setTriggers] = useState([]);
  
  
const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch automated messages from backend
      const automationsData = await communicationService.getAutomatedMessages(instructorId);
      
      setAutomations(automationsData.automations || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching automated messaging data:', error);
      setLoading(false);
    }
  }, [instructorId]);\n\nconst { t } = useTranslation('courses');
  
  useEffect(() => {
    fetchData();
  }, [instructorId, fetchData]);
  
  
  
  const handleCreateNew = () => {
    setSelectedAutomation(null);
    setFormData({
      name: '',
      trigger: 'enrollment',
      delay: 0,
      delayUnit: 'days',
      subject: '',
      content: '',
      enabled: true
    });
    setIsEditing(true);
  };
  
  const handleEdit = (automation) => {
    setSelectedAutomation(automation);
    setFormData({
      name: automation.name,
      trigger: automation.trigger,
      delay: automation.delay,
      delayUnit: automation.delayUnit,
      subject: automation.subject,
      content: automation.content,
      enabled: automation.enabled
    });
    setIsEditing(true);
  };
  
  const handleSelect = (automation) => {
    setSelectedAutomation(automation);
    setIsEditing(false);
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    const numValue = parseInt(value, 10);
    
    if (!isNaN(numValue) && numValue >= 0) {
      setFormData(prev => ({ ...prev, [name]: numValue }));
    }
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    if (selectedAutomation) {
      setFormData({
        name: selectedAutomation.name,
        trigger: selectedAutomation.trigger,
        delay: selectedAutomation.delay,
        delayUnit: selectedAutomation.delayUnit,
        subject: selectedAutomation.subject,
        content: selectedAutomation.content,
        enabled: selectedAutomation.enabled
      });
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim() || !formData.subject.trim() || !formData.content.trim()) {
      alert(t('instructor.automated.validationError'));
      return;
    }
    
    try {
      if (selectedAutomation) {
        // Update existing automation
        const updatedAutomation = await communicationService.updateAutomatedMessage(
          instructorId,
          selectedAutomation.id,
          formData
        );
        
        const updatedAutomations = automations.map(auto => 
          auto.id === selectedAutomation.id ? updatedAutomation : auto
        );
        
        setAutomations(updatedAutomations);
        setSelectedAutomation(updatedAutomation);
      } else {
        // Create new automation
        const newAutomation = await communicationService.createAutomatedMessage(
          instructorId,
          formData
        );
        
        setAutomations([...automations, newAutomation]);
        setSelectedAutomation(newAutomation);
      }
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving automated message:', error);
      alert(t('instructor.automated.saveError'));
    }
  };
  
  const handleDelete = async (automationId) => {
    if (window.confirm(t('instructor.automated.confirmDelete'))) {
      try {
        await communicationService.deleteAutomatedMessage(instructorId, automationId);
        
        const updatedAutomations = automations.filter(auto => auto.id !== automationId);
        setAutomations(updatedAutomations);
        
        if (selectedAutomation && selectedAutomation.id === automationId) {
          setSelectedAutomation(null);
          setIsEditing(false);
        }
      } catch (error) {
        console.error('Error deleting automated message:', error);
        alert(t('instructor.automated.deleteError'));
      }
    }
  };
  
  const handleToggleStatus = async (automation) => {
    try {
      const updatedAutomation = await communicationService.toggleAutomatedMessage(
        instructorId,
        automation.id,
        !automation.enabled
      );
      
      const updatedAutomations = automations.map(auto => 
        auto.id === automation.id ? updatedAutomation : auto
      );
      
      setAutomations(updatedAutomations);
      
      if (selectedAutomation && selectedAutomation.id === automation.id) {
        setSelectedAutomation(updatedAutomation);
      }
    } catch (error) {
      console.error('Error toggling automated message:', error);
      alert(t('instructor.automated.toggleError'));
    }
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const getTriggerName = (triggerId) => {
    const trigger = triggers.find(t => t.id === triggerId);
    return trigger ? trigger.name : triggerId;
  };
  
  const getDelayText = (delay, unit) => {
    if (delay === 0) {
      return t('instructor.automated.immediately');
    }
    
    return `${delay} ${unit === 'hours' 
      ? t('instructor.automated.hoursAfter') 
      : t('instructor.automated.daysAfter')}`;
  };
  
  const renderAutomationsList = () => {
    return (
      <div className="automations-list">
        {automations.length === 0 ? (
          <div className="empty-list-message">
            {t('instructor.automated.noAutomations')}
          </div>
        ) : (
          automations.map(automation => (
            <div 
              key={automation.id} 
              className={`automation-item ${selectedAutomation?.id === automation.id ? 'selected' : ''} ${!automation.enabled ? 'disabled' : ''}`}
              onClick={() => handleSelect(automation)}
            >
              <div className="automation-header">
                <div className="automation-name">{automation.name}</div>
                <div className={`status-indicator ${automation.enabled ? 'active' : 'inactive'}`}>
                  {automation.enabled 
                    ? t('instructor.automated.active') 
                    : t('instructor.automated.inactive')}
                </div>
              </div>
              
              <div className="automation-trigger">
                <i className="fas fa-bolt"></i> {getTriggerName(automation.trigger)}
                {automation.delay > 0 && (
                  <span className="delay-text">
                    {' • '}{getDelayText(automation.delay, automation.delayUnit)}
                  </span>
                )}
              </div>
              
              <div className="automation-subject">
                {automation.subject}
              </div>
              
              <div className="automation-stats">
                <div className="stat-item">
                  <i className="fas fa-paper-plane"></i> {automation.stats.sent}
                </div>
                <div className="stat-item">
                  <i className="fas fa-envelope-open"></i> {automation.stats.opened}
                </div>
                <div className="stat-item">
                  <i className="fas fa-mouse-pointer"></i> {automation.stats.clicked}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderAutomationDetail = () => {
    if (!selectedAutomation) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🤖</div>
          <h3>{t('instructor.automated.selectAutomation')}</h3>
          <p>{t('instructor.automated.selectAutomationDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="automation-detail">
        <div className="detail-header">
          <div className="header-content">
            <h3>{selectedAutomation.name}</h3>
            <div className={`status-badge ${selectedAutomation.enabled ? 'active' : 'inactive'}`}>
              {selectedAutomation.enabled 
                ? t('instructor.automated.active') 
                : t('instructor.automated.inactive')}
            </div>
          </div>
          
          <div className="header-actions">
            <button 
              className={`toggle-btn ${selectedAutomation.enabled ? 'active' : 'inactive'}`}
              onClick={() => handleToggleStatus(selectedAutomation)}
            >
              {selectedAutomation.enabled 
                ? t('instructor.automated.deactivate') 
                : t('instructor.automated.activate')}
            </button>
            <button 
              className="edit-btn"
              onClick={() => handleEdit(selectedAutomation)}
            >
              <i className="fas fa-edit"></i> {t('instructor.automated.edit')}
            </button>
            <button 
              className="delete-btn"
              onClick={() => handleDelete(selectedAutomation.id)}
            >
              <i className="fas fa-trash"></i> {t('instructor.automated.delete')}
            </button>
          </div>
        </div>
        
        <div className="detail-meta">
          <div className="meta-item">
            <i className="fas fa-bolt"></i>
            <span>{t('instructor.automated.trigger')}: {getTriggerName(selectedAutomation.trigger)}</span>
          </div>
          {selectedAutomation.delay > 0 && (
            <div className="meta-item">
              <i className="fas fa-clock"></i>
              <span>{t('instructor.automated.delay')}: {getDelayText(selectedAutomation.delay, selectedAutomation.delayUnit)}</span>
            </div>
          )}
          <div className="meta-item">
            <i className="fas fa-calendar"></i>
            <span>{t('instructor.automated.created')}: {formatDate(selectedAutomation.createdAt)}</span>
          </div>
          <div className="meta-item">
            <i className="fas fa-edit"></i>
            <span>{t('instructor.automated.updated')}: {formatDate(selectedAutomation.updatedAt)}</span>
          </div>
        </div>
        
        <div className="message-preview">
          <div className="message-subject">
            <strong>{t('instructor.automated.subject')}:</strong> {selectedAutomation.subject}
          </div>
          <div className="message-content">
            {selectedAutomation.content.split('\n').map((line, index) => (
              <div key={index} className="content-line">
                {line || <br />}
              </div>
            ))}
          </div>
        </div>
        
        <div className="automation-stats-detail">
          <h4>{t('instructor.automated.performanceStats')}</h4>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{selectedAutomation.stats.sent}</div>
              <div className="stat-label">{t('instructor.automated.sent')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{selectedAutomation.stats.opened}</div>
              <div className="stat-label">{t('instructor.automated.opened')}</div>
              <div className="stat-percentage">
                {selectedAutomation.stats.sent > 0 
                  ? Math.round((selectedAutomation.stats.opened / selectedAutomation.stats.sent) * 100)
                  : 0}%
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{selectedAutomation.stats.clicked}</div>
              <div className="stat-label">{t('instructor.automated.clicked')}</div>
              <div className="stat-percentage">
                {selectedAutomation.stats.sent > 0 
                  ? Math.round((selectedAutomation.stats.clicked / selectedAutomation.stats.sent) * 100)
                  : 0}%
              </div>
            </div>
          </div>
        </div>
        
        <div className="placeholders-section">
          <h4>{t('instructor.automated.availablePlaceholders')}</h4>
          <div className="placeholders-grid">
            <div className="placeholder-item">
              <code>{'{{student_name}}'}</code>
              <span>{t('instructor.automated.placeholders.studentName')}</span>
            </div>
            <div className="placeholder-item">
              <code>{'{{course_name}}'}</code>
              <span>{t('instructor.automated.placeholders.courseName')}</span>
            </div>
            <div className="placeholder-item">
              <code>{'{{instructor_name}}'}</code>
              <span>{t('instructor.automated.placeholders.instructorName')}</span>
            </div>
            <div className="placeholder-item">
              <code>{'{{assignment_name}}'}</code>
              <span>{t('instructor.automated.placeholders.assignmentName')}</span>
            </div>
            <div className="placeholder-item">
              <code>{'{{lesson_name}}'}</code>
              <span>{t('instructor.automated.placeholders.lessonName')}</span>
            </div>
            <div className="placeholder-item">
              <code>{'{{quiz_name}}'}</code>
              <span>{t('instructor.automated.placeholders.quizName')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const renderAutomationForm = () => {
    return (
      <div className="automation-form">
        <div className="form-header">
          <h3>
            {selectedAutomation 
              ? t('instructor.automated.editAutomation') 
              : t('instructor.automated.createAutomation')}
          </h3>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">{t('instructor.automated.name')}</label>
            <input 
              type="text" 
              id="name" 
              name="name" 
              value={formData.name} 
              onChange={handleInputChange}
              placeholder={t('instructor.automated.namePlaceholder')}
              required
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="trigger">{t('instructor.automated.trigger')}</label>
              <select 
                id="trigger" 
                name="trigger" 
                value={formData.trigger} 
                onChange={handleInputChange}
              >
                {triggers.map(trigger => (
                  <option key={trigger.id} value={trigger.id}>
                    {trigger.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="enabled">{t('instructor.automated.status')}</label>
              <div className="toggle-switch">
                <input 
                  type="checkbox" 
                  id="enabled" 
                  name="enabled" 
                  checked={formData.enabled}
                  onChange={handleInputChange}
                />
                <label htmlFor="enabled" className="toggle-label">
                  <span className="toggle-inner"></span>
                  <span className="toggle-switch"></span>
                </label>
                <span className="toggle-text">
                  {formData.enabled 
                    ? t('instructor.automated.active') 
                    : t('instructor.automated.inactive')}
                </span>
              </div>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="delay">{t('instructor.automated.delay')}</label>
              <div className="delay-inputs">
                <input 
                  type="number" 
                  id="delay" 
                  name="delay" 
                  value={formData.delay} 
                  onChange={handleNumberChange}
                  min="0"
                />
                <select 
                  id="delayUnit" 
                  name="delayUnit" 
                  value={formData.delayUnit} 
                  onChange={handleInputChange}
                >
                  <option value="hours">{t('instructor.automated.hours')}</option>
                  <option value="days">{t('instructor.automated.days')}</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="subject">{t('instructor.automated.subject')}</label>
            <input 
              type="text" 
              id="subject" 
              name="subject" 
              value={formData.subject} 
              onChange={handleInputChange}
              placeholder={t('instructor.automated.subjectPlaceholder')}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="content">{t('instructor.automated.content')}</label>
            <textarea 
              id="content" 
              name="content" 
              value={formData.content} 
              onChange={handleInputChange}
              placeholder={t('instructor.automated.contentPlaceholder')}
              rows="10"
              required
            ></textarea>
          </div>
          
          <div className="placeholders-hint">
            <h4>{t('instructor.automated.availablePlaceholders')}</h4>
            <div className="placeholders-grid">
              <div className="placeholder-item">
                <code>{'{{student_name}}'}</code>
              </div>
              <div className="placeholder-item">
                <code>{'{{course_name}}'}</code>
              </div>
              <div className="placeholder-item">
                <code>{'{{instructor_name}}'}</code>
              </div>
              <div className="placeholder-item">
                <code>{'{{assignment_name}}'}</code>
              </div>
              <div className="placeholder-item">
                <code>{'{{lesson_name}}'}</code>
              </div>
              <div className="placeholder-item">
                <code>{'{{quiz_name}}'}</code>
              </div>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn"
              onClick={handleCancel}
            >
              {t('instructor.automated.cancel')}
            </button>
            <button 
              type="submit" 
              className="save-btn"
            >
              {t('instructor.automated.save')}
            </button>
          </div>
        </form>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="automated-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.automated.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="automated-messaging">
      <div className="automated-header">
        <h3>{t('instructor.automated.title')}</h3>
        <button 
          className="new-automation-btn"
          onClick={handleCreateNew}
        >
          <i className="fas fa-plus"></i> {t('instructor.automated.createNew')}
        </button>
      </div>
      
      <div className="automated-grid">
        <div className="automated-sidebar">
          {renderAutomationsList()}
        </div>
        <div className="automated-detail">
          {isEditing ? renderAutomationForm() : renderAutomationDetail()}
        </div>
      </div>
    </div>
  );
};

export default AutomatedMessaging;

