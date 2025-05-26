import React, {useState, useEffect, useCallback} from 'react';
import { FaSave, FaUndo, FaUpload, FaEye, FaPalette, FaBuilding, FaImage, FaFont, FaGlobe, FaEnvelope, FaCheck } from 'react-icons/fa';
import './WhiteLabeling.css';

const WhiteLabeling = () => {
  const [activeTab, setActiveTab] = useState('branding');
  const [settings, setSettings] = useState({});
  const [previewMode, setPreviewMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState('global');
  
  // Fetch settings and organizations
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockSettings = {
      global: {
        branding: {
          siteName: 'CourseFunnels',
          logo: '/assets/images/logo.png',
          favicon: '/assets/images/favicon.ico',
          primaryColor: '#3f51b5',
          secondaryColor: '#f50057',
          accentColor: '#00bcd4',
          fontFamily: 'Roboto, sans-serif',
          customCSS: ''
        },
        customization: {
          loginPage: {
            backgroundImage: '/assets/images/login-bg.jpg',
            welcomeMessage: 'Welcome to CourseFunnels',
            showLogo: true,
            showSocialLogin: true
          },
          emails: {
            headerLogo: '/assets/images/email-logo.png',
            footerText: '© 2025 CourseFunnels. All rights reserved.',
            primaryColor: '#3f51b5',
            useCustomTemplates: false
          },
          domains: {
            customDomain: '',
            sslEnabled: true,
            redirects: []
          }
        }
      },
      org1: {
        branding: {
          siteName: 'TechAcademy',
          logo: '/assets/images/org1-logo.png',
          favicon: '/assets/images/org1-favicon.ico',
          primaryColor: '#2196f3',
          secondaryColor: '#ff9800',
          accentColor: '#4caf50',
          fontFamily: 'Montserrat, sans-serif',
          customCSS: '.header { box-shadow: 0 2px 10px rgba(0,0,0,0.1); }'
        },
        customization: {
          loginPage: {
            backgroundImage: '/assets/images/org1-login-bg.jpg',
            welcomeMessage: 'Welcome to TechAcademy',
            showLogo: true,
            showSocialLogin: true
          },
          emails: {
            headerLogo: '/assets/images/org1-email-logo.png',
            footerText: '© 2025 TechAcademy. All rights reserved.',
            primaryColor: '#2196f3',
            useCustomTemplates: true
          },
          domains: {
            customDomain: 'learn.techacademy.com',
            sslEnabled: true,
            redirects: [
              { from: 'courses.techacademy.com', to: 'learn.techacademy.com' }
            ]
          }
        }
      },
      org2: {
        branding: {
          siteName: 'Business School Pro',
          logo: '/assets/images/org2-logo.png',
          favicon: '/assets/images/org2-favicon.ico',
          primaryColor: '#673ab7',
          secondaryColor: '#ffc107',
          accentColor: '#009688',
          fontFamily: 'Poppins, sans-serif',
          customCSS: ''
        },
        customization: {
          loginPage: {
            backgroundImage: '/assets/images/org2-login-bg.jpg',
            welcomeMessage: 'Welcome to Business School Pro',
            showLogo: true,
            showSocialLogin: false
          },
          emails: {
            headerLogo: '/assets/images/org2-email-logo.png',
            footerText: '© 2025 Business School Pro. All rights reserved.',
            primaryColor: '#673ab7',
            useCustomTemplates: true
          },
          domains: {
            customDomain: 'learn.bizschoolpro.com',
            sslEnabled: true,
            redirects: []
          }
        }
      }
    };
    
    const mockOrganizations = [
      { id: 'global', name: 'Global Settings' },
      { id: 'org1', name: 'TechAcademy' },
      { id: 'org2', name: 'Business School Pro' }
    ];
    
    setSettings(mockSettings);
    setOrganizations(mockOrganizations);
  }, []);
  
  // Handle setting change
  const handleSettingChange = (section, field, value) => {
    setSettings(prevSettings => ({
      ...prevSettings,
      [selectedOrg]: {
        ...prevSettings[selectedOrg],
        [section]: {
          ...prevSettings[selectedOrg][section],
          [field]: value
        }
      }
    }));
    
    setHasChanges(true);
  };
  
  // Handle nested setting change
  const handleNestedSettingChange = (section, subsection, field, value) => {
    setSettings(prevSettings => ({
      ...prevSettings,
      [selectedOrg]: {
        ...prevSettings[selectedOrg],
        [section]: {
          ...prevSettings[selectedOrg][section],
          [subsection]: {
            ...prevSettings[selectedOrg][section][subsection],
            [field]: value
          }
        }
      }
    }));
    
    setHasChanges(true);
  };
  
  // Save settings
  const saveSettings = () => {
    // In a real app, this would make an API call to save the settings
    console.log('Saving settings:', settings[selectedOrg]);
    setHasChanges(false);
    
    // Show success message
    alert('Settings saved successfully!');
  };
  
  // Reset settings
  const resetSettings = () => {
    // In a real app, this would fetch the original settings from the server
    if (window.confirm('Are you sure you want to reset all changes?')) {
      // Reload settings
      console.log('Resetting settings');
      setHasChanges(false);
    }
  };
  
  // Get organization name by ID
  const getOrgName = (orgId) => {
    const org = organizations.find(o => o.id === orgId);
    return org ? org.name : orgId;
  };
  
  // Render branding tab
  const renderBrandingTab = () => {
    const brandingSettings = settings[selectedOrg]?.branding || {};
    
    return (
      <div className="settings-section">
        <div className="settings-group">
          <h3>Basic Branding</h3>
          
          <div className="form-group">
            <label>Site Name</label>
            <input 
              type="text" 
              value={brandingSettings.siteName || ''} 
              onChange={(e) => handleSettingChange('branding', 'siteName', e.target.value)}
              placeholder="Your site name"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Logo</label>
              <div className="file-upload-container">
                <div className="current-file">
                  {brandingSettings.logo && (
                    <img 
                      src={brandingSettings.logo} 
                      alt="Logo" 
                      className="preview-image"
                    />
                  )}
                </div>
                <div className="file-upload">
                  <input type="file" id="logo-upload" accept="image/*" />
                  <label htmlFor="logo-upload">
                    <FaUpload /> Choose File
                  </label>
                </div>
              </div>
              <div className="field-note">Recommended size: 200x50px, PNG or SVG format</div>
            </div>
            
            <div className="form-group">
              <label>Favicon</label>
              <div className="file-upload-container">
                <div className="current-file">
                  {brandingSettings.favicon && (
                    <img 
                      src={brandingSettings.favicon} 
                      alt="Favicon" 
                      className="preview-image small"
                    />
                  )}
                </div>
                <div className="file-upload">
                  <input type="file" id="favicon-upload" accept="image/x-icon,image/png" />
                  <label htmlFor="favicon-upload">
                    <FaUpload /> Choose File
                  </label>
                </div>
              </div>
              <div className="field-note">Recommended size: 32x32px, ICO or PNG format</div>
            </div>
          </div>
        </div>
        
        <div className="settings-group">
          <h3>Color Scheme</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Primary Color</label>
              <div className="color-picker">
                <input 
                  type="color" 
                  value={brandingSettings.primaryColor || '#3f51b5'} 
                  onChange={(e) => handleSettingChange('branding', 'primaryColor', e.target.value)}
                />
                <input 
                  type="text" 
                  value={brandingSettings.primaryColor || '#3f51b5'} 
                  onChange={(e) => handleSettingChange('branding', 'primaryColor', e.target.value)}
                  placeholder="#000000"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Secondary Color</label>
              <div className="color-picker">
                <input 
                  type="color" 
                  value={brandingSettings.secondaryColor || '#f50057'} 
                  onChange={(e) => handleSettingChange('branding', 'secondaryColor', e.target.value)}
                />
                <input 
                  type="text" 
                  value={brandingSettings.secondaryColor || '#f50057'} 
                  onChange={(e) => handleSettingChange('branding', 'secondaryColor', e.target.value)}
                  placeholder="#000000"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Accent Color</label>
              <div className="color-picker">
                <input 
                  type="color" 
                  value={brandingSettings.accentColor || '#00bcd4'} 
                  onChange={(e) => handleSettingChange('branding', 'accentColor', e.target.value)}
                />
                <input 
                  type="text" 
                  value={brandingSettings.accentColor || '#00bcd4'} 
                  onChange={(e) => handleSettingChange('branding', 'accentColor', e.target.value)}
                  placeholder="#000000"
                />
              </div>
            </div>
          </div>
          
          <div className="color-preview">
            <div className="color-sample primary" style={{ backgroundColor: brandingSettings.primaryColor }}></div>
            <div className="color-sample secondary" style={{ backgroundColor: brandingSettings.secondaryColor }}></div>
            <div className="color-sample accent" style={{ backgroundColor: brandingSettings.accentColor }}></div>
          </div>
        </div>
        
        <div className="settings-group">
          <h3>Typography</h3>
          
          <div className="form-group">
            <label>Font Family</label>
            <select 
              value={brandingSettings.fontFamily || 'Roboto, sans-serif'} 
              onChange={(e) => handleSettingChange('branding', 'fontFamily', e.target.value)}
            >
              <option value="Roboto, sans-serif">Roboto</option>
              <option value="Open Sans, sans-serif">Open Sans</option>
              <option value="Montserrat, sans-serif">Montserrat</option>
              <option value="Poppins, sans-serif">Poppins</option>
              <option value="Lato, sans-serif">Lato</option>
              <option value="Source Sans Pro, sans-serif">Source Sans Pro</option>
            </select>
          </div>
          
          <div className="font-preview" style={{ fontFamily: brandingSettings.fontFamily }}>
            <div className="font-sample heading">Heading Text Sample</div>
            <div className="font-sample body">This is a sample paragraph text to demonstrate how the selected font family will look on your site. It includes different sizes and weights to give you a better idea of the typography.</div>
          </div>
        </div>
        
        <div className="settings-group">
          <h3>Advanced Customization</h3>
          
          <div className="form-group">
            <label>Custom CSS</label>
            <textarea 
              value={brandingSettings.customCSS || ''} 
              onChange={(e) => handleSettingChange('branding', 'customCSS', e.target.value)}
              placeholder="Enter custom CSS rules here..."
              rows="6"
            ></textarea>
            <div className="field-note">Custom CSS will be applied to all pages. Use with caution.</div>
          </div>
        </div>
      </div>
    );
  };
  
  // Render customization tab
  const renderCustomizationTab = () => {
    const customizationSettings = settings[selectedOrg]?.customization || {};
    
    return (
      <div className="settings-section">
        <div className="settings-group">
          <h3>Login Page</h3>
          
          <div className="form-group">
            <label>Background Image</label>
            <div className="file-upload-container">
              <div className="current-file">
                {customizationSettings.loginPage?.backgroundImage && (
                  <img 
                    src={customizationSettings.loginPage.backgroundImage} 
                    alt="Login Background" 
                    className="preview-image wide"
                  />
                )}
              </div>
              <div className="file-upload">
                <input type="file" id="bg-upload" accept="image/*" />
                <label htmlFor="bg-upload">
                  <FaUpload /> Choose File
                </label>
              </div>
            </div>
            <div className="field-note">Recommended size: 1920x1080px, JPG or PNG format</div>
          </div>
          
          <div className="form-group">
            <label>Welcome Message</label>
            <input 
              type="text" 
              value={customizationSettings.loginPage?.welcomeMessage || ''} 
              onChange={(e) => handleNestedSettingChange('customization', 'loginPage', 'welcomeMessage', e.target.value)}
              placeholder="Welcome message for login page"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="show-logo" 
                checked={customizationSettings.loginPage?.showLogo || false} 
                onChange={(e) => handleNestedSettingChange('customization', 'loginPage', 'showLogo', e.target.checked)}
              />
              <label htmlFor="show-logo">Show Logo on Login Page</label>
            </div>
            
            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                id="show-social" 
                checked={customizationSettings.loginPage?.showSocialLogin || false} 
                onChange={(e) => handleNestedSettingChange('customization', 'loginPage', 'showSocialLogin', e.target.checked)}
              />
              <label htmlFor="show-social">Enable Social Login Options</label>
            </div>
          </div>
        </div>
        
        <div className="settings-group">
          <h3>Email Templates</h3>
          
          <div className="form-group">
            <label>Email Header Logo</label>
            <div className="file-upload-container">
              <div className="current-file">
                {customizationSettings.emails?.headerLogo && (
                  <img 
                    src={customizationSettings.emails.headerLogo} 
                    alt="Email Logo" 
                    className="preview-image"
                  />
                )}
              </div>
              <div className="file-upload">
                <input type="file" id="email-logo-upload" accept="image/*" />
                <label htmlFor="email-logo-upload">
                  <FaUpload /> Choose File
                </label>
              </div>
            </div>
            <div className="field-note">Recommended size: 200x50px, PNG format</div>
          </div>
          
          <div className="form-group">
            <label>Email Footer Text</label>
            <input 
              type="text" 
              value={customizationSettings.emails?.footerText || ''} 
              onChange={(e) => handleNestedSettingChange('customization', 'emails', 'footerText', e.target.value)}
              placeholder="Copyright text for email footer"
            />
          </div>
          
          <div className="form-group">
            <label>Email Primary Color</label>
            <div className="color-picker">
              <input 
                type="color" 
                value={customizationSettings.emails?.primaryColor || '#3f51b5'} 
                onChange={(e) => handleNestedSettingChange('customization', 'emails', 'primaryColor', e.target.value)}
              />
              <input 
                type="text" 
                value={customizationSettings.emails?.primaryColor || '#3f51b5'} 
                onChange={(e) => handleNestedSettingChange('customization', 'emails', 'primaryColor', e.target.value)}
                placeholder="#000000"
              />
            </div>
          </div>
          
          <div className="form-group checkbox-group">
            <input 
              type="checkbox" 
              id="custom-templates" 
              checked={customizationSettings.emails?.useCustomTemplates || false} 
              onChange={(e) => handleNestedSettingChange('customization', 'emails', 'useCustomTemplates', e.target.checked)}
            />
            <label htmlFor="custom-templates">Use Custom Email Templates</label>
          </div>
          
          {customizationSettings.emails?.useCustomTemplates && (
            <div className="template-buttons">
              <button className="secondary-button">
                <FaEnvelope /> Edit Welcome Email
              </button>
              <button className="secondary-button">
                <FaEnvelope /> Edit Password Reset Email
              </button>
              <button className="secondary-button">
                <FaEnvelope /> Edit Invoice Email
              </button>
            </div>
          )}
        </div>
        
        <div className="settings-group">
          <h3>Custom Domain</h3>
          
          <div className="form-group">
            <label>Custom Domain</label>
            <input 
              type="text" 
              value={customizationSettings.domains?.customDomain || ''} 
              onChange={(e) => handleNestedSettingChange('customization', 'domains', 'customDomain', e.target.value)}
              placeholder="e.g., learn.yourcompany.com"
            />
            <div className="field-note">Enter your custom domain without http:// or https://</div>
          </div>
          
          <div className="form-group checkbox-group">
            <input 
              type="checkbox" 
              id="ssl-enabled" 
              checked={customizationSettings.domains?.sslEnabled || false} 
              onChange={(e) => handleNestedSettingChange('customization', 'domains', 'sslEnabled', e.target.checked)}
            />
            <label htmlFor="ssl-enabled">Enable SSL for Custom Domain</label>
          </div>
          
          <div className="domain-instructions">
            <h4>DNS Configuration</h4>
            <p>To set up your custom domain, add the following DNS records at your domain registrar:</p>
            <div className="dns-records">
              <div className="dns-record">
                <div className="record-type">CNAME</div>
                <div className="record-host">learn</div>
                <div className="record-value">custom.coursefunnels.com</div>
              </div>
              <div className="dns-record">
                <div className="record-type">TXT</div>
                <div className="record-host">_cf-verify.learn</div>
                <div className="record-value">verify-domain-12345abcde</div>
              </div>
            </div>
          </div>
          
          <div className="form-group">
            <label>Domain Redirects</label>
            <div className="redirects-list">
              {customizationSettings.domains?.redirects?.map((redirect, index) => (
                <div key={index} className="redirect-item">
                  <input 
                    type="text" 
                    value={redirect.from} 
                    placeholder="From domain"
                    readOnly
                  />
                  <span className="redirect-arrow">→</span>
                  <input 
                    type="text" 
                    value={redirect.to} 
                    placeholder="To domain"
                    readOnly
                  />
                  <button className="icon-button danger">×</button>
                </div>
              ))}
              <div className="redirect-item">
                <input 
                  type="text" 
                  placeholder="From domain"
                />
                <span className="redirect-arrow">→</span>
                <input 
                  type="text" 
                  placeholder="To domain"
                />
                <button className="icon-button success">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // Render organization settings tab
  const renderOrganizationTab = () => {
    return (
      <div className="settings-section">
        <div className="settings-group">
          <h3>Organization Settings</h3>
          
          <div className="form-group">
            <label>Default Organization</label>
            <select>
              <option value="">None (Use Global Settings)</option>
              {organizations.filter(org => org.id !== 'global').map(org => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
            <div className="field-note">New users will be assigned to this organization by default</div>
          </div>
          
          <div className="form-group checkbox-group">
            <input type="checkbox" id="org-signup" />
            <label htmlFor="org-signup">Allow Organization Selection During Signup</label>
          </div>
          
          <div className="form-group checkbox-group">
            <input type="checkbox" id="org-isolation" />
            <label htmlFor="org-isolation">Enable Organization Data Isolation</label>
            <div className="field-note">When enabled, users can only access content within their organization</div>
          </div>
        </div>
        
        <div className="settings-group">
          <h3>Organizations</h3>
          
          <div className="organizations-list">
            {organizations.filter(org => org.id !== 'global').map(org => (
              <div key={org.id} className="organization-item">
                <div className="organization-info">
                  <div className="organization-name">{org.name}</div>
                  <div className="organization-domain">
                    {settings[org.id]?.customization?.domains?.customDomain || 'No custom domain'}
                  </div>
                </div>
                <div className="organization-actions">
                  <button className="icon-button" title="Edit Organization">
                    <FaEye />
                  </button>
                </div>
              </div>
            ))}
            
            <button className="add-organization-button">
              <FaBuilding /> Add Organization
            </button>
          </div>
        </div>
        
        <div className="settings-group">
          <h3>Organization Features</h3>
          
          <div className="feature-toggles">
            <div className="feature-toggle">
              <div className="feature-info">
                <div className="feature-name">Custom Branding</div>
                <div className="feature-description">Allow organizations to customize their branding</div>
              </div>
              <div className="toggle-switch">
                <input type="checkbox" id="feature-branding" defaultChecked />
                <label htmlFor="feature-branding"></label>
              </div>
            </div>
            
            <div className="feature-toggle">
              <div className="feature-info">
                <div className="feature-name">Custom Domain</div>
                <div className="feature-description">Allow organizations to use their own domain</div>
              </div>
              <div className="toggle-switch">
                <input type="checkbox" id="feature-domain" defaultChecked />
                <label htmlFor="feature-domain"></label>
              </div>
            </div>
            
            <div className="feature-toggle">
              <div className="feature-info">
                <div className="feature-name">Custom Email Templates</div>
                <div className="feature-description">Allow organizations to customize email templates</div>
              </div>
              <div className="toggle-switch">
                <input type="checkbox" id="feature-email" defaultChecked />
                <label htmlFor="feature-email"></label>
              </div>
            </div>
            
            <div className="feature-toggle">
              <div className="feature-info">
                <div className="feature-name">User Management</div>
                <div className="feature-description">Allow organizations to manage their own users</div>
              </div>
              <div className="toggle-switch">
                <input type="checkbox" id="feature-users" defaultChecked />
                <label htmlFor="feature-users"></label>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="white-labeling">
      <div className="white-labeling-header">
        <div className="header-content">
          <h2>White Labeling</h2>
          
          <div className="organization-selector">
            <label><FaBuilding /> Organization:</label>
            <select 
              value={selectedOrg} 
              onChange={(e) => setSelectedOrg(e.target.value)}
            >
              {organizations.map(org => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="tab-navigation">
          <button 
            className={activeTab === 'branding' ? 'active' : ''} 
            onClick={() => setActiveTab('branding')}
          >
            <FaPalette /> Branding
          </button>
          <button 
            className={activeTab === 'customization' ? 'active' : ''} 
            onClick={() => setActiveTab('customization')}
          >
            <FaImage /> Customization
          </button>
          <button 
            className={activeTab === 'organization' ? 'active' : ''} 
            onClick={() => setActiveTab('organization')}
          >
            <FaBuilding /> Organization Settings
          </button>
        </div>
      </div>
      
      <div className="white-labeling-content">
        {activeTab === 'branding' && renderBrandingTab()}
        {activeTab === 'customization' && renderCustomizationTab()}
        {activeTab === 'organization' && renderOrganizationTab()}
      </div>
      
      <div className="white-labeling-footer">
        <div className="preview-toggle">
          <button 
            className={`preview-button ${previewMode ? 'active' : ''}`}
            onClick={() => setPreviewMode(!previewMode)}
          >
            <FaEye /> {previewMode ? 'Exit Preview' : 'Preview Changes'}
          </button>
        </div>
        
        <div className="action-buttons">
          {hasChanges && (
            <button 
              className="reset-button"
              onClick={resetSettings}
            >
              <FaUndo /> Reset Changes
            </button>
          )}
          
          <button 
            className="save-button"
            onClick={saveSettings}
            disabled={!hasChanges}
          >
            <FaSave /> Save Settings
          </button>
        </div>
      </div>
      
      {previewMode && (
        <div className="preview-overlay">
          <div className="preview-header">
            <div className="preview-title">Preview Mode</div>
            <button 
              className="close-preview"
              onClick={() => setPreviewMode(false)}
            >
              Exit Preview
            </button>
          </div>
          <div className="preview-frame">
            <div className="preview-message">
              <FaCheck /> Preview mode is active. Changes are not saved yet.
            </div>
            <iframe 
              title="Preview" 
              src="about:blank"
              className="preview-iframe"
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhiteLabeling;
