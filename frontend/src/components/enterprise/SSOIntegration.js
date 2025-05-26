import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { FaPlus, FaEdit, FaTrash, FaGoogle, FaMicrosoft, FaFacebook, FaLinkedin, FaGithub, FaApple, FaIdCard, FaKey, FaExclamationTriangle, FaInfoCircle, FaDownload } from 'react-icons/fa';
import './SSOIntegration.css';

const SSOIntegration = () => {
  const [providers, setProviders] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [activeTab, setActiveTab] = useState('providers');
  const [settings, setSettings] = useState({});
  
  
const fetchProvidersAndSettings = useCallback(async () => { {
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Mock data - would be replaced with API calls
        const mockProviders = [
          {
            id: 1,
            name: 'Google',
            type: 'oauth2',
            icon: <FaGoogle />,
            clientId: '123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',
            clientSecret: '****************************************',
            redirectUri: 'https://app.coursefunnels.com/auth/google/callback',
            scopes: ['email', 'profile'],
            active: true,
            domains: ['example.com', 'coursefunnels.com'],
            userCount: 342,
            lastSync: '2025-05-01T10:30:00Z'
          },
          {
            id: 2,
            name: 'Microsoft',
            type: 'oauth2',
            icon: <FaMicrosoft />,
            clientId: '12345678-abcd-efgh-ijkl-1234567890ab',
            clientSecret: '****************************************',
            redirectUri: 'https://app.coursefunnels.com/auth/microsoft/callback',
            scopes: ['user.read', 'email', 'profile'],
            active: true,
            domains: ['example.org'],
            userCount: 156,
            lastSync: '2025-05-10T14:45:00Z'
          },
          {
            id: 3,
            name: 'SAML Custom',
            type: 'saml',
            icon: <FaIdCard />,
            entityId: 'https://app.coursefunnels.com/saml/metadata',
            acsUrl: 'https://app.coursefunnels.com/saml/acs',
            sloUrl: 'https://app.coursefunnels.com/saml/slo',
            x509Certificate: '****************************************',
            active: true,
            domains: ['enterprise.com'],
            userCount: 89,
            lastSync: '2025-05-15T09:15:00Z'
          },
          {
            id: 4,
            name: 'GitHub',
            type: 'oauth2',
            icon: <FaGithub />,
            clientId: 'abcdef1234567890abcd',
            clientSecret: '****************************************',
            redirectUri: 'https://app.coursefunnels.com/auth/github/callback',
            scopes: ['user:email', 'read:user'],
            active: false,
            domains: [],
            userCount: 0,
            lastSync: null
          }
        ];
        
        const mockSettings = {
          defaultProvider: 'google',
          allowLocalLogin: true,
          forceSSO: false,
          autoProvision: true,
          jitProvisioning: true,
          attributeMapping: {
            email: 'email',
            firstName: 'given_name',
            lastName: 'family_name',
            role: 'role'
          },
          sessionDuration: 86400, // 24 hours in seconds
          refreshTokens: true,
          logoutBehavior: 'local-only' // options: local-only, sso-provider, all-providers
        }, []);// Fetch SSO providers and settings
  useEffect(() => {
    // Flag to track if component is mounted
    let isMounted = true;
    
    // In a real app, this would be an API call
    
        
        // Only update state if component is still mounted
        if (isMounted) {
          setProviders(mockProviders);
          setSettings(mockSettings);
        }
      } catch (error) {
        console.error('Error fetching SSO providers:', error);
        if (isMounted) {
          // Handle error state if needed
        }
      }
    };
    
    fetchProvidersAndSettings();
    
    // Cleanup function to prevent memory leaks
    return () => {
      isMounted = false;
    };
  }, []);
  
  // Get provider icon
  const getProviderIcon = (provider) => {
    if (provider.icon) {
      return provider.icon;
    }
    
    switch (provider.name.toLowerCase()) {
      case 'google':
        return <FaGoogle />;
      case 'microsoft':
      case 'azure ad':
        return <FaMicrosoft />;
      case 'facebook':
        return <FaFacebook />;
      case 'linkedin':
        return <FaLinkedin />;
      case 'github':
        return <FaGithub />;
      case 'apple':
        return <FaApple />;
      default:
        if (provider.type === 'saml') {
          return <FaIdCard />;
        }
        return <FaKey />;
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Toggle provider active status
  const toggleProviderStatus = (id) => {
    setProviders(prevProviders => 
      prevProviders.map(provider => 
        provider.id === id 
          ? { ...provider, active: !provider.active }
          : provider
      )
    );
  };
  
  // Edit provider
  const handleEditProvider = (provider) => {
    setEditingProvider(provider);
    setShowEditModal(true);
  };
  
  // Delete provider
  const handleDeleteProvider = (id) => {
    if (window.confirm('Are you sure you want to delete this SSO provider? This will affect users who sign in with this method.')) {
      setProviders(prevProviders => prevProviders.filter(provider => provider.id !== id));
    }
  };
  
  // Save settings
  const handleSaveSettings = () => {
    // In a real app, this would make an API call to save the settings
    console.log('Saving settings:', settings);
    alert('Settings saved successfully!');
  };
  
  // Render providers tab
  const renderProvidersTab = () => {
    return (
      <div className="sso-providers">
        <div className="providers-header">
          <h3>SSO Providers</h3>
          <button 
            className="add-provider-button"
            onClick={() => setShowAddModal(true)}
          >
            <FaPlus /> Add Provider
          </button>
        </div>
        
        <div className="providers-list">
          {providers.length > 0 ? (
            providers.map(provider => (
              <div key={provider.id} className={`provider-card ${!provider.active ? 'inactive' : ''}`}>
                <div className="provider-header">
                  <div className="provider-info">
                    <div className="provider-icon">
                      {getProviderIcon(provider)}
                    </div>
                    <div className="provider-details">
                      <h4 className="provider-name">{provider.name}</h4>
                      <div className="provider-type">
                        {provider.type === 'oauth2' ? 'OAuth 2.0' : 'SAML 2.0'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="provider-status">
                    <div className={`status-badge ${provider.active ? 'active' : 'inactive'}`}>
                      {provider.active ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                </div>
                
                <div className="provider-body">
                  <div className="provider-stats">
                    <div className="stat-item">
                      <span className="stat-label">Users:</span>
                      <span className="stat-value">{provider.userCount}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Last Sync:</span>
                      <span className="stat-value">{formatDate(provider.lastSync)}</span>
                    </div>
                  </div>
                  
                  {provider.domains && provider.domains.length > 0 && (
                    <div className="provider-domains">
                      <div className="domains-label">Domains:</div>
                      <div className="domains-list">
                        {provider.domains.map((domain, index) => (
                          <span key={index} className="domain-badge">{domain}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="provider-actions">
                  <button 
                    className="toggle-button"
                    onClick={() => toggleProviderStatus(provider.id)}
                  >
                    {provider.active ? 'Disable' : 'Enable'}
                  </button>
                  <button 
                    className="edit-button"
                    onClick={() => handleEditProvider(provider)}
                  >
                    <FaEdit /> Configure
                  </button>
                  <button 
                    className="delete-button"
                    onClick={() => handleDeleteProvider(provider.id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-providers">
              <p>No SSO providers configured yet. Click "Add Provider" to set up your first SSO integration.</p>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  // Render settings tab
  const renderSettingsTab = () => {
    return (
      <div className="sso-settings">
        <div className="settings-header">
          <h3>SSO Configuration</h3>
        </div>
        
        <div className="settings-form">
          <div className="settings-section">
            <h4>General Settings</h4>
            
            <div className="form-group">
              <label>Default SSO Provider</label>
              <select 
                value={settings.defaultProvider || ''}
                onChange={(e) => setSettings({...settings, defaultProvider: e.target.value})}
              >
                <option value="">None (show login page)</option>
                {providers.filter(p => p.active).map(provider => (
                  <option key={provider.id} value={provider.name.toLowerCase()}>
                    {provider.name}
                  </option>
                ))}
              </select>
              <div className="field-hint">The default provider to use when a user visits the login page</div>
            </div>
            
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="allow-local-login" 
                checked={settings.allowLocalLogin}
                onChange={(e) => setSettings({...settings, allowLocalLogin: e.target.checked})}
              />
              <label htmlFor="allow-local-login">Allow username/password login</label>
              <div className="field-hint">If disabled, users can only log in via SSO</div>
            </div>
            
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="force-sso" 
                checked={settings.forceSSO}
                onChange={(e) => setSettings({...settings, forceSSO: e.target.checked})}
              />
              <label htmlFor="force-sso">Force SSO for all users</label>
              <div className="field-hint">Redirect all login attempts to the default SSO provider</div>
            </div>
          </div>
          
          <div className="settings-section">
            <h4>User Provisioning</h4>
            
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="auto-provision" 
                checked={settings.autoProvision}
                onChange={(e) => setSettings({...settings, autoProvision: e.target.checked})}
              />
              <label htmlFor="auto-provision">Auto-provision users</label>
              <div className="field-hint">Automatically create user accounts when they log in via SSO</div>
            </div>
            
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="jit-provisioning" 
                checked={settings.jitProvisioning}
                onChange={(e) => setSettings({...settings, jitProvisioning: e.target.checked})}
                disabled={!settings.autoProvision}
              />
              <label htmlFor="jit-provisioning">Just-in-time provisioning</label>
              <div className="field-hint">Update user attributes from SSO provider on each login</div>
            </div>
            
            <div className="form-group">
              <label>Attribute Mapping</label>
              <div className="attribute-mapping">
                <div className="attribute-row">
                  <div className="attribute-label">Email:</div>
                  <input 
                    type="text" 
                    value={settings.attributeMapping?.email || 'email'}
                    onChange={(e) => setSettings({
                      ...settings, 
                      attributeMapping: {
                        ...settings.attributeMapping,
                        email: e.target.value
                      }
                    })}
                  />
                </div>
                <div className="attribute-row">
                  <div className="attribute-label">First Name:</div>
                  <input 
                    type="text" 
                    value={settings.attributeMapping?.firstName || 'given_name'}
                    onChange={(e) => setSettings({
                      ...settings, 
                      attributeMapping: {
                        ...settings.attributeMapping,
                        firstName: e.target.value
                      }
                    })}
                  />
                </div>
                <div className="attribute-row">
                  <div className="attribute-label">Last Name:</div>
                  <input 
                    type="text" 
                    value={settings.attributeMapping?.lastName || 'family_name'}
                    onChange={(e) => setSettings({
                      ...settings, 
                      attributeMapping: {
                        ...settings.attributeMapping,
                        lastName: e.target.value
                      }
                    })}
                  />
                </div>
                <div className="attribute-row">
                  <div className="attribute-label">Role:</div>
                  <input 
                    type="text" 
                    value={settings.attributeMapping?.role || 'role'}
                    onChange={(e) => setSettings({
                      ...settings, 
                      attributeMapping: {
                        ...settings.attributeMapping,
                        role: e.target.value
                      }
                    })}
                  />
                </div>
              </div>
              <div className="field-hint">Map SSO provider attributes to user profile fields</div>
            </div>
          </div>
          
          <div className="settings-section">
            <h4>Session Management</h4>
            
            <div className="form-group">
              <label>Session Duration (seconds)</label>
              <input 
                type="number" 
                value={settings.sessionDuration || 86400}
                onChange={(e) => setSettings({...settings, sessionDuration: parseInt(e.target.value)})}
                min="300"
                max="2592000"
              />
              <div className="field-hint">How long user sessions remain valid (300s minimum, 30 days maximum)</div>
            </div>
            
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="refresh-tokens" 
                checked={settings.refreshTokens}
                onChange={(e) => setSettings({...settings, refreshTokens: e.target.checked})}
              />
              <label htmlFor="refresh-tokens">Use refresh tokens</label>
              <div className="field-hint">Automatically refresh user sessions without requiring re-authentication</div>
            </div>
            
            <div className="form-group">
              <label>Logout Behavior</label>
              <select 
                value={settings.logoutBehavior || 'local-only'}
                onChange={(e) => setSettings({...settings, logoutBehavior: e.target.value})}
              >
                <option value="local-only">Local Only (logout from app only)</option>
                <option value="sso-provider">SSO Provider (logout from app and SSO provider)</option>
                <option value="all-providers">All Providers (complete single logout)</option>
              </select>
              <div className="field-hint">Determines the logout behavior when a user signs out</div>
            </div>
          </div>
          
          <div className="settings-actions">
            <button 
              className="cancel-button"
              onClick={() => {
                // Reset to original settings
                // In a real app, this would fetch the current settings from the server
              }}
            >
              Cancel
            </button>
            <button 
              className="save-button"
              onClick={handleSaveSettings}
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  // Render test tab
  const renderTestTab = () => {
    return (
      <div className="sso-test">
        <div className="test-header">
          <h3>Test SSO Integration</h3>
          <p>Verify your SSO configuration by testing the authentication flow</p>
        </div>
        
        <div className="test-providers">
          <h4>Select a provider to test</h4>
          
          <div className="test-providers-list">
            {providers.filter(p => p.active).map(provider => (
              <div key={provider.id} className="test-provider-card">
                <div className="provider-icon">
                  {getProviderIcon(provider)}
                </div>
                <div className="provider-name">{provider.name}</div>
                <button className="test-button">
                  Test Login
                </button>
              </div>
            ))}
            
            {providers.filter(p => p.active).length === 0 && (
              <div className="no-active-providers">
                <FaExclamationTriangle className="warning-icon" />
                <p>No active SSO providers to test. Please activate a provider first.</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="test-instructions">
          <h4>How to test your SSO integration</h4>
          
          <ol>
            <li>Select a provider from the list above</li>
            <li>Click "Test Login" to initiate the authentication flow</li>
            <li>You'll be redirected to the provider's login page</li>
            <li>After successful authentication, you'll be redirected back</li>
            <li>A success or error message will be displayed with details</li>
          </ol>
          
          <div className="info-box">
            <FaInfoCircle className="info-icon" />
            <div className="info-content">
              <h5>Testing Tips</h5>
              <ul>
                <li>Use a private/incognito browser window for testing</li>
                <li>Try with both existing and new user accounts</li>
                <li>Verify that user attributes are mapped correctly</li>
                <li>Test the logout flow to ensure it behaves as expected</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="sso-integration">
      <div className="sso-header">
        <h2>SSO Integration</h2>
        
        <div className="tab-navigation">
          <button 
            className={activeTab === 'providers' ? 'active' : ''} 
            onClick={() => setActiveTab('providers')}
          >
            Providers
          </button>
          <button 
            className={activeTab === 'settings' ? 'active' : ''} 
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
          <button 
            className={activeTab === 'test' ? 'active' : ''} 
            onClick={() => setActiveTab('test')}
          >
            Test
          </button>
        </div>
      </div>
      
      <div className="sso-content">
        {activeTab === 'providers' && renderProvidersTab()}
        {activeTab === 'settings' && renderSettingsTab()}
        {activeTab === 'test' && renderTestTab()}
      </div>
      
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add SSO Provider</h3>
              <button 
                className="close-button"
                onClick={() => setShowAddModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="provider-type-selection">
                <h4>Select Provider Type</h4>
                
                <div className="provider-types">
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaGoogle />
                    </div>
                    <div className="provider-type-name">Google</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaMicrosoft />
                    </div>
                    <div className="provider-type-name">Microsoft</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaGithub />
                    </div>
                    <div className="provider-type-name">GitHub</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaFacebook />
                    </div>
                    <div className="provider-type-name">Facebook</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaLinkedin />
                    </div>
                    <div className="provider-type-name">LinkedIn</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaApple />
                    </div>
                    <div className="provider-type-name">Apple</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaIdCard />
                    </div>
                    <div className="provider-type-name">SAML</div>
                  </div>
                  
                  <div className="provider-type-card">
                    <div className="provider-type-icon">
                      <FaKey />
                    </div>
                    <div className="provider-type-name">Custom OAuth</div>
                  </div>
                </div>
              </div>
              
              {/* Provider configuration form would go here */}
              <div className="provider-form">
                <p className="form-placeholder">Select a provider type to continue configuration.</p>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="cancel-button"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button className="save-button" disabled>
                Add Provider
              </button>
            </div>
          </div>
        </div>
      )}
      
      {showEditModal && editingProvider && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit {editingProvider.name}</h3>
              <button 
                className="close-button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingProvider(null);
                }}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              {editingProvider.type === 'oauth2' ? (
                <div className="oauth-config">
                  <div className="form-group">
                    <label>Client ID</label>
                    <input 
                      type="text" 
                      value={editingProvider.clientId} 
                      readOnly
                    />
                    <button className="copy-button">Copy</button>
                  </div>
                  
                  <div className="form-group">
                    <label>Client Secret</label>
                    <div className="secret-field">
                      <input 
                        type="password" 
                        value={editingProvider.clientSecret} 
                        readOnly
                      />
                      <button className="view-button">View</button>
                      <button className="copy-button">Copy</button>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Redirect URI</label>
                    <input 
                      type="text" 
                      value={editingProvider.redirectUri} 
                      readOnly
                    />
                    <button className="copy-button">Copy</button>
                    <div className="field-hint">Use this URL in your OAuth provider configuration</div>
                  </div>
                  
                  <div className="form-group">
                    <label>Scopes</label>
                    <input 
                      type="text" 
                      value={editingProvider.scopes.join(', ')} 
                    />
                    <div className="field-hint">Comma-separated list of OAuth scopes</div>
                  </div>
                  
                  <div className="form-group">
                    <label>Allowed Domains</label>
                    <input 
                      type="text" 
                      value={editingProvider.domains.join(', ')} 
                    />
                    <div className="field-hint">Restrict login to these email domains (leave empty to allow any domain)</div>
                  </div>
                </div>
              ) : (
                <div className="saml-config">
                  <div className="form-group">
                    <label>Entity ID</label>
                    <input 
                      type="text" 
                      value={editingProvider.entityId} 
                      readOnly
                    />
                    <button className="copy-button">Copy</button>
                  </div>
                  
                  <div className="form-group">
                    <label>ACS URL</label>
                    <input 
                      type="text" 
                      value={editingProvider.acsUrl} 
                      readOnly
                    />
                    <button className="copy-button">Copy</button>
                    <div className="field-hint">Assertion Consumer Service URL</div>
                  </div>
                  
                  <div className="form-group">
                    <label>SLO URL</label>
                    <input 
                      type="text" 
                      value={editingProvider.sloUrl} 
                      readOnly
                    />
                    <button className="copy-button">Copy</button>
                    <div className="field-hint">Single Logout URL</div>
                  </div>
                  
                  <div className="form-group">
                    <label>X.509 Certificate</label>
                    <textarea 
                      value={editingProvider.x509Certificate} 
                      rows="5"
                      readOnly
                    ></textarea>
                    <button className="copy-button">Copy</button>
                  </div>
                  
                  <div className="form-group">
                    <label>Allowed Domains</label>
                    <input 
                      type="text" 
                      value={editingProvider.domains.join(', ')} 
                    />
                    <div className="field-hint">Restrict login to these email domains (leave empty to allow any domain)</div>
                  </div>
                  
                  <div className="form-actions">
                    <button className="secondary-button">
                      <FaDownload /> Download Metadata
                    </button>
                  </div>
                </div>
              )}
              
              <div className="advanced-settings">
                <h4>Advanced Settings</h4>
                
                <div className="form-group checkbox-group">
                  <input 
                    type="checkbox" 
                    id="auto-provision-provider" 
                    checked={true}
                  />
                  <label htmlFor="auto-provision-provider">Auto-provision users from this provider</label>
                </div>
                
                <div className="form-group checkbox-group">
                  <input 
                    type="checkbox" 
                    id="update-profile" 
                    checked={true}
                  />
                  <label htmlFor="update-profile">Update user profile on login</label>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="cancel-button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingProvider(null);
                }}
              >
                Cancel
              </button>
              <button 
                className="save-button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingProvider(null);
                  // In a real app, this would save the changes
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

SSOIntegration.propTypes = {
  onProviderChange: PropTypes.func,
  initialProvider: PropTypes.string,
  organizationId: PropTypes.string,
  allowCustomization: PropTypes.bool
};

SSOIntegration.defaultProps = {
  onProviderChange: () => {},
  initialProvider: null,
  organizationId: null,
  allowCustomization: true
};

export default SSOIntegration;
