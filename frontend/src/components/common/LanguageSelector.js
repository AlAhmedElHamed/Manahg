import React, { useCallback } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTranslation } from 'react-i18next';
 


/**
 * A reusable language selector component that can be placed anywhere in the application
 */
const LanguageSelector = ({ variant = 'dropdown', size = 'medium', className = '' }) => {
  const { t } = useTranslation('courses');
  const { language, changeLanguage, direction } = useLanguage();
  
  // List of supported languages
  const supportedLanguages = [
    { code: 'en', name: 'English', flag: '🇺🇸', direction: 'ltr' },
    { code: 'fr', name: 'Français', flag: '🇫🇷', direction: 'ltr' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪', direction: 'ltr' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦', direction: 'rtl' },
  ];

  // Determine the CSS classes based on variant and size
  const getClasses = () => {
    const baseClasses = 'language-selector';
    const variantClasses = {
      dropdown: 'language-selector--dropdown',
      buttons: 'language-selector--buttons',
      minimal: 'language-selector--minimal'
    };
    const sizeClasses = {
      small: 'language-selector--small',
      medium: 'language-selector--medium',
      large: 'language-selector--large'
    };
    
    return `${baseClasses} ${variantClasses[variant] || ''} ${sizeClasses[size] || ''} ${className}`;
  };

  // Render dropdown variant
  if (variant === 'dropdown') {
    return (
      <div className={getClasses()}>
        <select 
          value={language} 
          onChange={(e) => changeLanguage(e.target.value)}
          className="language-selector__dropdown"
          aria-label={t('common.language')}
        >
          {supportedLanguages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.flag} {lang.name}
            </option>
          ))}
        </select>
      </div>
    );
  }

  // Render buttons variant
  if (variant === 'buttons') {
    return (
      <div className={getClasses()}>
        {supportedLanguages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            className={`language-selector__button ${language === lang.code ? 'language-selector__button--active' : ''}`}
            aria-label={lang.name}
            title={lang.name}
          >
            <span className="language-selector__flag">{lang.flag}</span>
            <span className="language-selector__name">{lang.name}</span>
          </button>
        ))}
      </div>
    );
  }

  // Render minimal variant (just flags)
  return (
    <div className={getClasses()}>
      {supportedLanguages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => changeLanguage(lang.code)}
          className={`language-selector__button-minimal ${language === lang.code ? 'language-selector__button-minimal--active' : ''}`}
          aria-label={lang.name}
          title={lang.name}
        >
          <span className="language-selector__flag">{lang.flag}</span>
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;

