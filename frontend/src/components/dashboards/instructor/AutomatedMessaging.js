import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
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
  
  
const fetchData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data
      const mockTriggers = [
        { id: 'enrollment', name: t('instructor.automated.triggers.enrollment') },
        { id: 'course_completion', name: t('instructor.automated.triggers.courseCompletion') },
        { id: 'lesson_completion', name: t('instructor.automated.triggers.lessonCompletion') },
        { id: 'quiz_completion', name: t('instructor.automated.triggers.quizCompletion') },
        { id: 'assignment_due', name: t('instructor.automated.triggers.assignmentDue') },
        { id: 'inactivity', name: t('instructor.automated.triggers.inactivity') }
      ];
      
      const mockAutomations = [
        {
          id: 'auto-1',
          name: 'Welcome Message',
          trigger: 'enrollment',
          delay: 0,
          delayUnit: 'days',
          subject: 'Welcome to the course!',
          content: 'Hello {{student_name}},\n\nWelcome to {{course_name}}! We\'re excited to have you join us on this learning journey.\n\nIn this course, you\'ll learn:\n- Key concepts and fundamentals\n- Practical applications\n- Advanced techniques\n\nIf you have any questions, feel free to reach out to your instructor.\n\nHappy learning!\n{{instructor_name}}',
          enabled: true,
          createdAt: '2025-05-10T14:30:00',
          updatedAt: '2025-05-10T14:30:00',
          stats: {
            sent: 156,
            opened: 132,
            clicked: 98
          }
        },
        {
          id: 'auto-2',
          name: 'Course Completion Congratulations',
          trigger: 'course_completion',
          delay: 0,
          delayUnit: 'days',
          subject: 'Congratulations on completing the course!',
          content: 'Dear {{student_name}},\n\nCongratulations on completing {{course_name}}! This is a significant achievement, and you should be proud of your hard work and dedication.\n\nWe hope you found the course valuable and that the knowledge you\'ve gained will help you in your future endeavors.\n\nDon\'t forget to check out our other courses that might interest you based on what you\'ve learned.\n\nBest regards,\n{{instructor_name}}',
          enabled: true,
          createdAt: '2025-05-12T10:15:00',
          updatedAt: '2025-05-12T10:15:00',
          stats: {
            sent: 78,
            opened: 65,
            clicked: 42
          }
        },
        {
          id: 'auto-3',
          name: 'Inactivity Reminder',
          trigger: 'inactivity',
          delay: 7,
          delayUnit: 'days',
          subject: 'We miss you in the course!',
          content: 'Hi {{student_name}},\n\nWe noticed that you haven\'t logged into {{course_name}} for a while. We hope everything is going well!\n\nLearning is most effective when it\'s consistent, so we encourage you to continue your journey. You\'ve already made progress, and we\'d love to see you complete the course.\n\nIf you\'re facing any challenges or have questions, please don\'t hesitate to reach out.\n\nBest regards,\n{{instructor_name}}',
          enabled: true,
          createdAt: '2025-05-15T16:45:00',
          updatedAt: '2025-05-15T16:45:00',
          stats: {
            sent: 42,
            opened: 28,
            clicked: 15
          }
        },
        {
          id: 'auto-4',
          name: 'Assignment Due Reminder',
          trigger: 'assignment_due',
          delay: 2,
          delayUnit: 'days',
          subject: 'Reminder: Assignment due soon',
          content: 'Hello {{student_name}},\n\nThis is a friendly reminder that your assignment "{{assignment_name}}" for {{course_name}} is due in 2 days.\n\nPlease make sure to submit your work through the course platform before the deadline.\n\nIf you need any assistance, don\'t hesitate to reach out.\n\nGood luck!\n{{instructor_name}}',
          enabled: false,
          createdAt: '2025-05-18T09:30:00',
          updatedAt: '2025-05-18T09:30:00',
          stats: {
            sent: 0,
            opened: 0,
            clicked: 0
          }
        }
      ];
      
      setTriggers(mockTriggers);
      setAutomations(mockAutomations);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching automated messaging data:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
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
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim() || !formData.subject.trim() || !formData.content.trim()) {
      alert(t('instructor.automated.validationError'));
      return;
    }
    
    if (selectedAutomation) {
      // Update existing automation
      const updatedAutomations = automations.map(auto => 
        auto.id === selectedAutomation.id 
          ? { 
              ...auto, 
              ...formData,
              updatedAt: new Date().toISOString()
            } 
          : auto
      );
      
      setAutomations(updatedAutomations);
      setSelectedAutomation({
        ...selectedAutomation,
        ...formData,
        updatedAt: new Date().toISOString()
      });
    } else {
      // Create new automation
      const newAutomation = {
        id: `auto-${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stats: {
          sent: 0,
          opened: 0,
          clicked: 0
        }
      };
      
      setAutomations([...automations, newAutomation]);
      setSelectedAutomation(newAutomation);
    }
    
    setIsEditing(false);
  };
  
  const handleDelete = (automationId) => {
    if (window.confirm(t('instructor.automated.confirmDelete'))) {
      const updatedAutomations = automations.filter(auto => auto.id !== automationId);
      setAutomations(updatedAutomations);
      
      if (selectedAutomation && selectedAutomation.id === automationId) {
        setSelectedAutomation(null);
        setIsEditing(false);
      }
    }
  };
  
  const handleToggleStatus = (automation) => {
    const updatedAutomations = automations.map(auto => 
      auto.id === automation.id 
        ? { ...auto, enabled: !auto.enabled, updatedAt: new Date().toISOString() } 
        : auto
    );
    
    setAutomations(updatedAutomations);
    
    if (selectedAutomation && selectedAutomation.id === automation.id) {
      setSelectedAutomation({
        ...selectedAutomation,
        enabled: !selectedAutomation.enabled,
        updatedAt: new Date().toISOString()
      });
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
