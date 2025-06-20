import React, { createContext, useState, useContext, useEffect } from 'react';
import i18n from '../localization/i18n';
import { changeLanguage as i18nChangeLanguage } from '../localization/i18n';

// Create the language context
const LanguageContext = createContext();

// Create a provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [direction, setDirection] = useState('ltr');
  
  // Function to change language
  const changeLanguage = (lang) => {
    // Update the language state
    setLanguage(lang);
    
    // Set direction based on language
    if (['ar', 'he', 'fa', 'ur'].includes(lang)) {
      setDirection('rtl');
    } else {
      setDirection('ltr');
    }
    
    // Call i18n's changeLanguage function to update translations
    i18nChangeLanguage(lang);
    
    // Store language preference in localStorage
    localStorage.setItem('preferredLanguage', lang);
  };
  
  // Initialize language from localStorage or i18n on component mount
  useEffect(() => {
    // First check i18n's current language
    const currentLng = i18n.language || localStorage.getItem('i18nextLng') || 'en';
    
    // Set the initial language state based on i18n
    setLanguage(currentLng);
    
    // Set direction based on language
    if (['ar', 'he', 'fa', 'ur'].includes(currentLng)) {
      setDirection('rtl');
      document.documentElement.dir = 'rtl';
    } else {
      setDirection('ltr');
      document.documentElement.dir = 'ltr';
    }
  }, []);
  
  return (
    <LanguageContext.Provider value={{ language, direction, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;
