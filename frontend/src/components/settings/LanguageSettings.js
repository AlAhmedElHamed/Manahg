import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import './LanguageSettings.css';
 


const LanguageSettings = () => {
  const { t } = useTranslation('courses');
  const { language, changeLanguage } = useLanguage();
  
  // Define supported languages directly
  const supportedLanguages = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' }
  ];

  const handleLanguageChange = (languageCode) => {
    changeLanguage(languageCode);
  };

  return (
    <div className="language-settings">
      <div className="settings-header">
        <h2>{t('settings.languageSetting')}</h2>
        <p className="settings-description">
          {t('settings.languageDescription')}
        </p>
      </div>

      <div className="settings-content">
        <div className="language-options">
          {supportedLanguages.map((lang) => (
            <div
              key={lang.code}
              className={`language-option ${
                language === lang.code ? 'active' : ''
              }`}
              onClick={() => handleLanguageChange(lang.code)}
            >
              <div className="language-option-content">
                <span className="language-flag">{lang.flag}</span>
                <div className="language-details">
                  <span className="language-name">{lang.name}</span>
                  <span className="language-native-name">{lang.nativeName}</span>
                </div>
              </div>
              {language === lang.code && (
                <span className="language-selected">
                  <i className="fas fa-check"></i>
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="language-info">
          <div className="info-card">
            <div className="info-icon">
              <i className="fas fa-info-circle"></i>
            </div>
            <div className="info-content">
              <h3>{t('settings.languageInfo')}</h3>
              <p>
                {t('settings.languageInfoDescription')}
              </p>
            </div>
          </div>
          
          {language === 'Arabic' && (
            <div className="info-card rtl-info">
              <div className="info-icon">
                <i className="fas fa-exchange-alt"></i>
              </div>
              <div className="info-content">
                <h3>{t('settings.rtlSupport')}</h3>
                <p>
                  {t('settings.rtlSupportDescription')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LanguageSettings;

