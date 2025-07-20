import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import Logo from '../components/common/Logo';
import ThemeSwitcher from '../components/common/ThemeSwitcher';
import { useTranslation } from 'react-i18next';
import './LogoDemo.css';

/**
 * Logo Demo Page
 * 
 * Demonstrates the Logo component with different themes and languages
 */
const LogoDemo = () => {
  const { theme } = useTheme();
  const { language, changeLanguage } = useLanguage();
  const { t } = useTranslation('common');

  const handleLanguageToggle = () => {
    const newLanguage = language === 'ar' ? 'en' : 'ar';
    changeLanguage(newLanguage);
  };

  return (
    <div className="logo-demo">
      <div className="logo-demo-header">
        <h1>Logo Component Demo</h1>
        <p>This page demonstrates the Logo component with different themes and languages.</p>
        
        <div className="demo-controls">
          <div className="control-group">
            <label>Theme:</label>
            <ThemeSwitcher variant="dropdown" />
          </div>
          
          <div className="control-group">
            <label>Language:</label>
            <button 
              className="language-toggle-btn"
              onClick={handleLanguageToggle}
            >
              Switch to {language === 'ar' ? 'English' : 'Arabic'}
            </button>
          </div>
        </div>

        <div className="current-state">
          <p><strong>Current Theme:</strong> {theme}</p>
          <p><strong>Current Language:</strong> {language}</p>
        </div>
      </div>

      <div className="logo-demo-content">
        <div className="demo-section">
          <h2>Logo Sizes</h2>
          <div className="logo-grid">
            <div className="logo-item">
              <h3>Small (24px)</h3>
              <Logo height="24px" className="small" />
            </div>
            
            <div className="logo-item">
              <h3>Medium (40px)</h3>
              <Logo height="40px" className="medium" />
            </div>
            
            <div className="logo-item">
              <h3>Large (60px)</h3>
              <Logo height="60px" className="large" />
            </div>
            
            <div className="logo-item">
              <h3>Extra Large (80px)</h3>
              <Logo height="80px" className="extra-large" />
            </div>
          </div>
        </div>

        <div className="demo-section">
          <h2>Logo Variants</h2>
          <div className="logo-grid">
            <div className="logo-item">
              <h3>Header Logo</h3>
              <Logo className="header" />
            </div>
            
            <div className="logo-item">
              <h3>Navbar Logo</h3>
              <Logo className="navbar" />
            </div>
            
            <div className="logo-item">
              <h3>Sidebar Logo</h3>
              <Logo className="sidebar" />
            </div>
            
            <div className="logo-item">
              <h3>Footer Logo</h3>
              <Logo className="footer" />
            </div>
          </div>
        </div>

        <div className="demo-section">
          <h2>Clickable Logo</h2>
          <div className="logo-item">
            <Logo 
              height="50px"
              clickable={true}
              onClick={() => alert('Logo clicked!')}
            />
            <p>Click the logo above to test the click handler</p>
          </div>
        </div>

        <div className="demo-section">
          <h2>Logo with Custom Styling</h2>
          <div className="logo-grid">
            <div className="logo-item">
              <h3>With Border</h3>
              <Logo 
                height="50px"
                style={{ 
                  border: '2px solid var(--primary-color)', 
                  borderRadius: '8px',
                  padding: '8px'
                }}
              />
            </div>
            
            <div className="logo-item">
              <h3>With Shadow</h3>
              <Logo 
                height="50px"
                style={{ 
                  filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
                }}
              />
            </div>
          </div>
        </div>

        <div className="demo-section">
          <h2>Theme and Language Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <h3>Current Logo Path</h3>
              <p>
                {language === 'ar' 
                  ? (theme === 'dark' ? '/logo-arabic-dark.png' : '/logo-arabic-white.png')
                  : (theme === 'dark' ? '/logo-english-dark.png' : '/logo-english-white.png')
                }
              </p>
            </div>
            
            <div className="info-item">
              <h3>Alt Text</h3>
              <p>{language === 'ar' ? 'شعار منهج' : 'Manahg Logo'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoDemo;
