import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaGoogle, FaVideo, FaSlack, FaMicrosoft, FaBook, 
  FaPlug, FaUnlink, FaSync, FaExternalLinkAlt,
  FaSpinner, FaExclamationTriangle, FaCheck, FaUndo
} from 'react-icons/fa';
import { 
  getSchoolSettings, 
  updateIntegrationSettings, 
  connectIntegration, 
  disconnectIntegration, 
  syncIntegration 
} from '../../../services/schoolService';

const IntegrationSettings = () => {
  // Use the 'settings' namespace for translations
  const { t } = useTranslation(['settings', 'common']);
  
  // State variables
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [integrations, setIntegrations] = useState({
    googleClassroom: { connected: false, lastSync: null },
    zoom: { connected: false, lastSync: null },
    slack: { connected: false, lastSync: null },
    microsoftTeams: { connected: false, lastSync: null },
    canvas: { connected: false, lastSync: null }
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [loadingIntegration, setLoadingIntegration] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Fetch integration settings when component mounts
  useEffect(() => {
    fetchIntegrationSettings();
  }, []);
  
  const fetchIntegrationSettings = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const settingsData = await getSchoolSettings();
      
      if (settingsData && settingsData.integrations) {
        setIntegrations(settingsData.integrations);
      } else {
        // If no integrations data is returned, use default empty state
        console.warn('No integration settings found in response');
      }
      
      // Clear any previous success message when loading new data
      setSuccessMessage('');
    } catch (err) {
      console.error('Error fetching integration settings:', err);
      setError(t('integrations.errors.fetchFailed', 'Failed to load integration settings. Please try again.', { ns: 'settings' }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async (integration) => {
    setLoadingIntegration(integration);
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Call the specific API for connecting to this integration
      // In a real application, this might open an OAuth flow in a popup
      const connectionData = {}; // Any data needed for the connection
      await connectIntegration(integration, connectionData);
      
      // After successful connection, update the local state
      const updatedIntegrations = { ...integrations };
      updatedIntegrations[integration] = {
        connected: true,
        lastSync: new Date().toISOString()
      };
      
      // Update the full integration settings
      await updateIntegrationSettings({ integrations: updatedIntegrations });
      
      // Update local state
      setIntegrations(updatedIntegrations);
      
      // Show success message
      setSuccessMessage(t('integrations.success.connected', 'Successfully connected to {{integration}}!', { 
        integration: getIntegrationName(integration),
        ns: 'settings'
      }));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error(`Error connecting to ${integration}:`, error);
      setError(t('integrations.errors.connectFailed', 'Failed to connect to {{integration}}. Please try again.', { 
        integration: getIntegrationName(integration),
        ns: 'settings' 
      }));
    } finally {
      setLoadingIntegration(null);
      setIsSubmitting(false);
    }
  };

  const handleDisconnect = async (integration) => {
    // Ask for confirmation before disconnecting
    const confirmMessage = t('integrations.confirmDisconnect', 'Are you sure you want to disconnect from {{integration}}? This will remove all synced data.', {
      integration: getIntegrationName(integration),
      ns: 'settings'
    });
    
    if (window.confirm(confirmMessage)) {
      setLoadingIntegration(integration);
      setIsSubmitting(true);
      setError(null);
      setSuccessMessage('');
      
      try {
        // Call the specific API for disconnecting from this integration
        await disconnectIntegration(integration);
        
        // After successful disconnection, update the local state
        const updatedIntegrations = { ...integrations };
        updatedIntegrations[integration] = {
          connected: false,
          lastSync: null
        };
        
        // Update the full integration settings
        await updateIntegrationSettings({ integrations: updatedIntegrations });
        
        // Update local state
        setIntegrations(updatedIntegrations);
        
        // Show success message
        setSuccessMessage(t('integrations.success.disconnected', 'Successfully disconnected from {{integration}}!', { 
          integration: getIntegrationName(integration),
          ns: 'settings'
        }));
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error(`Error disconnecting from ${integration}:`, error);
        setError(t('integrations.errors.disconnectFailed', 'Failed to disconnect from {{integration}}. Please try again.', { 
          integration: getIntegrationName(integration),
          ns: 'settings'
        }));
      } finally {
        setLoadingIntegration(null);
        setIsSubmitting(false);
      }
    }
  };

  const handleSync = async (integration) => {
    setLoadingIntegration(integration);
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Call the specific API for syncing with this integration
      await syncIntegration(integration);
      
      // After successful sync, update the local state with new sync time
      const updatedIntegrations = { ...integrations };
      updatedIntegrations[integration] = {
        ...updatedIntegrations[integration],
        lastSync: new Date().toISOString()
      };
      
      // Update the full integration settings
      await updateIntegrationSettings({ integrations: updatedIntegrations });
      
      // Update local state
      setIntegrations(updatedIntegrations);
      
      // Show success message
      setSuccessMessage(t('integrations.success.synced', 'Successfully synced data with {{integration}}!', { 
        integration: getIntegrationName(integration),
        ns: 'settings'
      }));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error(`Error syncing with ${integration}:`, error);
      setError(t('integrations.errors.syncFailed', 'Failed to sync with {{integration}}. Please try again.', { 
        integration: getIntegrationName(integration),
        ns: 'settings'
      }));
    } finally {
      setLoadingIntegration(null);
      setIsSubmitting(false);
    }
  };
  
  // Handle retry for failed API calls
  const handleRetry = () => {
    setError(null);
    fetchIntegrationSettings();
  };

  const formatLastSync = (lastSyncDate) => {
    if (!lastSyncDate) return t('integrations.never', 'Never', { ns: 'settings' });
    
    const date = new Date(lastSyncDate);
    return date.toLocaleString(undefined, { 
      dateStyle: 'medium', 
      timeStyle: 'short' 
    });
  };

  const getIntegrationIcon = (integration) => {
    switch (integration) {
      case 'googleClassroom':
        return <FaGoogle />;
      case 'zoom':
        return <FaVideo />;
      case 'slack':
        return <FaSlack />;
      case 'microsoftTeams':
        return <FaMicrosoft />;
      case 'canvas':
        return <FaBook />;
      default:
        return <FaPlug />;
    }
  };

  const getIntegrationName = (integration) => {
    return t(`integrations.names.${integration}`, getDefaultIntegrationName(integration), { ns: 'settings' });
  };
  
  // Fallback function for integration names if translation is missing
  const getDefaultIntegrationName = (integration) => {
    switch (integration) {
      case 'googleClassroom':
        return 'Google Classroom';
      case 'zoom':
        return 'Zoom';
      case 'slack':
        return 'Slack';
      case 'microsoftTeams':
        return 'Microsoft Teams';
      case 'canvas':
        return 'Canvas LMS';
      default:
        return integration;
    }
  };

  const getIntegrationDescription = (integration) => {
    return t(`integrations.descriptions.${integration}`, getDefaultIntegrationDescription(integration), { ns: 'settings' });
  };
  
  // Fallback function for integration descriptions if translation is missing
  const getDefaultIntegrationDescription = (integration) => {
    switch (integration) {
      case 'googleClassroom':
        return 'Sync courses and students with Google Classroom.';
      case 'zoom':
        return 'Schedule and manage virtual classes with Zoom.';
      case 'slack':
        return 'Connect with your team and students via Slack.';
      case 'microsoftTeams':
        return 'Integrate with Microsoft Teams for collaboration.';
      case 'canvas':
        return 'Sync with Canvas Learning Management System.';
      default:
        return '';
    }
  };

  return (
    <div className="integration-settings">
      <div className="settings-header">
        <h2>{t('integrations.title', 'Integration Settings', { ns: 'settings' })}</h2>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="loading-state">
          <FaSpinner className="spinner" />
          <p>{t('loading', 'Loading integration settings...', { ns: 'common' })}</p>
        </div>
      )}
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message">
          <FaCheck className="icon" />
          <p>{successMessage}</p>
        </div>
      )}
      
      {/* Error state */}
      {error && (
        <div className="error-message">
          <FaExclamationTriangle className="icon" />
          <p>{error}</p>
          <button onClick={handleRetry} className="retry-button">
            <FaUndo className="icon" />
            {t('retry', 'Retry', { ns: 'common' })}
          </button>
        </div>
      )}

      <div className="integration-description">
        <p>{t('integrations.description', 'Connect your school with third-party services to enhance your teaching and learning experience.', { ns: 'settings' })}</p>
      </div>

      {/* Show a message when no integrations are available */}
      {!isLoading && Object.keys(integrations).length === 0 && (
        <div className="no-integrations">
          <p>{t('integrations.noIntegrationsAvailable', 'No integrations are currently available.', { ns: 'settings' })}</p>
        </div>
      )}

      <div className="integrations-list">
        {Object.keys(integrations).map((integration) => (
          <div key={integration} className="integration-card">
            <div className="integration-icon">
              {getIntegrationIcon(integration)}
            </div>
            <div className="integration-content">
              <h3>{getIntegrationName(integration)}</h3>
              <p>{getIntegrationDescription(integration)}</p>
              
              {integrations[integration].connected && (
                <div className="integration-status connected">
                  <span className="status-dot"></span>
                  {t('integrations.status.connected', 'Connected', { ns: 'settings' })}
                </div>
              )}
              
              {!integrations[integration].connected && (
                <div className="integration-status disconnected">
                  <span className="status-dot"></span>
                  {t('integrations.status.disconnected', 'Disconnected', { ns: 'settings' })}
                </div>
              )}
              
              {integrations[integration].connected && (
                <div className="last-sync">
                  {t('integrations.lastSync', 'Last Sync', { ns: 'settings' })}: {formatLastSync(integrations[integration].lastSync)}
                </div>
              )}
            </div>
            <div className="integration-actions">
              {!integrations[integration].connected ? (
                <button 
                  className="connect-button"
                  onClick={() => handleConnect(integration)}
                  disabled={loadingIntegration === integration || isSubmitting}
                  aria-label={t('integrations.actions.connect', 'Connect to {{integration}}', { 
                    integration: getIntegrationName(integration),
                    ns: 'settings'
                  })}
                >
                  {loadingIntegration === integration ? (
                    <span className="loading-spinner-small" aria-hidden="true"></span>
                  ) : (
                    <>
                      <FaExternalLinkAlt aria-hidden="true" /> 
                      {t('integrations.actions.connect', 'Connect', { ns: 'settings' })}
                    </>
                  )}
                </button>
              ) : (
                <div className="connected-actions">
                  <button 
                    className="sync-button"
                    onClick={() => handleSync(integration)}
                    disabled={loadingIntegration === integration || isSubmitting}
                    aria-label={t('integrations.actions.sync', 'Sync with {{integration}}', { 
                      integration: getIntegrationName(integration),
                      ns: 'settings'
                    })}
                  >
                    {loadingIntegration === integration && loadingIntegration === integration ? (
                      <span className="loading-spinner-small" aria-hidden="true"></span>
                    ) : (
                      <>
                        <FaSync aria-hidden="true" /> 
                        {t('integrations.actions.sync', 'Sync', { ns: 'settings' })}
                      </>
                    )}
                  </button>
                  <button 
                    className="disconnect-button"
                    onClick={() => handleDisconnect(integration)}
                    disabled={loadingIntegration === integration || isSubmitting}
                    aria-label={t('integrations.actions.disconnect', 'Disconnect from {{integration}}', { 
                      integration: getIntegrationName(integration),
                      ns: 'settings'
                    })}
                  >
                    {loadingIntegration === integration ? (
                      <span className="loading-spinner-small" aria-hidden="true"></span>
                    ) : (
                      <>
                        <FaUnlink aria-hidden="true" /> 
                        {t('integrations.actions.disconnect', 'Disconnect', { ns: 'settings' })}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="integration-help">
        <h3>{t('integrations.help.title', 'Need Help?', { ns: 'settings' })}</h3>
        <p>
          {t('integrations.help.description', 'If you need assistance setting up integrations, please contact our support team or check the documentation.', { ns: 'settings' })}
        </p>
        <div className="help-buttons">
          <button 
            className="help-button"
            onClick={() => window.open('/documentation/integrations', '_blank')}
            aria-label={t('integrations.help.viewDocs', 'View integration documentation', { ns: 'settings' })}
          >
            {t('integrations.help.viewDocs', 'View Documentation', { ns: 'settings' })}
          </button>
          <button 
            className="help-button"
            onClick={() => window.open('/support', '_blank')}
            aria-label={t('integrations.help.contactSupport', 'Contact support team', { ns: 'settings' })}
          >
            {t('integrations.help.contactSupport', 'Contact Support', { ns: 'settings' })}
          </button>
        </div>
      </div>
    </div>
  );
};

export default IntegrationSettings;

