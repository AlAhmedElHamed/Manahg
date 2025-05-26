import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { 
  FaSave, 
  FaUndo, 
  FaEye, 
  FaUpload, 
  FaTrash, 
  FaPalette, 
  FaImage, 
  FaEnvelope, 
  FaCode,
  FaPlus,
  FaFileImage,
  FaFileAlt,
  FaFilePdf,
  FaFileVideo,
  FaFileAudio,
  FaDownload,
  FaLink
} from 'react-icons/fa';
import './WhiteLabeling.css';

const WhiteLabeling = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('theme');
  const [activeEmailTemplate, setActiveEmailTemplate] = useState('welcome');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Theme state
  const [themeSettings, setThemeSettings] = useState({
    primaryColor: '#3498db',
    secondaryColor: '#2ecc71',
    accentColor: '#e74c3c',
    textPrimaryColor: '#333333',
    textSecondaryColor: '#7f8c8d',
    backgroundColor: '#ffffff',
    cardBackgroundColor: '#f8f9fa',
    borderColor: '#e0e0e0',
    borderRadius: '4',
    buttonRadius: '4',
    cardRadius: '8',
    fontPrimary: 'Inter',
    fontSecondary: 'Roboto',
    fontSize: '16',
    spacing: '8'
  });
  
  // Logo state
  const [logoSettings, setLogoSettings] = useState({
    mainLogo: null,
    mainLogoUrl: '',
    favicon: null,
    faviconUrl: '',
    emailLogo: null,
    emailLogoUrl: '',
    mobileLogo: null,
    mobileLogoUrl: ''
  });
  
  // Custom CSS state
  const [customCSS, setCustomCSS] = useState('');
  
  // Email templates state
  const [emailTemplates, setEmailTemplates] = useState({
    welcome: '',
    passwordReset: '',
    courseEnrollment: '',
    courseCompletion: '',
    receipt: '',
    newsletter: ''
  });
  
  // Branding assets state
  const [assets, setAssets] = useState([
    { id: 1, name: 'Brand Guidelines.pdf', type: 'pdf', size: '2.4 MB', uploaded: '2025-04-15', url: '#' },
    { id: 2, name: 'Logo Pack.zip', type: 'zip', size: '5.1 MB', uploaded: '2025-04-15', url: '#' },
    { id: 3, name: 'Social Media Banner.png', type: 'image', size: '1.8 MB', uploaded: '2025-04-20', url: '#' },
    { id: 4, name: 'Product Demo.mp4', type: 'video', size: '18.2 MB', uploaded: '2025-04-22', url: '#' },
    { id: 5, name: 'Brand Colors.json', type: 'json', size: '12 KB', uploaded: '2025-04-25', url: '#' },
  ]);
  
  // Preview state
  const [previewMode, setPreviewMode] = useState(false);
  
  
