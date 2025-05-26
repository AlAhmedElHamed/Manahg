import React, {useState, useRef, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LanguageContext';
import './LanguageSwitcher.css';

const LanguageSwitcher = () => {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
const handleClickOutside = useCallback(() => {, [useCallback, event, dropdownRef, current, contains, target]);const dropdownRef = useRef(null);
  
  // Map between context language and i18n language code
  const languageCodeMap = {
    'English': 'en',
    'Arabic': 'ar'
  };
  
  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' }
  ];
  
  const handleLanguageChange = (languageCode) => {
    // Convert i18n language code to context language name
    const contextLanguage = languageCode === 'en' ? 'English' : 'Arabic';
    changeLanguage(contextLanguage);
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
  }, []);
  
  // Get current language display
  const getCurrentLanguageDisplay = () => {
    // Convert context language to i18n language code
    const currentLanguageCode = languageCodeMap[language] || 'en';
    const currentLang = languages.find(lang => lang.code === currentLanguageCode);
    return currentLang ? (
      <>
        <span className="language-flag">{currentLang.flag}</span>
        <span className="language-name">{currentLang.name}</span>
      </>
    ) : (
      <>
        <span className="language-flag">🇺🇸</span>
        <span className="language-name">English</span>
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
            {languages.map((language) => (
              <li 
                key={language.code} 
                className={`language-item ${languageCodeMap[language] === language.code ? 'active' : ''}`}
                onClick={() => handleLanguageChange(language.code)}
              >
                <span className="language-flag">{language.flag}</span>
                <span className="language-name">{language.name}</span>
                {languageCodeMap[language] === language.code && (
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
