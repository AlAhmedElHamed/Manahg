import React, { createContext, useState, useContext, useEffect } from 'react';

// Create the language context
const LanguageContext = createContext();

// Create a provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [direction, setDirection] = useState('ltr');
  
  // Function to change language
  const changeLanguage = (lang) => {
    setLanguage(lang);
    
    // Set direction based on language
    if (['ar', 'he', 'fa', 'ur'].includes(lang)) {
      setDirection('rtl');
    } else {
      setDirection('ltr');
    }
    
    // Store language preference in localStorage
    localStorage.setItem('preferredLanguage', lang);
  };
  
  // Initialize language from localStorage on component mount
  useEffect(() => {
    const storedLanguage = localStorage.getItem('preferredLanguage');
    if (storedLanguage) {
      changeLanguage(storedLanguage);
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
