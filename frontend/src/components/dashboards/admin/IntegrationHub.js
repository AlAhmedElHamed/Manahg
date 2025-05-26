import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { 
  FaPlug, 
  FaExchangeAlt, 
  FaChartLine, 
  FaKey, 
  FaHeartbeat,
  FaPlus,
  FaTrash,
  FaEdit,
  FaSync,
  FaCheck,
  FaExclamationTriangle,
  FaSearch,
  FaExternalLinkAlt
} from 'react-icons/fa';
import './IntegrationHub.css';

const IntegrationHub = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('integrations');
  const [loading, setLoading] = useState(true);
  
  // State for integrations
  const [integrations, setIntegrations] = useState([]);
  const [availableIntegrations, setAvailableIntegrations] = useState([]);
  const [integrationFilter, setIntegrationFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for API usage
  const [apiUsage, setApiUsage] = useState({
    totalRequests: 0,
    requestsToday: 0,
    requestsThisMonth: 0,
    rateLimitReached: false,
    usageByEndpoint: []
  });
  
  // State for webhooks
  const [webhooks, setWebhooks] = useState([]);
  
  // State for OAuth applications
  const [oauthApps, setOauthApps] = useState([]);
  
  // State for health monitoring
  const [healthStatus, setHealthStatus] = useState({
    overall: 'healthy',
    services: []
  });
  
  // Fetch integration data
  useEffect(() => {
    const fetchIntegrationData = async () => {
      try {
        setLoading(true);
        
        // API calls to fetch integration data
        const integrationsResponse = await fetch('/api/integrations');
        const availableResponse = await fetch('/api/integrations/available');
        const apiUsageResponse = await fetch('/api/integrations/api-usage');
        const webhooksResponse = await fetch('/api/integrations/webhooks');
        const oauthResponse = await fetch('/api/integrations/oauth');
        const healthResponse = await fetch('/api/integrations/health');
        
        if (!integrationsResponse.ok || !availableResponse.ok || !apiUsageResponse.ok || 
            !webhooksResponse.ok || !oauthResponse.ok || !healthResponse.ok) {
          throw new Error('Failed to fetch integration data');
        }
        
        const integrationsData = await integrationsResponse.json();
        const availableData = await availableResponse.json();
        const apiUsageData = await apiUsageResponse.json();
        const webhooksData = await webhooksResponse.json();
        const oauthData = await oauthResponse.json();
        const healthData = await healthResponse.json();
        
        setIntegrations(integrationsData);
        setAvailableIntegrations(availableData);
        setApiUsage(apiUsageData);
        setWebhooks(webhooksData);
        setOauthApps(oauthData);
        setHealthStatus(healthData);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching integration data:', error);
        toast.error(t('admin.integrations.fetchError', { error: error.message }));
        setLoading(false);
        
        // Fallback to mock data if API calls fail
        const mockIntegrations = [
          { 
            id: 1, 
            name: 'Stripe', 
            type: 'payment', 
            status: 'active', 
            connectedAt: '2025-04-15T10:30:00Z',
            lastSync: '2025-05-22T08:45:00Z',
            config: {
              apiKey: '••••••••••••••••••••••••••',
              webhookSecret: '••••••••••••••••••••••••••',
              mode: 'live'
            }
          },
          { 
            id: 2, 
            name: 'Mailchimp', 
            type: 'email', 
            status: 'active', 
            connectedAt: '2025-04-18T14:20:00Z',
            lastSync: '2025-05-22T09:15:00Z',
            config: {
              apiKey: '••••••••••••••••••••••••••',
              listId: 'abc123def456',
              serverPrefix: 'us10'
            }
          },
          { 
            id: 3, 
            name: 'Google Analytics', 
            type: 'analytics', 
            status: 'active', 
            connectedAt: '2025-04-20T11:45:00Z',
            lastSync: '2025-05-22T07:30:00Z',
            config: {
              measurementId: 'G-XXXXXXXXXX',
              propertyId: '123456789'
            }
          },
          { 
            id: 4, 
            name: 'Zoom', 
            type: 'video', 
            status: 'inactive', 
            connectedAt: '2025-05-01T16:10:00Z',
            lastSync: '2025-05-10T13:25:00Z',
            config: {
              clientId: '••••••••••••••••••••••••••',
              clientSecret: '••••••••••••••••••••••••••'
            }
          },
          { 
            id: 5, 
            name: 'Slack', 
            type: 'communication', 
            status: 'error', 
            connectedAt: '2025-05-05T09:30:00Z',
            lastSync: '2025-05-21T11:45:00Z',
            error: 'Authentication token expired',
            config: {
              webhookUrl: 'https://hooks.slack.com/services/TXXXXXXXX/BXXXXXXXX/XXXXXXXXXXXXXXXXXXXXXXXX',
              channel: '#notifications'
            }
          }
        ];
        
        const mockAvailableIntegrations = [
          { 
            id: 'stripe', 
            name: 'Stripe', 
            description: 'Payment processing platform',
            category: 'payment',
            icon: 'stripe.svg',
            popular: true,
            alreadyInstalled: true
          },
          { 
            id: 'paypal', 
            name: 'PayPal', 
            description: 'Online payment system',
            category: 'payment',
            icon: 'paypal.svg',
            popular: true,
            alreadyInstalled: false
          },
          { 
            id: 'mailchimp', 
            name: 'Mailchimp', 
            description: 'Email marketing platform',
            category: 'email',
            icon: 'mailchimp.svg',
            popular: true,
            alreadyInstalled: true
          },
          { 
            id: 'sendgrid', 
            name: 'SendGrid', 
            description: 'Email delivery service',
            category: 'email',
            icon: 'sendgrid.svg',
            popular: false,
            alreadyInstalled: false
          },
          { 
            id: 'google_analytics', 
            name: 'Google Analytics', 
            description: 'Web analytics service',
            category: 'analytics',
            icon: 'google-analytics.svg',
            popular: true,
            alreadyInstalled: true
          },
          { 
            id: 'mixpanel', 
            name: 'Mixpanel', 
            description: 'Product analytics service',
            category: 'analytics',
            icon: 'mixpanel.svg',
            popular: false,
            alreadyInstalled: false
          },
          { 
            id: 'zoom', 
            name: 'Zoom', 
            description: 'Video conferencing service',
            category: 'video',
            icon: 'zoom.svg',
            popular: true,
            alreadyInstalled: true
          },
          { 
            id: 'slack', 
            name: 'Slack', 
            description: 'Business communication platform',
            category: 'communication',
            icon: 'slack.svg',
            popular: true,
            alreadyInstalled: true
          },
          { 
            id: 'discord', 
            name: 'Discord', 
            description: 'Voice, video and text communication service',
            category: 'communication',
            icon: 'discord.svg',
            popular: false,
            alreadyInstalled: false
          },
          { 
            id: 'zapier', 
            name: 'Zapier', 
            description: 'Workflow automation tool',
            category: 'automation',
            icon: 'zapier.svg',
            popular: true,
            alreadyInstalled: false
          }
        ];
        
        const mockApiUsage = {
          totalRequests: 1287543,
          requestsToday: 4328,
          requestsThisMonth: 87543,
          rateLimitReached: false,
          usageByEndpoint: [
            { endpoint: '/api/courses', count: 325678, percentage: 25.3 },
            { endpoint: '/api/users', count: 289432, percentage: 22.5 },
            { endpoint: '/api/subscriptions', count: 187654, percentage: 14.6 },
            { endpoint: '/api/analytics', count: 156789, percentage: 12.2 },
            { endpoint: '/api/payments', count: 134567, percentage: 10.5 },
            { endpoint: '/api/content', count: 98765, percentage: 7.7 },
            { endpoint: '/api/auth', count: 94658, percentage: 7.4 }
          ]
        };
        
        const mockWebhooks = [
          { 
            id: 1, 
            name: 'New User Registration', 
            url: 'https://example.com/webhooks/new-user',
            events: ['user.created'],
            active: true,
            createdAt: '2025-04-10T08:30:00Z',
            lastTriggered: '2025-05-22T07:15:00Z',
            successRate: 98.5
          },
          { 
            id: 2, 
            name: 'Payment Completed', 
            url: 'https://example.com/webhooks/payment',
            events: ['payment.completed', 'payment.refunded'],
            active: true,
            createdAt: '2025-04-12T10:45:00Z',
            lastTriggered: '2025-05-22T09:20:00Z',
            successRate: 99.2
          },
          { 
            id: 3, 
            name: 'Course Enrollment', 
            url: 'https://example.com/webhooks/enrollment',
            events: ['enrollment.created', 'enrollment.cancelled'],
            active: true,
            createdAt: '2025-04-15T14:20:00Z',
            lastTriggered: '2025-05-22T08:45:00Z',
            successRate: 97.8
          },
          { 
            id: 4, 
            name: 'Content Updates', 
            url: 'https://example.com/webhooks/content',
            events: ['content.created', 'content.updated', 'content.deleted'],
            active: false,
            createdAt: '2025-05-01T11:30:00Z',
            lastTriggered: '2025-05-10T15:40:00Z',
            successRate: 95.3
          }
        ];
        
        const mockOauthApps = [
          { 
            id: 1, 
            name: 'Course Analytics Dashboard', 
            clientId: 'client_12345abcde',
            clientSecret: '••••••••••••••••••••••••••',
            redirectUris: ['https://analytics.example.com/callback'],
            scopes: ['read:courses', 'read:users', 'read:analytics'],
            active: true,
            createdAt: '2025-04-05T09:30:00Z',
            lastUsed: '2025-05-22T08:15:00Z'
          },
          { 
            id: 2, 
            name: 'Mobile App', 
            clientId: 'client_67890fghij',
            clientSecret: '••••••••••••••••••••••••••',
            redirectUris: ['https://app.example.com/oauth/callback', 'myapp://callback'],
            scopes: ['read:courses', 'read:user', 'write:enrollments'],
            active: true,
            createdAt: '2025-04-10T14:20:00Z',
            lastUsed: '2025-05-22T09:30:00Z'
          },
          { 
            id: 3, 
            name: 'Instructor Tools', 
            clientId: 'client_54321zyxwv',
            clientSecret: '••••••••••••••••••••••••••',
            redirectUris: ['https://instructor-tools.example.com/auth'],
            scopes: ['read:courses', 'write:courses', 'read:students'],
            active: true,
            createdAt: '2025-04-15T11:45:00Z',
            lastUsed: '2025-05-21T16:20:00Z'
          }
        ];
        
        const mockHealthStatus = {
          overall: 'degraded',
          services: [
            { 
              name: 'Stripe', 
              status: 'healthy', 
              lastChecked: '2025-05-22T09:45:00Z',
              responseTime: 187,
              uptime: 99.98
            },
            { 
              name: 'Mailchimp', 
              status: 'healthy', 
              lastChecked: '2025-05-22T09:45:00Z',
              responseTime: 210,
              uptime: 99.95
            },
            { 
              name: 'Google Analytics', 
              status: 'healthy', 
              lastChecked: '2025-05-22T09:45:00Z',
              responseTime: 156,
              uptime: 99.99
            },
            { 
              name: 'Zoom', 
              status: 'degraded', 
              lastChecked: '2025-05-22T09:45:00Z',
              responseTime: 450,
              uptime: 99.75,
              message: 'Elevated response times'
            },
            { 
              name: 'Slack', 
              status: 'down', 
              lastChecked: '2025-05-22T09:45:00Z',
              responseTime: 0,
              uptime: 99.5,
              message: 'Authentication failed'
            }
          ]
        };
        
        setIntegrations(mockIntegrations);
        setAvailableIntegrations(mockAvailableIntegrations);
        setApiUsage(mockApiUsage);
        setWebhooks(mockWebhooks);
        setOauthApps(mockOauthApps);
        setHealthStatus(mockHealthStatus);
      }
    };
    
    fetchIntegrationData();
  }, [t]);
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  // Filter integrations based on type and search term
  const filteredIntegrations = integrations.filter(integration => {
    const matchesType = integrationFilter === 'all' || integration.type === integrationFilter;
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });
  
  // Filter available integrations based on search term
  const filteredAvailableIntegrations = availableIntegrations.filter(integration => {
    return integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           integration.description.toLowerCase().includes(searchTerm.toLowerCase());
  });
  
  // Toggle integration status
  const toggleIntegrationStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      
      // API call to update integration status
      const response = await fetch(`/api/integrations/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update integration status');
      }
      
      // Update local state
      setIntegrations(prevIntegrations => 
        prevIntegrations.map(integration => 
          integration.id === id ? { ...integration, status: newStatus } : integration
        )
      );
      
      toast.success(t('admin.integrations.statusUpdated'));
    } catch (error) {
      console.error('Error updating integration status:', error);
      toast.error(t('admin.integrations.statusUpdateError', { error: error.message }));
    }
  };
  
  // Sync integration data
  const syncIntegration = async (id) => {
    try {
      setLoading(true);
      
      // API call to sync integration
      const response = await fetch(`/api/integrations/${id}/sync`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        throw new Error('Failed to sync integration');
      }
      
      // Update local state
      setIntegrations(prevIntegrations => 
        prevIntegrations.map(integration => 
          integration.id === id ? { ...integration, lastSync: new Date().toISOString() } : integration
        )
      );
      
      toast.success(t('admin.integrations.syncSuccess'));
    } catch (error) {
      console.error('Error syncing integration:', error);
      toast.error(t('admin.integrations.syncError', { error: error.message }));
    } finally {
      setLoading(false);
    }
  };
  
  // Delete integration
  const deleteIntegration = async (id) => {
    try {
      // API call to delete integration
      const response = await fetch(`/api/integrations/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete integration');
      }
      
      // Update local state
      setIntegrations(prevIntegrations => 
        prevIntegrations.filter(integration => integration.id !== id)
      );
      
      toast.success(t('admin.integrations.deleteSuccess'));
    } catch (error) {
      console.error('Error deleting integration:', error);
      toast.error(t('admin.integrations.deleteError', { error: error.message }));
    }
  };
  
  // Render integrations tab
  const renderIntegrationsTab = () => {
    return (
      <div className="integrations-tab">
        <div className="integrations-header">
          <div className="search-filter">
            <div className="search-input">
              <FaSearch />
              <input 
                type="text" 
                placeholder={t('admin.integrations.searchIntegrations')} 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label>{t('admin.integrations.filterByType')}:</label>
              <select 
                value={integrationFilter} 
                onChange={(e) => setIntegrationFilter(e.target.value)}
              >
                <option value="all">{t('admin.integrations.all')}</option>
                <option value="payment">{t('admin.integrations.payment')}</option>
                <option value="email">{t('admin.integrations.email')}</option>
                <option value="analytics">{t('admin.integrations.analytics')}</option>
                <option value="video">{t('admin.integrations.video')}</option>
                <option value="communication">{t('admin.integrations.communication')}</option>
                <option value="automation">{t('admin.integrations.automation')}</option>
              </select>
            </div>
          </div>
          <button className="add-integration-btn">
            <FaPlus /> {t('admin.integrations.addIntegration')}
          </button>
        </div>
        
        <div className="active-integrations">
          <h3>{t('admin.integrations.activeIntegrations')}</h3>
          
          {filteredIntegrations.length === 0 ? (
            <div className="empty-state">
              <p>{t('admin.integrations.noIntegrationsFound')}</p>
            </div>
          ) : (
            <div className="integrations-grid">
              {filteredIntegrations.map(integration => (
                <div key={integration.id} className={`integration-card status-${integration.status}`}>
                  <div className="integration-header">
                    <div className="integration-icon">
                      <img src={`/images/integrations/${integration.name.toLowerCase()}.svg`} alt={integration.name} />
                    </div>
                    <div className="integration-status">
                      {integration.status === 'active' && <span className="status active"><FaCheck /> {t('admin.integrations.active')}</span>}
                      {integration.status === 'inactive' && <span className="status inactive">{t('admin.integrations.inactive')}</span>}
                      {integration.status === 'error' && <span className="status error"><FaExclamationTriangle /> {t('admin.integrations.error')}</span>}
                    </div>
                  </div>
                  
                  <div className="integration-body">
                    <h4 className="integration-name">{integration.name}</h4>
                    <div className="integration-type">{t(`admin.integrations.${integration.type}`)}</div>
                    
                    <div className="integration-details">
                      <div className="detail-item">
                        <span className="detail-label">{t('admin.integrations.connectedSince')}:</span>
                        <span className="detail-value">{new Date(integration.connectedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">{t('admin.integrations.lastSync')}:</span>
                        <span className="detail-value">{new Date(integration.lastSync).toLocaleString()}</span>
                      </div>
                      {integration.error && (
                        <div className="detail-item error">
                          <span className="detail-label">{t('admin.integrations.error')}:</span>
                          <span className="detail-value">{integration.error}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="integration-actions">
                    <button 
                      className="action-btn toggle-status"
                      onClick={() => toggleIntegrationStatus(integration.id, integration.status)}
                    >
                      {integration.status === 'active' 
                        ? t('admin.integrations.deactivate') 
                        : t('admin.integrations.activate')}
                    </button>
                    <button 
                      className="action-btn sync"
                      onClick={() => syncIntegration(integration.id)}
                      disabled={integration.status !== 'active'}
                    >
                      <FaSync /> {t('admin.integrations.sync')}
                    </button>
                    <button 
                      className="action-btn edit"
                    >
                      <FaEdit /> {t('admin.integrations.configure')}
                    </button>
                    <button 
                      className="action-btn delete"
                      onClick={() => deleteIntegration(integration.id)}
                    >
                      <FaTrash /> {t('admin.integrations.remove')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="available-integrations">
          <h3>{t('admin.integrations.availableIntegrations')}</h3>
          
          <div className="integrations-categories">
            <button className={`category-btn ${integrationFilter === 'all' ? 'active' : ''}`} onClick={() => setIntegrationFilter('all')}>
              {t('admin.integrations.all')}
            </button>
            <button className={`category-btn ${integrationFilter === 'payment' ? 'active' : ''}`} onClick={() => setIntegrationFilter('payment')}>
              {t('admin.integrations.payment')}
            </button>
            <button className={`category-btn ${integrationFilter === 'email' ? 'active' : ''}`} onClick={() => setIntegrationFilter('email')}>
              {t('admin.integrations.email')}
            </button>
            <button className={`category-btn ${integrationFilter === 'analytics' ? 'active' : ''}`} onClick={() => setIntegrationFilter('analytics')}>
              {t('admin.integrations.analytics')}
            </button>
            <button className={`category-btn ${integrationFilter === 'video' ? 'active' : ''}`} onClick={() => setIntegrationFilter('video')}>
              {t('admin.integrations.video')}
            </button>
            <button className={`category-btn ${integrationFilter === 'communication' ? 'active' : ''}`} onClick={() => setIntegrationFilter('communication')}>
              {t('admin.integrations.communication')}
            </button>
            <button className={`category-btn ${integrationFilter === 'automation' ? 'active' : ''}`} onClick={() => setIntegrationFilter('automation')}>
              {t('admin.integrations.automation')}
            </button>
          </div>
          
          {filteredAvailableIntegrations.length === 0 ? (
            <div className="empty-state">
              <p>{t('admin.integrations.noIntegrationsFound')}</p>
            </div>
          ) : (
            <div className="available-integrations-grid">
              {filteredAvailableIntegrations.map(integration => (
                <div key={integration.id} className={`available-integration-card ${integration.popular ? 'popular' : ''} ${integration.alreadyInstalled ? 'installed' : ''}`}>
                  {integration.popular && <div className="popular-badge">{t('admin.integrations.popular')}</div>}
                  
                  <div className="integration-icon">
                    <img src={`/images/integrations/${integration.icon}`} alt={integration.name} />
                  </div>
                  
                  <div className="integration-info">
                    <h4 className="integration-name">{integration.name}</h4>
                    <div className="integration-description">{integration.description}</div>
                    <div className="integration-category">{t(`admin.integrations.${integration.category}`)}</div>
                  </div>
                  
                  <div className="integration-action">
                    {integration.alreadyInstalled ? (
                      <button className="installed-btn" disabled>
                        {t('admin.integrations.installed')}
                      </button>
                    ) : (
                      <button className="install-btn">
                        {t('admin.integrations.install')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };
  
  return (
    <div className="integration-hub">
      <div className="integration-hub-header">
        <h2>{t('admin.integrations.title')}</h2>
        <p>{t('admin.integrations.subtitle')}</p>
      </div>
      
      <div className="integration-hub-tabs">
        <button 
          className={`tab-btn ${activeTab === 'integrations' ? 'active' : ''}`}
          onClick={() => handleTabChange('integrations')}
        >
          <span className="tab-icon"><FaPlug /></span>
          <span className="tab-label">{t('admin.integrations.integrations')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'api' ? 'active' : ''}`}
          onClick={() => handleTabChange('api')}
        >
          <span className="tab-icon"><FaChartLine /></span>
          <span className="tab-label">{t('admin.integrations.apiUsage')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'webhooks' ? 'active' : ''}`}
          onClick={() => handleTabChange('webhooks')}
        >
          <span className="tab-icon"><FaExchangeAlt /></span>
          <span className="tab-label">{t('admin.integrations.webhooks')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'oauth' ? 'active' : ''}`}
          onClick={() => handleTabChange('oauth')}
        >
          <span className="tab-icon"><FaKey /></span>
          <span className="tab-label">{t('admin.integrations.oauthApps')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'health' ? 'active' : ''}`}
          onClick={() => handleTabChange('health')}
        >
          <span className="tab-icon"><FaHeartbeat /></span>
          <span className="tab-label">{t('admin.integrations.healthMonitoring')}</span>
        </button>
      </div>
      
      <div className="integration-hub-content">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>{t('admin.integrations.loading')}</p>
          </div>
        ) : (
          <>
            {activeTab === 'integrations' && renderIntegrationsTab()}
            
            {activeTab === 'api' && (
              <div className="api-usage-tab">
                <div className="api-usage-summary">
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.integrations.totalRequests')}</div>
                    <div className="summary-value">{apiUsage.totalRequests.toLocaleString()}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.integrations.requestsToday')}</div>
                    <div className="summary-value">{apiUsage.requestsToday.toLocaleString()}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.integrations.requestsThisMonth')}</div>
                    <div className="summary-value">{apiUsage.requestsThisMonth.toLocaleString()}</div>
                  </div>
                  <div className="summary-card status-card">
                    <div className="summary-title">{t('admin.integrations.rateLimit')}</div>
                    <div className={`summary-status ${apiUsage.rateLimitReached ? 'error' : 'success'}`}>
                      {apiUsage.rateLimitReached ? t('admin.integrations.rateLimitReached') : t('admin.integrations.rateLimitOk')}
                    </div>
                  </div>
                </div>
                
                <div className="api-usage-endpoints">
                  <h3>{t('admin.integrations.usageByEndpoint')}</h3>
                  
                  <div className="endpoints-table">
                    <table>
                      <thead>
                        <tr>
                          <th>{t('admin.integrations.endpoint')}</th>
                          <th>{t('admin.integrations.requestCount')}</th>
                          <th>{t('admin.integrations.percentage')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {apiUsage.usageByEndpoint.map((endpoint, index) => (
                          <tr key={index}>
                            <td>{endpoint.endpoint}</td>
                            <td>{endpoint.count.toLocaleString()}</td>
                            <td>
                              <div className="percentage-bar">
                                <div 
                                  className="percentage-fill" 
                                  style={{ width: `${endpoint.percentage}%` }}
                                ></div>
                                <span>{endpoint.percentage.toFixed(1)}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className="api-usage-actions">
                  <button className="action-btn">
                    {t('admin.integrations.downloadReport')}
                  </button>
                  <button className="action-btn">
                    {t('admin.integrations.viewApiDocs')}
                  </button>
                  <button className="action-btn">
                    {t('admin.integrations.manageApiKeys')}
                  </button>
                </div>
              </div>
            )}
            
            {activeTab === 'webhooks' && (
              <div className="webhooks-tab">
                <div className="webhooks-header">
                  <h3>{t('admin.integrations.webhooks')}</h3>
                  <button className="add-webhook-btn">
                    <FaPlus /> {t('admin.integrations.addWebhook')}
                  </button>
                </div>
                
                {webhooks.length === 0 ? (
                  <div className="empty-state">
                    <p>{t('admin.integrations.noWebhooksFound')}</p>
                  </div>
                ) : (
                  <div className="webhooks-list">
                    {webhooks.map(webhook => (
                      <div key={webhook.id} className={`webhook-item ${webhook.active ? 'active' : 'inactive'}`}>
                        <div className="webhook-header">
                          <div className="webhook-name">{webhook.name}</div>
                          <div className="webhook-status">
                            {webhook.active ? (
                              <span className="status active"><FaCheck /> {t('admin.integrations.active')}</span>
                            ) : (
                              <span className="status inactive">{t('admin.integrations.inactive')}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="webhook-details">
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.url')}:</span>
                            <span className="detail-value">{webhook.url}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.events')}:</span>
                            <span className="detail-value">
                              {webhook.events.map(event => (
                                <span key={event} className="event-tag">{event}</span>
                              ))}
                            </span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.createdAt')}:</span>
                            <span className="detail-value">{new Date(webhook.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.lastTriggered')}:</span>
                            <span className="detail-value">{new Date(webhook.lastTriggered).toLocaleString()}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.successRate')}:</span>
                            <span className="detail-value">
                              <div className="success-rate">
                                <div 
                                  className={`rate-fill ${webhook.successRate > 95 ? 'high' : webhook.successRate > 80 ? 'medium' : 'low'}`} 
                                  style={{ width: `${webhook.successRate}%` }}
                                ></div>
                                <span>{webhook.successRate}%</span>
                              </div>
                            </span>
                          </div>
                        </div>
                        
                        <div className="webhook-actions">
                          <button className="action-btn toggle">
                            {webhook.active ? t('admin.integrations.deactivate') : t('admin.integrations.activate')}
                          </button>
                          <button className="action-btn edit">
                            <FaEdit /> {t('admin.integrations.edit')}
                          </button>
                          <button className="action-btn test">
                            {t('admin.integrations.testWebhook')}
                          </button>
                          <button className="action-btn delete">
                            <FaTrash /> {t('admin.integrations.delete')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'oauth' && (
              <div className="oauth-tab">
                <div className="oauth-header">
                  <h3>{t('admin.integrations.oauthApplications')}</h3>
                  <button className="add-oauth-btn">
                    <FaPlus /> {t('admin.integrations.createApplication')}
                  </button>
                </div>
                
                {oauthApps.length === 0 ? (
                  <div className="empty-state">
                    <p>{t('admin.integrations.noOauthAppsFound')}</p>
                  </div>
                ) : (
                  <div className="oauth-apps-list">
                    {oauthApps.map(app => (
                      <div key={app.id} className={`oauth-app-item ${app.active ? 'active' : 'inactive'}`}>
                        <div className="oauth-app-header">
                          <div className="oauth-app-name">{app.name}</div>
                          <div className="oauth-app-status">
                            {app.active ? (
                              <span className="status active"><FaCheck /> {t('admin.integrations.active')}</span>
                            ) : (
                              <span className="status inactive">{t('admin.integrations.inactive')}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="oauth-app-details">
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.clientId')}:</span>
                            <span className="detail-value">{app.clientId}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.clientSecret')}:</span>
                            <span className="detail-value">{app.clientSecret}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.redirectUris')}:</span>
                            <span className="detail-value">
                              {app.redirectUris.map((uri, index) => (
                                <span key={index} className="uri-tag">{uri}</span>
                              ))}
                            </span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.scopes')}:</span>
                            <span className="detail-value">
                              {app.scopes.map(scope => (
                                <span key={scope} className="scope-tag">{scope}</span>
                              ))}
                            </span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.createdAt')}:</span>
                            <span className="detail-value">{new Date(app.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.lastUsed')}:</span>
                            <span className="detail-value">{new Date(app.lastUsed).toLocaleString()}</span>
                          </div>
                        </div>
                        
                        <div className="oauth-app-actions">
                          <button className="action-btn toggle">
                            {app.active ? t('admin.integrations.deactivate') : t('admin.integrations.activate')}
                          </button>
                          <button className="action-btn edit">
                            <FaEdit /> {t('admin.integrations.edit')}
                          </button>
                          <button className="action-btn reset">
                            {t('admin.integrations.resetSecret')}
                          </button>
                          <button className="action-btn delete">
                            <FaTrash /> {t('admin.integrations.delete')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'health' && (
              <div className="health-monitoring-tab">
                <div className="health-status-summary">
                  <div className={`overall-status status-${healthStatus.overall}`}>
                    <div className="status-label">{t('admin.integrations.overallStatus')}</div>
                    <div className="status-value">
                      {healthStatus.overall === 'healthy' && (
                        <><FaCheck className="status-icon" /> {t('admin.integrations.healthy')}</>
                      )}
                      {healthStatus.overall === 'degraded' && (
                        <><FaExclamationTriangle className="status-icon" /> {t('admin.integrations.degraded')}</>
                      )}
                      {healthStatus.overall === 'down' && (
                        <><FaExclamationTriangle className="status-icon" /> {t('admin.integrations.down')}</>
                      )}
                    </div>
                  </div>
                  
                  <div className="status-actions">
                    <button className="action-btn refresh">
                      <FaSync /> {t('admin.integrations.refreshStatus')}
                    </button>
                    <button className="action-btn history">
                      {t('admin.integrations.viewHistory')}
                    </button>
                  </div>
                </div>
                
                <div className="services-status">
                  <h3>{t('admin.integrations.servicesStatus')}</h3>
                  
                  <div className="services-grid">
                    {healthStatus.services.map((service, index) => (
                      <div key={index} className={`service-card status-${service.status}`}>
                        <div className="service-header">
                          <div className="service-name">{service.name}</div>
                          <div className="service-status">
                            {service.status === 'healthy' && (
                              <span className="status healthy"><FaCheck /> {t('admin.integrations.healthy')}</span>
                            )}
                            {service.status === 'degraded' && (
                              <span className="status degraded"><FaExclamationTriangle /> {t('admin.integrations.degraded')}</span>
                            )}
                            {service.status === 'down' && (
                              <span className="status down"><FaExclamationTriangle /> {t('admin.integrations.down')}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="service-details">
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.lastChecked')}:</span>
                            <span className="detail-value">{new Date(service.lastChecked).toLocaleString()}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.responseTime')}:</span>
                            <span className="detail-value">
                              {service.responseTime > 0 ? `${service.responseTime}ms` : '-'}
                            </span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.integrations.uptime')}:</span>
                            <span className="detail-value">{service.uptime}%</span>
                          </div>
                          {service.message && (
                            <div className="detail-item message">
                              <span className="detail-label">{t('admin.integrations.message')}:</span>
                              <span className="detail-value">{service.message}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="service-actions">
                          <button className="action-btn check">
                            {t('admin.integrations.checkNow')}
                          </button>
                          <button className="action-btn view">
                            <FaExternalLinkAlt /> {t('admin.integrations.viewDetails')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default IntegrationHub;
