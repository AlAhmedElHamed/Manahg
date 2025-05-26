import { useState, useEffect } from 'react';
import { 
  isMockDataEnabled, 
  isFeatureMockEnabled, 
  toggleMockData, 
  toggleFeatureMock,
  getMockDataSettings
} from '../config/mockDataConfig';

/**
 * Hook for interacting with the mock data system
 * @param {string} feature - Optional feature name to check specific feature status
 * @returns {Object} Mock data controls and status
 */
const useMockData = (feature) => {
  const [settings, setSettings] = useState(getMockDataSettings());
  const [isEnabled, setIsEnabled] = useState(() => 
    feature ? isFeatureMockEnabled(feature) : isMockDataEnabled()
  );

  // Update settings when they change externally
  useEffect(() => {
    const interval = setInterval(() => {
      const currentSettings = getMockDataSettings();
      if (JSON.stringify(currentSettings) !== JSON.stringify(settings)) {
        setSettings(currentSettings);
        setIsEnabled(feature ? isFeatureMockEnabled(feature) : isMockDataEnabled());
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [feature, settings]);

  /**
   * Toggle mock data globally or for a specific feature
   * @param {boolean} enabled - Whether mock data should be enabled
   */
  const toggle = (enabled) => {
    if (feature) {
      const updatedSettings = toggleFeatureMock(feature, enabled);
      setSettings(updatedSettings);
      setIsEnabled(isFeatureMockEnabled(feature));
    } else {
      const updatedSettings = toggleMockData(enabled);
      setSettings(updatedSettings);
      setIsEnabled(isMockDataEnabled());
    }
  };

  /**
   * Check if a request is using mock data
   * @param {Object} response - Axios response object
   * @returns {boolean} True if the response is from mock data
   */
  const isResponseMocked = (response) => {
    return response?.headers?.['x-mock-data'] === 'true';
  };

  /**
   * Add a visual indicator to show when mock data is being used
   * @param {JSX.Element} component - The component to wrap with a mock data indicator
   * @returns {JSX.Element} The component with a mock data indicator
   */
  const withMockDataIndicator = (component) => {
    if (!isEnabled) return component;
    
    return (
      <div className="mock-data-container">
        {component}
        <div className="mock-data-indicator" title="Using mock data">
          MOCK
        </div>
        <style jsx>{`
          .mock-data-container {
            position: relative;
          }
          .mock-data-indicator {
            position: absolute;
            top: 0;
            right: 0;
            background-color: #e74c3c;
            color: white;
            font-size: 10px;
            padding: 2px 5px;
            border-radius: 3px;
            opacity: 0.8;
            z-index: 1000;
          }
        `}</style>
      </div>
    );
  };

  return {
    isEnabled,
    toggle,
    settings,
    isResponseMocked,
    withMockDataIndicator
  };
};

export default useMockData;
