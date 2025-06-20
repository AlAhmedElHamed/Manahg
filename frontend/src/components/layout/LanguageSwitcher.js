import React, {useState, useRef, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import './LanguageSwitcher.css';
 


const LanguageSwitcher = () => {
  const { t } = useTranslation('courses');
  const { language, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
  const dropdownRef = useRef(null);
  
  const handleClickOutside = useCallback((event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  }, []);
  
  // Available languages
  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' }
  ];
  
  const handleLanguageChange = (languageCode) => {
    // Pass the language code directly to the changeLanguage function
    changeLanguage(languageCode);
    setIsOpen(false);
  };
  
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };
  
  // Close dropdown when clicking outside
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClickOutside]);
  
  // Get current language display
  const getCurrentLanguageDisplay = () => {
    const currentLang = languages.find(lang => lang.code === language) || languages[0];
    return (
      <>
        <span className="language-flag">{currentLang.flag}</span>
        <span className="language-name">{currentLang.name}</span>
      </>
    );
  };
  
  return (
    <div className="language-switcher" ref={dropdownRef}>
      <button 
        className="language-switcher-button" 
        onClick={toggleDropdown}
        aria-label={t('common.language')}
        aria-expanded={isOpen}
      >
        {getCurrentLanguageDisplay()}
        <span className={`dropdown-arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </button>
      
      {isOpen && (
        <div className="language-dropdown">
          <div className="language-dropdown-header">
            {t('common.language')}
          </div>
          <ul className="language-list">
            {languages.map((lang) => (
              <li 
                key={lang.code} 
                className={`language-item ${language === lang.code ? 'active' : ''}`}
                onClick={() => handleLanguageChange(lang.code)}
              >
                <span className="language-flag">{lang.flag}</span>
                <span className="language-name">{lang.name}</span>
                {language === lang.code && (
                  <span className="language-selected">✓</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;

