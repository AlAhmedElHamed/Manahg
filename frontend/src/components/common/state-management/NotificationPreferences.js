import React, {useState, useEffect, useCallback} from 'react';
import { useDashboardState, dashboardActions } from '../../../contexts/DashboardStateContext';
import { FaBell, FaEnvelope, FaMobile, FaDesktop, FaSave, FaUndo } from 'react-icons/fa';
import './NotificationPreferences.css';

const NotificationPreferences = ({ onClose }) => {
  const { state, dispatch } = useDashboardState();
  const [preferences, setPreferences] = useState({
    channels: {
      inApp: true,
      email: true,
      sms: false,
      push: true
    },
    categories: {
      system: true,
      security: true,
      account: true,
      content: true,
      marketing: false,
      activity: true
    },
    frequency: {
      realTime: true,
      daily: false,
      weekly: false,
      never: false
    },
    grouping: {
      byType: true,
      byPriority: false,
      byTime: false
    },
    doNotDisturb: {
      enabled: false,
      startTime: '22:00',
      endTime: '08:00'
    }
  });
  
  
const loadPreferences = useCallback(() => { {
      try {
        const savedPreferences = localStorage.getItem('notificationPreferences');
        
        if (savedPreferences) {
          setPreferences(JSON.parse(savedPreferences));
        }
      } catch (error) {
        console.error('Error loading notification preferences:', error);
      }
    }, []);// Load saved preferences on mount
  useEffect(() => {
    
    
    loadPreferences();
  }, []);
  
  // Handle preference change
  const handlePreferenceChange = (category, key, value) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };
  
  // Handle frequency change (radio buttons)
  const handleFrequencyChange = (value) => {
    const updatedFrequency = {
      realTime: false,
      daily: false,
      weekly: false,
      never: false
    };
    
    updatedFrequency[value] = true;
    
    setPreferences(prev => ({
      ...prev,
      frequency: updatedFrequency
    }));
  };
  
  // Handle grouping change (radio buttons)
  const handleGroupingChange = (value) => {
    const updatedGrouping = {
      byType: false,
      byPriority: false,
      byTime: false
    };
    
    updatedGrouping[value] = true;
    
    setPreferences(prev => ({
      ...prev,
      grouping: updatedGrouping
    }));
  };
  
  // Save preferences
  const savePreferences = () => {
    try {
      localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
      
      // Update notification settings in state
      dispatch(dashboardActions.updateNotificationSettings(preferences));
      
      // Close preferences panel
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error saving notification preferences:', error);
    }
  };
  
  // Reset preferences to defaults
  const resetPreferences = () => {
    setPreferences({
      channels: {
        inApp: true,
        email: true,
        sms: false,
        push: true
      },
      categories: {
        system: true,
        security: true,
        account: true,
        content: true,
        marketing: false,
        activity: true
      },
      frequency: {
        realTime: true,
        daily: false,
        weekly: false,
        never: false
      },
      grouping: {
        byType: true,
        byPriority: false,
        byTime: false
      },
      doNotDisturb: {
        enabled: false,
        startTime: '22:00',
        endTime: '08:00'
      }
    });
  };
  
  return (
    <div className="notification-preferences">
      <div className="preferences-header">
        <h3>Notification Preferences</h3>
        <button onClick={onClose} className="close-button">×</button>
      </div>
      
      <div className="preferences-content">
        <div className="preference-section">
          <h4>Notification Channels</h4>
          <div className="preference-options">
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.channels.inApp}
                onChange={(e) => handlePreferenceChange('channels', 'inApp', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <div className="option-label">
                <FaDesktop />
                <span>In-App Notifications</span>
              </div>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.channels.email}
                onChange={(e) => handlePreferenceChange('channels', 'email', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <div className="option-label">
                <FaEnvelope />
                <span>Email Notifications</span>
              </div>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.channels.sms}
                onChange={(e) => handlePreferenceChange('channels', 'sms', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <div className="option-label">
                <FaMobile />
                <span>SMS Notifications</span>
              </div>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.channels.push}
                onChange={(e) => handlePreferenceChange('channels', 'push', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <div className="option-label">
                <FaBell />
                <span>Push Notifications</span>
              </div>
            </label>
          </div>
        </div>
        
        <div className="preference-section">
          <h4>Notification Categories</h4>
          <div className="preference-options">
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.categories.system}
                onChange={(e) => handlePreferenceChange('categories', 'system', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>System Updates</span>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.categories.security}
                onChange={(e) => handlePreferenceChange('categories', 'security', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>Security Alerts</span>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.categories.account}
                onChange={(e) => handlePreferenceChange('categories', 'account', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>Account Updates</span>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.categories.content}
                onChange={(e) => handlePreferenceChange('categories', 'content', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>Content Updates</span>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.categories.marketing}
                onChange={(e) => handlePreferenceChange('categories', 'marketing', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>Marketing & Promotions</span>
            </label>
            
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.categories.activity}
                onChange={(e) => handlePreferenceChange('categories', 'activity', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>Activity Notifications</span>
            </label>
          </div>
        </div>
        
        <div className="preference-section">
          <h4>Notification Frequency</h4>
          <div className="preference-options radio-options">
            <label className="radio-option">
              <input
                type="radio"
                name="frequency"
                checked={preferences.frequency.realTime}
                onChange={() => handleFrequencyChange('realTime')}
              />
              <span>Real-time</span>
            </label>
            
            <label className="radio-option">
              <input
                type="radio"
                name="frequency"
                checked={preferences.frequency.daily}
                onChange={() => handleFrequencyChange('daily')}
              />
              <span>Daily digest</span>
            </label>
            
            <label className="radio-option">
              <input
                type="radio"
                name="frequency"
                checked={preferences.frequency.weekly}
                onChange={() => handleFrequencyChange('weekly')}
              />
              <span>Weekly digest</span>
            </label>
            
            <label className="radio-option">
              <input
                type="radio"
                name="frequency"
                checked={preferences.frequency.never}
                onChange={() => handleFrequencyChange('never')}
              />
              <span>Never</span>
            </label>
          </div>
        </div>
        
        <div className="preference-section">
          <h4>Notification Grouping</h4>
          <div className="preference-options radio-options">
            <label className="radio-option">
              <input
                type="radio"
                name="grouping"
                checked={preferences.grouping.byType}
                onChange={() => handleGroupingChange('byType')}
              />
              <span>Group by type</span>
            </label>
            
            <label className="radio-option">
              <input
                type="radio"
                name="grouping"
                checked={preferences.grouping.byPriority}
                onChange={() => handleGroupingChange('byPriority')}
              />
              <span>Group by priority</span>
            </label>
            
            <label className="radio-option">
              <input
                type="radio"
                name="grouping"
                checked={preferences.grouping.byTime}
                onChange={() => handleGroupingChange('byTime')}
              />
              <span>Group by time</span>
            </label>
          </div>
        </div>
        
        <div className="preference-section">
          <h4>Do Not Disturb</h4>
          <div className="preference-options">
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={preferences.doNotDisturb.enabled}
                onChange={(e) => handlePreferenceChange('doNotDisturb', 'enabled', e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span>Enable Do Not Disturb</span>
            </label>
            
            <div className="time-range-inputs">
              <div className="time-input">
                <label>From</label>
                <input
                  type="time"
                  value={preferences.doNotDisturb.startTime}
                  onChange={(e) => handlePreferenceChange('doNotDisturb', 'startTime', e.target.value)}
                  disabled={!preferences.doNotDisturb.enabled}
                />
              </div>
              
              <div className="time-input">
                <label>To</label>
                <input
                  type="time"
                  value={preferences.doNotDisturb.endTime}
                  onChange={(e) => handlePreferenceChange('doNotDisturb', 'endTime', e.target.value)}
                  disabled={!preferences.doNotDisturb.enabled}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="preferences-footer">
        <button className="reset-button" onClick={resetPreferences}>
          <FaUndo /> Reset to Defaults
        </button>
        <button className="save-button" onClick={savePreferences}>
          <FaSave /> Save Preferences
        </button>
      </div>
    </div>
  );
};

export default NotificationPreferences;
