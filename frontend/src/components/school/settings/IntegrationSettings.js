import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaGoogle, FaVideo, FaSlack, FaMicrosoft, FaBook, 
  FaPlug, FaUnlink, FaSync, FaExternalLinkAlt
} from 'react-icons/fa';

const IntegrationSettings = ({ data }) => {
  const { t } = useTranslation();
  const [integrations, setIntegrations] = useState(data);
  const [successMessage, setSuccessMessage] = useState('');
  const [loadingIntegration, setLoadingIntegration] = useState(null);

  const handleConnect = (integration) => {
    // In a real application, this would open an OAuth flow or API connection
    setLoadingIntegration(integration);
    
    // Simulate API connection
    setTimeout(() => {
      const updatedIntegrations = { ...integrations };
      updatedIntegrations[integration] = {
        connected: true,
        lastSync: new Date().toISOString()
      };
      
      setIntegrations(updatedIntegrations);
      setLoadingIntegration(null);
      
      // Show success message
      setSuccessMessage(t('school.integrationConnectSuccess', 'Successfully connected to {{integration}}!', { integration }));
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    }, 2000);
  };

  const handleDisconnect = (integration) => {
    // In a real application, this would revoke API access
    setLoadingIntegration(integration);
    
    // Simulate API disconnection
    setTimeout(() => {
      const updatedIntegrations = { ...integrations };
      updatedIntegrations[integration] = {
        connected: false,
        lastSync: null
      };
      
      setIntegrations(updatedIntegrations);
      setLoadingIntegration(null);
      
      // Show success message
      setSuccessMessage(t('school.integrationDisconnectSuccess', 'Successfully disconnected from {{integration}}!', { integration }));
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    }, 1500);
  };

  const handleSync = (integration) => {
    // In a real application, this would trigger a data sync
    setLoadingIntegration(integration);
    
    // Simulate API sync
    setTimeout(() => {
      const updatedIntegrations = { ...integrations };
      updatedIntegrations[integration] = {
        ...updatedIntegrations[integration],
        lastSync: new Date().toISOString()
      };
      
      setIntegrations(updatedIntegrations);
      setLoadingIntegration(null);
      
      // Show success message
      setSuccessMessage(t('school.integrationSyncSuccess', 'Successfully synced data with {{integration}}!', { integration }));
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    }, 2000);
  };

  const formatLastSync = (lastSyncDate) => {
    if (!lastSyncDate) return t('school.never', 'Never');
    
    const date = new Date(lastSyncDate);
    return date.toLocaleString();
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
    switch (integration) {
      case 'googleClassroom':
        return t('school.googleClassroomDesc', 'Sync courses and students with Google Classroom.');
      case 'zoom':
        return t('school.zoomDesc', 'Schedule and manage virtual classes with Zoom.');
      case 'slack':
        return t('school.slackDesc', 'Connect with your team and students via Slack.');
      case 'microsoftTeams':
        return t('school.microsoftTeamsDesc', 'Integrate with Microsoft Teams for collaboration.');
      case 'canvas':
        return t('school.canvasDesc', 'Sync with Canvas Learning Management System.');
      default:
        return '';
    }
  };

  return (
    <div className="integration-settings">
      <div className="settings-header">
        <h2>{t('school.integrationSettings', 'Integration Settings')}</h2>
      </div>

      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      <div className="integration-description">
        <p>{t('school.integrationDesc', 'Connect your school with third-party services to enhance your teaching and learning experience.')}</p>
      </div>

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
                  {t('school.connected', 'Connected')}
                </div>
              )}
              
              {!integrations[integration].connected && (
                <div className="integration-status disconnected">
                  <span className="status-dot"></span>
                  {t('school.disconnected', 'Disconnected')}
                </div>
              )}
              
              {integrations[integration].connected && (
                <div className="last-sync">
                  {t('school.lastSync', 'Last Sync')}: {formatLastSync(integrations[integration].lastSync)}
                </div>
              )}
            </div>
            <div className="integration-actions">
              {!integrations[integration].connected ? (
                <button 
                  className="connect-button"
                  onClick={() => handleConnect(integration)}
                  disabled={loadingIntegration === integration}
                >
                  {loadingIntegration === integration ? (
                    <span className="loading-spinner-small"></span>
                  ) : (
                    <>
                      <FaExternalLinkAlt /> {t('school.connect', 'Connect')}
                    </>
                  )}
                </button>
              ) : (
                <div className="connected-actions">
                  <button 
                    className="sync-button"
                    onClick={() => handleSync(integration)}
                    disabled={loadingIntegration === integration}
                  >
                    {loadingIntegration === integration && loadingIntegration === integration ? (
                      <span className="loading-spinner-small"></span>
                    ) : (
                      <>
                        <FaSync /> {t('school.sync', 'Sync')}
                      </>
                    )}
                  </button>
                  <button 
                    className="disconnect-button"
                    onClick={() => handleDisconnect(integration)}
                    disabled={loadingIntegration === integration}
                  >
                    {loadingIntegration === integration ? (
                      <span className="loading-spinner-small"></span>
                    ) : (
                      <>
                        <FaUnlink /> {t('school.disconnect', 'Disconnect')}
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
        <h3>{t('school.needHelp', 'Need Help?')}</h3>
        <p>
          {t('school.integrationHelpText', 'If you need assistance setting up integrations, please contact our support team or check the documentation.')}
        </p>
        <div className="help-buttons">
          <button className="help-button">
            {t('school.viewDocs', 'View Documentation')}
          </button>
          <button className="help-button">
            {t('school.contactSupport', 'Contact Support')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default IntegrationSettings;
