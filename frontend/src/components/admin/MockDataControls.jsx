import React, {useState, useEffect, useCallback} from 'react';
import {
  getMockDataSettings,
  toggleMockData,
  toggleFeatureMock,
  updateMockDataConfig,
  resetMockDataConfig
} from '../../config/mockDataConfig';
import './MockDataControls.css';

/**
 * Admin component for controlling mock data settings
 */
const MockDataControls = () => {
  const [settings, setSettings] = useState(getMockDataSettings());
  const [isExpanded, setIsExpanded] = useState(false);

  
const handleGlobalToggle = useCallback((enabled) => { {
    const updatedSettings = toggleMockData(enabled);
    setSettings(updatedSettings);
  }, []);// Update settings when they change externally
  useEffect(() => {
    const interval = setInterval(() => {
      const currentSettings = getMockDataSettings();
      if (JSON.stringify(currentSettings) !== JSON.stringify(settings)) {
        setSettings(currentSettings);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [settings]);

  /**
   * Handle toggling mock data globally
   * @param {boolean} enabled - Whether mock data should be enabled
   */
  
  
  /**
   * Handle toggling mock data for a specific feature
   * @param {string} feature - The feature to toggle
   * @param {boolean} enabled - Whether mock data should be enabled for the feature
   */
  const handleFeatureToggle = (feature, enabled) => {
    const updatedSettings = toggleFeatureMock(feature, enabled);
    setSettings(updatedSettings);
  };
  
  /**
   * Handle changing the delay settings
   * @param {string} type - The type of delay (min or max)
   * @param {number} value - The new delay value
   */
  const handleDelayChange = (type, value) => {
    const delay = { ...settings.delay, [type]: parseInt(value, 10) };
    const updatedSettings = updateMockDataConfig({ delay });
    setSettings(updatedSettings);
  };
  
  /**
   * Handle changing the error rate
   * @param {number} value - The new error rate
   */
  const handleErrorRateChange = (value) => {
    const errorRate = parseFloat(value);
    const updatedSettings = updateMockDataConfig({ errorRate });
    setSettings(updatedSettings);
  };
  
  /**
   * Reset mock data settings to defaults
   */
  const handleReset = () => {
    const defaultSettings = resetMockDataConfig();
    setSettings(defaultSettings);
  };

  return (
    <div className="mock-data-controls">
      <div className="mock-data-header" onClick={() => setIsExpanded(!isExpanded)}>
        <h2>
          <span className={`mock-data-indicator ${settings.enabled ? 'active' : 'inactive'}`}></span>
          Mock Data Controls
          <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
        </h2>
      </div>
      
      {isExpanded && (
        <div className="mock-data-content">
          <div className="control-section">
            <h3>Global Settings</h3>
            <div className="control-item">
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => handleGlobalToggle(e.target.checked)}
                />
                <span className="toggle-slider"></span>
                <span className="toggle-label">Enable Mock Data</span>
              </label>
            </div>
            
            <div className="control-actions">
              <button 
                className="reset-button" 
                onClick={handleReset}
                title="Reset to default settings"
              >
                Reset to Defaults
              </button>
            </div>
          </div>
          
          <div className="control-section">
            <h3>Feature Settings</h3>
            <div className="feature-toggles">
              {Object.entries(settings.features).map(([feature, enabled]) => (
                <div className="control-item" key={feature}>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={enabled}
                      disabled={!settings.enabled}
                      onChange={(e) => handleFeatureToggle(feature, e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                    <span className="toggle-label">{feature.charAt(0).toUpperCase() + feature.slice(1)}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
          
          <div className="control-section">
            <h3>Simulation Settings</h3>
            <div className="control-item slider-control">
              <label>
                Minimum Delay (ms): {settings.delay.min}
                <input
                  type="range"
                  min="0"
                  max="2000"
                  step="50"
                  value={settings.delay.min}
                  disabled={!settings.enabled}
                  onChange={(e) => handleDelayChange('min', e.target.value)}
                />
              </label>
            </div>
            <div className="control-item slider-control">
              <label>
                Maximum Delay (ms): {settings.delay.max}
                <input
                  type="range"
                  min="0"
                  max="5000"
                  step="100"
                  value={settings.delay.max}
                  disabled={!settings.enabled}
                  onChange={(e) => handleDelayChange('max', e.target.value)}
                />
              </label>
            </div>
            <div className="control-item slider-control">
              <label>
                Error Rate ({(settings.errorRate * 100).toFixed(0)}%):
                <input
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.01"
                  value={settings.errorRate}
                  disabled={!settings.enabled}
                  onChange={(e) => handleErrorRateChange(e.target.value)}
                />
              </label>
            </div>
          </div>
          
          <div className="mock-data-info">
            <h3>Mock Data Status</h3>
            <div className="status-item">
              <strong>Status:</strong> {settings.enabled ? 'Enabled' : 'Disabled'}
            </div>
            <div className="status-item">
              <strong>Active Features:</strong> {
                Object.entries(settings.features)
                  .filter(([_, enabled]) => enabled)
                  .map(([feature]) => feature.charAt(0).toUpperCase() + feature.slice(1))
                  .join(', ') || 'None'
              }
            </div>
            <div className="status-item">
              <strong>Network Simulation:</strong> {settings.delay.min}-{settings.delay.max}ms delay, {(settings.errorRate * 100).toFixed(0)}% error rate
            </div>
            
            <div className="mock-data-note">
              <p>
                <strong>Note:</strong> Mock data is for development and testing purposes only.
                When disabled, real API endpoints will be used.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockDataControls;