const fetchSettings = useCallback(async () => { {
      try {
        setLoading(true);
        // In a real implementation, this would be an API call
        // For now, we'll use the default values
        
        // Simulate API call delay
        setTimeout(() => {
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching white labeling settings:', error);
        toast.error(t('admin.whiteLabeling.fetchError'));
        setLoading(false);
      }
    }, []);\n\n  useEffect(() => {
    // Fetch white labeling settings
    
    
    fetchSettings();
  }, [t, fetchSettings]);
  
  // Handle theme settings change
  const handleThemeChange = (e) => {
    const { name, value } = e.target;
    setThemeSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle logo upload
  const handleLogoUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      toast.error(t('admin.whiteLabeling.invalidFileType'));
      return;
    }
    
    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error(t('admin.whiteLabeling.fileTooLarge'));
      return;
    }
    
    // Create URL for preview
    const url = URL.createObjectURL(file);
    
    setLogoSettings(prev => ({
      ...prev,
      [type]: file,
      [`${type}Url`]: url
    }));
  };
  
  // Handle custom CSS change
  const handleCSSChange = (e) => {
    setCustomCSS(e.target.value);
  };
  
  // Handle email template change
  const handleEmailTemplateChange = (e, template) => {
    setEmailTemplates(prev => ({
      ...prev,
      [template]: e.target.value
    }));
  };
  
  // Save settings
  const saveSettings = async () => {
    try {
      setSaving(true);
      
      // In a real implementation, this would be an API call
      // For now, we'll just simulate a delay
      
      setTimeout(() => {
        toast.success(t('admin.whiteLabeling.saveSuccess'));
        setSaving(false);
      }, 1500);
    } catch (error) {
      console.error('Error saving white labeling settings:', error);
      toast.error(t('admin.whiteLabeling.saveError'));
      setSaving(false);
    }
  };
  
  // Reset settings to default
  const resetSettings = () => {
    // Show confirmation dialog
    if (window.confirm(t('admin.whiteLabeling.resetConfirmation'))) {
      // Reset all settings to default
      setThemeSettings({
        primaryColor: '#3498db',
        secondaryColor: '#2ecc71',
        accentColor: '#e74c3c',
        textPrimaryColor: '#333333',
        textSecondaryColor: '#7f8c8d',
        backgroundColor: '#ffffff',
        cardBackgroundColor: '#f8f9fa',
        borderColor: '#e0e0e0',
        borderRadius: '4',
        buttonRadius: '4',
        cardRadius: '8',
        fontPrimary: 'Inter',
        fontSecondary: 'Roboto',
        fontSize: '16',
        spacing: '8'
      });
      
      setLogoSettings({
        mainLogo: null,
        mainLogoUrl: '',
        favicon: null,
        faviconUrl: '',
        emailLogo: null,
        emailLogoUrl: '',
        mobileLogo: null,
        mobileLogoUrl: ''
      });
      
      setCustomCSS('');
      
      setEmailTemplates({
        welcome: '',
        passwordReset: '',
        courseEnrollment: '',
        courseCompletion: '',
        receipt: '',
        newsletter: ''
      });
      
      toast.info(t('admin.whiteLabeling.resetSuccess'));
    }
  };
  
  // Toggle preview mode
  const togglePreviewMode = () => {
    setPreviewMode(!previewMode);
  };
  
  // Render tabs
  const renderTabs = () => {
    return (
      <div className="white-labeling-tabs">
        <button 
          className={`tab-btn ${activeTab === 'theme' ? 'active' : ''}`}
          onClick={() => setActiveTab('theme')}
        >
          <span className="tab-icon"><FaPalette /></span>
          {t('admin.whiteLabeling.tabs.theme')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'logos' ? 'active' : ''}`}
          onClick={() => setActiveTab('logos')}
        >
          <span className="tab-icon"><FaImage /></span>
          {t('admin.whiteLabeling.tabs.logos')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'css' ? 'active' : ''}`}
          onClick={() => setActiveTab('css')}
        >
          <span className="tab-icon"><FaCode /></span>
          {t('admin.whiteLabeling.tabs.css')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'assets' ? 'active' : ''}`}
          onClick={() => setActiveTab('assets')}
        >
          <span className="tab-icon"><FaImage /></span>
          {t('admin.whiteLabeling.tabs.assets')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
          onClick={() => setActiveTab('email')}
        >
          <span className="tab-icon"><FaEnvelope /></span>
          {t('admin.whiteLabeling.tabs.email')}
        </button>
      </div>
    );
  };
  
  // Render theme settings tab
  const renderThemeTab = () => {
    return (
      <div className="theme-settings-tab">
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.colorSettings')}</h3>
          <div className="color-grid">
            <div className="color-item">
              <label>{t('admin.whiteLabeling.primaryColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="primaryColor" 
                  value={themeSettings.primaryColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="primaryColor" 
                  value={themeSettings.primaryColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.secondaryColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="secondaryColor" 
                  value={themeSettings.secondaryColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="secondaryColor" 
                  value={themeSettings.secondaryColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.accentColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="accentColor" 
                  value={themeSettings.accentColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="accentColor" 
                  value={themeSettings.accentColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.textPrimaryColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="textPrimaryColor" 
                  value={themeSettings.textPrimaryColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="textPrimaryColor" 
                  value={themeSettings.textPrimaryColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.textSecondaryColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="textSecondaryColor" 
                  value={themeSettings.textSecondaryColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="textSecondaryColor" 
                  value={themeSettings.textSecondaryColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.backgroundColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="backgroundColor" 
                  value={themeSettings.backgroundColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="backgroundColor" 
                  value={themeSettings.backgroundColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.cardBackgroundColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="cardBackgroundColor" 
                  value={themeSettings.cardBackgroundColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="cardBackgroundColor" 
                  value={themeSettings.cardBackgroundColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
            <div className="color-item">
              <label>{t('admin.whiteLabeling.borderColor')}</label>
              <div className="color-input-wrapper">
                <input 
                  type="color" 
                  name="borderColor" 
                  value={themeSettings.borderColor} 
                  onChange={handleThemeChange}
                />
                <input 
                  type="text" 
                  name="borderColor" 
                  value={themeSettings.borderColor} 
                  onChange={handleThemeChange}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.typographySettings')}</h3>
          <div className="typography-grid">
            <div className="input-group">
              <label>{t('admin.whiteLabeling.primaryFont')}</label>
              <select 
                name="fontPrimary" 
                value={themeSettings.fontPrimary} 
                onChange={handleThemeChange}
              >
                <option value="Inter">Inter</option>
                <option value="Roboto">Roboto</option>
                <option value="Open Sans">Open Sans</option>
                <option value="Lato">Lato</option>
                <option value="Montserrat">Montserrat</option>
                <option value="Poppins">Poppins</option>
                <option value="Source Sans Pro">Source Sans Pro</option>
                <option value="Nunito">Nunito</option>
              </select>
            </div>
            <div className="input-group">
              <label>{t('admin.whiteLabeling.secondaryFont')}</label>
              <select 
                name="fontSecondary" 
                value={themeSettings.fontSecondary} 
                onChange={handleThemeChange}
              >
                <option value="Inter">Inter</option>
                <option value="Roboto">Roboto</option>
                <option value="Open Sans">Open Sans</option>
                <option value="Lato">Lato</option>
                <option value="Montserrat">Montserrat</option>
                <option value="Poppins">Poppins</option>
                <option value="Source Sans Pro">Source Sans Pro</option>
                <option value="Nunito">Nunito</option>
              </select>
            </div>
            <div className="input-group">
              <label>{t('admin.whiteLabeling.baseFontSize')}</label>
              <div className="range-input">
                <input 
                  type="range" 
                  name="fontSize" 
                  min="12" 
                  max="20" 
                  value={themeSettings.fontSize} 
                  onChange={handleThemeChange}
                />
                <span>{themeSettings.fontSize}px</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.layoutSettings')}</h3>
          <div className="layout-grid">
            <div className="input-group">
              <label>{t('admin.whiteLabeling.borderRadius')}</label>
              <div className="range-input">
                <input 
                  type="range" 
                  name="borderRadius" 
                  min="0" 
                  max="16" 
                  value={themeSettings.borderRadius} 
                  onChange={handleThemeChange}
                />
                <span>{themeSettings.borderRadius}px</span>
              </div>
            </div>
            <div className="input-group">
              <label>{t('admin.whiteLabeling.buttonRadius')}</label>
              <div className="range-input">
                <input 
                  type="range" 
                  name="buttonRadius" 
                  min="0" 
                  max="24" 
                  value={themeSettings.buttonRadius} 
                  onChange={handleThemeChange}
                />
                <span>{themeSettings.buttonRadius}px</span>
              </div>
            </div>
            <div className="input-group">
              <label>{t('admin.whiteLabeling.cardRadius')}</label>
              <div className="range-input">
                <input 
                  type="range" 
                  name="cardRadius" 
                  min="0" 
                  max="24" 
                  value={themeSettings.cardRadius} 
                  onChange={handleThemeChange}
                />
                <span>{themeSettings.cardRadius}px</span>
              </div>
            </div>
            <div className="input-group">
              <label>{t('admin.whiteLabeling.baseSpacing')}</label>
              <div className="range-input">
                <input 
                  type="range" 
                  name="spacing" 
                  min="4" 
                  max="16" 
                  value={themeSettings.spacing} 
                  onChange={handleThemeChange}
                />
                <span>{themeSettings.spacing}px</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render logos tab
  const renderLogosTab = () => {
    return (
      <div className="logos-tab">
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.mainLogo')}</h3>
          <div className="logo-upload-area">
            <div className="logo-preview">
              {logoSettings.mainLogoUrl ? (
                <img src={logoSettings.mainLogoUrl} alt="Main Logo" />
              ) : (
                <div className="empty-logo">
                  <FaImage />
                  <span>{t('admin.whiteLabeling.noLogoUploaded')}</span>
                </div>
              )}
            </div>
            <div className="logo-actions">
              <label className="upload-btn">
                <FaUpload /> {t('admin.whiteLabeling.uploadLogo')}
                <input 
                  type="file" 
                  accept="image/png,image/jpeg,image/svg+xml" 
                  onChange={(e) => handleLogoUpload(e, 'mainLogo')} 
                  hidden 
                />
              </label>
              {logoSettings.mainLogoUrl && (
                <button 
                  className="remove-btn"
                  onClick={() => {
                    setLogoSettings(prev => ({
                      ...prev,
                      mainLogo: null,
                      mainLogoUrl: ''
                    }));
                  }}
                >
                  <FaTrash /> {t('admin.whiteLabeling.removeLogo')}
                </button>
              )}
            </div>
          </div>
          <div className="logo-requirements">
            <p>{t('admin.whiteLabeling.logoRequirements')}</p>
            <ul>
              <li>{t('admin.whiteLabeling.logoFormat')}</li>
              <li>{t('admin.whiteLabeling.logoSize')}</li>
              <li>{t('admin.whiteLabeling.logoResolution')}</li>
            </ul>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.favicon')}</h3>
          <div className="logo-upload-area">
            <div className="favicon-preview">
              {logoSettings.faviconUrl ? (
                <img src={logoSettings.faviconUrl} alt="Favicon" />
              ) : (
                <div className="empty-logo">
                  <FaImage />
                  <span>{t('admin.whiteLabeling.noFaviconUploaded')}</span>
                </div>
              )}
            </div>
            <div className="logo-actions">
              <label className="upload-btn">
                <FaUpload /> {t('admin.whiteLabeling.uploadFavicon')}
                <input 
                  type="file" 
                  accept="image/png,image/x-icon,image/svg+xml" 
                  onChange={(e) => handleLogoUpload(e, 'favicon')} 
                  hidden 
                />
              </label>
              {logoSettings.faviconUrl && (
                <button 
                  className="remove-btn"
                  onClick={() => {
                    setLogoSettings(prev => ({
                      ...prev,
                      favicon: null,
                      faviconUrl: ''
                    }));
                  }}
                >
                  <FaTrash /> {t('admin.whiteLabeling.removeFavicon')}
                </button>
              )}
            </div>
          </div>
          <div className="logo-requirements">
            <p>{t('admin.whiteLabeling.faviconRequirements')}</p>
            <ul>
              <li>{t('admin.whiteLabeling.faviconFormat')}</li>
              <li>{t('admin.whiteLabeling.faviconSize')}</li>
            </ul>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.emailLogo')}</h3>
          <div className="logo-upload-area">
            <div className="logo-preview">
              {logoSettings.emailLogoUrl ? (
                <img src={logoSettings.emailLogoUrl} alt="Email Logo" />
              ) : (
                <div className="empty-logo">
                  <FaImage />
                  <span>{t('admin.whiteLabeling.noLogoUploaded')}</span>
                </div>
              )}
            </div>
            <div className="logo-actions">
              <label className="upload-btn">
                <FaUpload /> {t('admin.whiteLabeling.uploadLogo')}
                <input 
                  type="file" 
                  accept="image/png,image/jpeg,image/svg+xml" 
                  onChange={(e) => handleLogoUpload(e, 'emailLogo')} 
                  hidden 
                />
              </label>
              {logoSettings.emailLogoUrl && (
                <button 
                  className="remove-btn"
                  onClick={() => {
                    setLogoSettings(prev => ({
                      ...prev,
                      emailLogo: null,
                      emailLogoUrl: ''
                    }));
                  }}
                >
                  <FaTrash /> {t('admin.whiteLabeling.removeLogo')}
                </button>
              )}
            </div>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.mobileLogo')}</h3>
          <div className="logo-upload-area">
            <div className="logo-preview">
              {logoSettings.mobileLogoUrl ? (
                <img src={logoSettings.mobileLogoUrl} alt="Mobile Logo" />
              ) : (
                <div className="empty-logo">
                  <FaImage />
                  <span>{t('admin.whiteLabeling.noLogoUploaded')}</span>
                </div>
              )}
            </div>
            <div className="logo-actions">
              <label className="upload-btn">
                <FaUpload /> {t('admin.whiteLabeling.uploadLogo')}
                <input 
                  type="file" 
                  accept="image/png,image/jpeg,image/svg+xml" 
                  onChange={(e) => handleLogoUpload(e, 'mobileLogo')} 
                  hidden 
                />
              </label>
              {logoSettings.mobileLogoUrl && (
                <button 
                  className="remove-btn"
                  onClick={() => {
                    setLogoSettings(prev => ({
                      ...prev,
                      mobileLogo: null,
                      mobileLogoUrl: ''
                    }));
                  }}
                >
                  <FaTrash /> {t('admin.whiteLabeling.removeLogo')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // Render custom CSS tab
  const renderCSSTab = () => {
    return (
      <div className="css-tab">
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.customCSS')}</h3>
          <p className="section-description">{t('admin.whiteLabeling.customCSSDescription')}</p>
          
          <div className="code-editor-container">
            <textarea
              className="code-editor"
              value={customCSS}
              onChange={handleCSSChange}
              placeholder={t('admin.whiteLabeling.cssPlaceholder')}
              spellCheck="false"
            ></textarea>
          </div>
          
          <div className="css-tips">
            <h4>{t('admin.whiteLabeling.cssTips')}</h4>
            <ul>
              <li>{t('admin.whiteLabeling.cssTip1')}</li>
              <li>{t('admin.whiteLabeling.cssTip2')}</li>
              <li>{t('admin.whiteLabeling.cssTip3')}</li>
            </ul>
          </div>
          
          <div className="css-variables">
            <h4>{t('admin.whiteLabeling.availableVariables')}</h4>
            <div className="variables-grid">
              <div className="variable-item">
                <code>--primary</code>
                <span>{t('admin.whiteLabeling.primaryColorVar')}</span>
              </div>
              <div className="variable-item">
                <code>--secondary</code>
                <span>{t('admin.whiteLabeling.secondaryColorVar')}</span>
              </div>
              <div className="variable-item">
                <code>--accent</code>
                <span>{t('admin.whiteLabeling.accentColorVar')}</span>
              </div>
              <div className="variable-item">
                <code>--text-primary</code>
                <span>{t('admin.whiteLabeling.textPrimaryVar')}</span>
              </div>
              <div className="variable-item">
                <code>--text-secondary</code>
                <span>{t('admin.whiteLabeling.textSecondaryVar')}</span>
              </div>
              <div className="variable-item">
                <code>--background</code>
                <span>{t('admin.whiteLabeling.backgroundVar')}</span>
              </div>
              <div className="variable-item">
                <code>--card-bg</code>
                <span>{t('admin.whiteLabeling.cardBackgroundVar')}</span>
              </div>
              <div className="variable-item">
                <code>--border-color</code>
                <span>{t('admin.whiteLabeling.borderColorVar')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // Render branding assets tab
  const renderAssetsTab = () => {
    
    // Get file icon based on type
    const getFileIcon = (type) => {
      switch(type) {
        case 'image':
          return <FaFileImage />;
        case 'pdf':
          return <FaFilePdf />;
        case 'video':
          return <FaFileVideo />;
        case 'audio':
          return <FaFileAudio />;
        default:
          return <FaFileAlt />;
      }
    };
    
    // Handle asset upload
    const handleAssetUpload = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      // Check file size (max 20MB)
      if (file.size > 20 * 1024 * 1024) {
        toast.error(t('admin.whiteLabeling.fileTooLarge'));
        return;
      }
      
      // Get file type category
      let type = 'other';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type === 'application/pdf') type = 'pdf';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'audio';
      
      // Create new asset
      const newAsset = {
        id: Date.now(),
        name: file.name,
        type,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        uploaded: new Date().toISOString().split('T')[0],
        url: '#'
      };
      
      // Add to assets list
      setAssets(prev => [newAsset, ...prev]);
      toast.success(t('admin.whiteLabeling.assetUploaded'));
    };
    
    // Handle asset deletion
    const handleDeleteAsset = (id) => {
      if (window.confirm(t('admin.whiteLabeling.confirmDeleteAsset'))) {
        setAssets(prev => prev.filter(asset => asset.id !== id));
        toast.success(t('admin.whiteLabeling.assetDeleted'));
      }
    };
    
    return (
      <div className="assets-tab">
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.brandingAssets')}</h3>
          <p className="section-description">{t('admin.whiteLabeling.brandingAssetsDescription')}</p>
          
          <div className="asset-actions">
            <label className="upload-asset-btn">
              <FaPlus /> {t('admin.whiteLabeling.uploadAsset')}
              <input 
                type="file" 
                onChange={handleAssetUpload} 
                hidden 
              />
            </label>
          </div>
          
          <div className="assets-list">
            {assets.length === 0 ? (
              <div className="empty-state">
                <p>{t('admin.whiteLabeling.noAssetsUploaded')}</p>
              </div>
            ) : (
              <table className="assets-table">
                <thead>
                  <tr>
                    <th>{t('admin.whiteLabeling.assetName')}</th>
                    <th>{t('admin.whiteLabeling.assetType')}</th>
                    <th>{t('admin.whiteLabeling.assetSize')}</th>
                    <th>{t('admin.whiteLabeling.uploadDate')}</th>
                    <th>{t('admin.whiteLabeling.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map(asset => (
                    <tr key={asset.id}>
                      <td className="asset-name">
                        <span className="asset-icon">{getFileIcon(asset.type)}</span>
                        <span>{asset.name}</span>
                      </td>
                      <td>{asset.type}</td>
                      <td>{asset.size}</td>
                      <td>{asset.uploaded}</td>
                      <td className="asset-actions-cell">
                        <button className="asset-action-btn download">
                          <FaDownload /> {t('admin.whiteLabeling.download')}
                        </button>
                        <button className="asset-action-btn copy">
                          <FaLink /> {t('admin.whiteLabeling.copyLink')}
                        </button>
                        <button 
                          className="asset-action-btn delete"
                          onClick={() => handleDeleteAsset(asset.id)}
                        >
                          <FaTrash /> {t('admin.whiteLabeling.delete')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          
          <div className="asset-tips">
            <h4>{t('admin.whiteLabeling.assetTips')}</h4>
            <ul>
              <li>{t('admin.whiteLabeling.assetTip1')}</li>
              <li>{t('admin.whiteLabeling.assetTip2')}</li>
              <li>{t('admin.whiteLabeling.assetTip3')}</li>
            </ul>
          </div>
        </div>
      </div>
    );
  };
  
  // Render email templates tab
  const renderEmailTab = () => {
    return (
      <div className="email-tab">
        <div className="settings-section">
          <h3>{t('admin.whiteLabeling.emailTemplates')}</h3>
          <p className="section-description">{t('admin.whiteLabeling.emailTemplatesDescription')}</p>
          
          <div className="email-template-selector">
            <select 
              className="template-select"
              value={activeEmailTemplate}
              onChange={(e) => setActiveEmailTemplate(e.target.value)}
            >
              <option value="welcome">{t('admin.whiteLabeling.welcomeEmail')}</option>
              <option value="passwordReset">{t('admin.whiteLabeling.passwordResetEmail')}</option>
              <option value="courseEnrollment">{t('admin.whiteLabeling.courseEnrollmentEmail')}</option>
              <option value="courseCompletion">{t('admin.whiteLabeling.courseCompletionEmail')}</option>
              <option value="receipt">{t('admin.whiteLabeling.receiptEmail')}</option>
              <option value="newsletter">{t('admin.whiteLabeling.newsletterEmail')}</option>
            </select>
          </div>
          
          <div className="email-editor-container">
            <textarea
              className="email-editor"
              value={emailTemplates[activeEmailTemplate]}
              onChange={(e) => handleEmailTemplateChange(e, activeEmailTemplate)}
              placeholder={t('admin.whiteLabeling.emailTemplatePlaceholder')}
            ></textarea>
          </div>
          
          <div className="email-variables">
            <h4>{t('admin.whiteLabeling.availableVariables')}</h4>
            <div className="variables-grid">
              <div className="variable-item">
                <code>{'{{userName}}'}</code>
                <span>{t('admin.whiteLabeling.userNameVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{userEmail}}'}</code>
                <span>{t('admin.whiteLabeling.userEmailVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{siteName}}'}</code>
                <span>{t('admin.whiteLabeling.siteNameVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{siteUrl}}'}</code>
                <span>{t('admin.whiteLabeling.siteUrlVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{resetLink}}'}</code>
                <span>{t('admin.whiteLabeling.resetLinkVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{courseName}}'}</code>
                <span>{t('admin.whiteLabeling.courseNameVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{courseUrl}}'}</code>
                <span>{t('admin.whiteLabeling.courseUrlVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{orderNumber}}'}</code>
                <span>{t('admin.whiteLabeling.orderNumberVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{orderTotal}}'}</code>
                <span>{t('admin.whiteLabeling.orderTotalVar')}</span>
              </div>
              <div className="variable-item">
                <code>{'{{orderDate}}'}</code>
                <span>{t('admin.whiteLabeling.orderDateVar')}</span>
              </div>
            </div>
          </div>
          
          <div className="email-preview-actions">
            <button className="preview-email-btn">
              <FaEye /> {t('admin.whiteLabeling.previewEmail')}
            </button>
            <button className="send-test-btn">
              <FaEnvelope /> {t('admin.whiteLabeling.sendTestEmail')}
            </button>
            <button className="reset-template-btn">
              <FaUndo /> {t('admin.whiteLabeling.resetTemplate')}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  // Main render method
  return (
    <div className="white-labeling">
      <div className="white-labeling-header">
        <h2>{t('admin.whiteLabeling.title')}</h2>
        <p>{t('admin.whiteLabeling.description')}</p>
        
        <div className="header-actions">
          <button 
            className={`preview-btn ${previewMode ? 'active' : ''}`}
            onClick={togglePreviewMode}
          >
            <FaEye /> {previewMode ? t('admin.whiteLabeling.exitPreview') : t('admin.whiteLabeling.preview')}
          </button>
          <button 
            className="reset-btn"
            onClick={resetSettings}
          >
            <FaUndo /> {t('admin.whiteLabeling.reset')}
          </button>
          <button 
            className="save-btn"
            onClick={saveSettings}
            disabled={saving}
          >
            {saving ? <span className="spinner"></span> : <FaSave />} {t('admin.whiteLabeling.save')}
          </button>
        </div>
      </div>
      
      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>{t('admin.whiteLabeling.loading')}</p>
        </div>
      ) : (
        <>
          {renderTabs()}
          
          <div className="tab-content">
            {activeTab === 'theme' && renderThemeTab()}
            {activeTab === 'logos' && renderLogosTab()}
            {activeTab === 'css' && renderCSSTab()}
            {activeTab === 'assets' && renderAssetsTab()}
            {activeTab === 'email' && renderEmailTab()}
          </div>
        </>
      )}
    </div>
  );
};

export default WhiteLabeling;
