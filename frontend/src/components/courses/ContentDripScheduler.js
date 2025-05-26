import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import DripRuleForm from './DripRuleForm';
import DripRuleList from './DripRuleList';
import './ContentDripScheduler.css';

/**
 * Content Drip Scheduler Component
 * 
 * Allows instructors to set up flexible scheduling options for course content
 * including time-based, sequential, and completion-based dripping.
 */
const ContentDripScheduler = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [showAddRule, setShowAddRule] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [notificationTemplates, setNotificationTemplates] = useState([]);

  // Fetch drip schedule and course data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch drip schedule
        const scheduleRes = await axios.get(`/api/content-dripping/courses/${courseId}/schedule`);
        setSchedule(scheduleRes.data);
        
        // Fetch course data (modules, lessons, and quizzes)
        const courseRes = await axios.get(`/api/courses/${courseId}/structure`);
        setCourseData(courseRes.data);
        
        // Fetch notification templates
        const templatesRes = await axios.get('/api/notification-templates?type=content-drip');
        setNotificationTemplates(templatesRes.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching drip schedule:', err);
        setError('Failed to load drip schedule. Please try again.');
        setLoading(false);
      }
    };
    
    fetchData();
  }, [courseId]);

  // Update global drip settings
  const updateGlobalSettings = async (settings) => {
    try {
      setLoading(true);
      
      const updatedSchedule = {
        ...schedule,
        ...settings
      };
      
      const res = await axios.post(`/api/content-dripping/courses/${courseId}/schedule`, updatedSchedule);
      setSchedule(res.data);
      toast.success('Global drip settings updated successfully');
      
      setLoading(false);
    } catch (err) {
      console.error('Error updating global settings:', err);
      setError('Failed to update settings. Please try again.');
      toast.error('Failed to update settings');
      setLoading(false);
    }
  };

  // Add a new drip rule
  const addRule = async (rule) => {
    try {
      setLoading(true);
      
      const res = await axios.post(`/api/content-dripping/courses/${courseId}/rules`, rule);
      setSchedule(res.data);
      setShowAddRule(false);
      toast.success(`Rule added for ${rule.contentName}`);
      
      setLoading(false);
    } catch (err) {
      console.error('Error adding drip rule:', err);
      setError('Failed to add rule. Please try again.');
      toast.error('Failed to add rule');
      setLoading(false);
    }
  };

  // Update an existing drip rule
  const updateRule = async (ruleId, rule) => {
    try {
      setLoading(true);
      
      const res = await axios.put(`/api/content-dripping/courses/${courseId}/rules/${ruleId}`, rule);
      setSchedule(res.data);
      setEditingRule(null);
      toast.success(`Rule updated for ${rule.contentName}`);
      
      setLoading(false);
    } catch (err) {
      console.error('Error updating drip rule:', err);
      setError('Failed to update rule. Please try again.');
      toast.error('Failed to update rule');
      setLoading(false);
    }
  };

  // Delete a drip rule
  const deleteRule = async (ruleId) => {
    try {
      setLoading(true);
      
      // Find the rule name before deleting
      const ruleName = schedule.rules.find(r => r._id === ruleId)?.contentName || 'Rule';
      
      const res = await axios.delete(`/api/content-dripping/courses/${courseId}/rules/${ruleId}`);
      setSchedule(res.data);
      toast.success(`${ruleName} rule deleted successfully`);
      
      setLoading(false);
    } catch (err) {
      console.error('Error deleting drip rule:', err);
      setError('Failed to delete rule. Please try again.');
      toast.error('Failed to delete rule');
      setLoading(false);
    }
  };

  // Process content dripping manually
  const processContentDripping = async () => {
    try {
      setLoading(true);
      
      const res = await axios.post(`/api/content-dripping/courses/${courseId}/process`);
      toast.success(`Content dripping processed. Released ${res.data.released} items.`);
      
      // Refresh the schedule to get the latest drip history
      const scheduleRes = await axios.get(`/api/content-dripping/courses/${courseId}/schedule`);
      setSchedule(scheduleRes.data);
      
      setLoading(false);
    } catch (err) {
      console.error('Error processing content dripping:', err);
      setError('Failed to process content dripping. Please try again.');
      toast.error('Failed to process content dripping');
      setLoading(false);
    }
  };
  
  // Handle rule submission (add or update)
  const handleRuleSubmit = (rule) => {
    if (editingRule) {
      updateRule(editingRule._id, rule);
    } else {
      addRule(rule);
    }
  };
  
  // Handle rule edit
  const handleEditRule = (rule) => {
    setEditingRule(rule);
    setShowAddRule(true);
  };
  
  // Navigate back to course management
  const navigateBack = () => {
    navigate(`/instructor/courses/${courseId}`);
  };

  // Render loading state
  if (loading && !schedule) {
    return (
      <div className="content-drip-scheduler loading">
        <div className="spinner"></div>
        <p>Loading content drip scheduler...</p>
      </div>
    );
  }

  // Render error state
  if (error && !schedule) {
    return (
      <div className="content-drip-scheduler error">
        <p className="error-message">{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="content-drip-scheduler">
      <div className="scheduler-header">
        <h2>Content Drip Scheduler</h2>
        <p className="scheduler-description">
          Control when your course content becomes available to students with flexible scheduling options.
        </p>
      </div>
      
      <div className="scheduler-navigation">
        <button className="back-button" onClick={navigateBack}>
          &larr; Back to Course
        </button>
      </div>
      
      {/* Global Settings */}
      <div className="global-settings">
        <h3>Global Settings</h3>
        <div className="settings-form">
          <div className="form-group">
            <label htmlFor="enabled">Enable Content Dripping</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="enabled"
                checked={schedule?.enabled || false}
                onChange={(e) => updateGlobalSettings({ enabled: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </div>
            <p className="setting-description">
              When enabled, course content will be released according to the schedule you define.
            </p>
          </div>
          
          <div className="form-group">
            <label htmlFor="defaultReleaseType">Default Release Type</label>
            <select
              id="defaultReleaseType"
              value={schedule?.defaultReleaseType || 'enrollment'}
              onChange={(e) => updateGlobalSettings({ defaultReleaseType: e.target.value })}
              disabled={!schedule?.enabled}
            >
              <option value="enrollment">Based on Enrollment Date</option>
              <option value="fixed-date">Fixed Date</option>
              <option value="sequential">Sequential (After Previous Content)</option>
              <option value="day-of-week">Specific Day of Week</option>
              <option value="completion">After Completing Other Content</option>
            </select>
            <p className="setting-description">
              This will be the default release method for content without specific rules.
            </p>
          </div>
          
          {schedule?.defaultReleaseType === 'sequential' && (
            <div className="form-group">
              <label htmlFor="defaultSequentialDelay">Default Days Between Content</label>
              <input
                type="number"
                id="defaultSequentialDelay"
                min="1"
                value={schedule?.defaultSequentialDelay || 7}
                onChange={(e) => updateGlobalSettings({ defaultSequentialDelay: parseInt(e.target.value) })}
                disabled={!schedule?.enabled}
              />
            </div>
          )}
        </div>
      </div>
      
      {/* Notification Settings */}
      <div className="notification-settings">
        <h3>Notification Settings</h3>
        <div className="settings-form">
          <div className="form-group">
            <label>Notification Channels</label>
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={schedule?.notificationChannels?.email || false}
                  onChange={(e) => updateGlobalSettings({
                    notificationChannels: {
                      ...schedule?.notificationChannels,
                      email: e.target.checked
                    }
                  })}
                  disabled={!schedule?.enabled}
                />
                Email
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={schedule?.notificationChannels?.inApp || false}
                  onChange={(e) => updateGlobalSettings({
                    notificationChannels: {
                      ...schedule?.notificationChannels,
                      inApp: e.target.checked
                    }
                  })}
                  disabled={!schedule?.enabled}
                />
                In-App
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={schedule?.notificationChannels?.sms || false}
                  onChange={(e) => updateGlobalSettings({
                    notificationChannels: {
                      ...schedule?.notificationChannels,
                      sms: e.target.checked
                    }
                  })}
                  disabled={!schedule?.enabled}
                />
                SMS
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={schedule?.notificationChannels?.push || false}
                  onChange={(e) => updateGlobalSettings({
                    notificationChannels: {
                      ...schedule?.notificationChannels,
                      push: e.target.checked
                    }
                  })}
                  disabled={!schedule?.enabled}
                />
                Push
              </label>
            </div>
          </div>
        </div>
      </div>
      
      {/* Notification Settings */}
      <div className="notification-settings">
        <h3>Notification Settings</h3>
        <div className="settings-form">
          <div className="form-group">
            <label htmlFor="notifyOnRelease">Send Notifications on Content Release</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="notifyOnRelease"
                checked={schedule?.notifyOnRelease || false}
                onChange={(e) => updateGlobalSettings({ notifyOnRelease: e.target.checked })}
                disabled={!schedule?.enabled}
              />
              <span className="toggle-slider"></span>
            </div>
            <p className="setting-description">
              When enabled, students will receive notifications when new content becomes available.
            </p>
          </div>
          
          {schedule?.notifyOnRelease && (
            <div className="form-group">
              <label htmlFor="defaultNotificationTemplate">Default Notification Template</label>
              <select
                id="defaultNotificationTemplate"
                value={schedule?.defaultNotificationTemplate || ''}
                onChange={(e) => updateGlobalSettings({ defaultNotificationTemplate: e.target.value })}
                disabled={!schedule?.enabled}
              >
                <option value="">-- Select Template --</option>
                {notificationTemplates.map(template => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </select>
              <p className="setting-description">
                Select a template for content release notifications.
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Drip Rules */}
      <div className="drip-rules">
        <div className="rules-header">
        <h3>Content Release Rules</h3>
        <button
          className="add-rule-button"
          onClick={() => setShowAddRule(true)}
          disabled={!schedule?.enabled || showAddRule}
        >
          Add New Rule
        </button>
      </div>
      
      {showAddRule && (
        <DripRuleForm
          courseData={courseData}
          defaultReleaseType={schedule?.defaultReleaseType}
          onSubmit={handleRuleSubmit}
          onCancel={() => {
            setShowAddRule(false);
            setEditingRule(null);
          }}
          isEditing={!!editingRule}
        />
      )}
      
      <DripRuleList
        rules={schedule?.rules || []}
        courseData={courseData}
        onEdit={handleEditRule}
        onDelete={deleteRule}
      />
      </div>
      
      {/* Drip History */}
      {schedule?.dripHistory?.length > 0 && (
      <div className="drip-history">
        <h3>Recent Content Releases</h3>
        <div className="history-list">
          {schedule.dripHistory.slice(0, 5).map((historyItem, index) => (
            <div className="history-item" key={index}>
              <div className="history-icon">
                <i className="fas fa-unlock"></i>
              </div>
              <div className="history-content">
                <div className="history-title">{historyItem.contentName}</div>
                <div className="history-details">
                  Released for {historyItem.studentCount} student(s) on {new Date(historyItem.releaseDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
    
    {/* Scheduler Actions */}
    {schedule?.enabled && (
      <div className="scheduler-actions">
        <button
          className="process-button"
          onClick={processContentDripping}
          disabled={loading}
        >
          Process Content Dripping Now
        </button>
        <p className="action-description">
          Content is automatically processed daily, but you can manually trigger it now.
        </p>
      </div>
    )}
  </div>
  );
};

export default ContentDripScheduler;
