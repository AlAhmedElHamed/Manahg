import React, {createContext, useState, useContext, useEffect, useCallback} from 'react';
import '../styles/rtl.css';
import '../styles/arabic.css';

// Create language context
const LanguageContext = createContext();

// Language provider component
export const LanguageProvider = ({ children }) => {
  // Get saved language from localStorage or default to Arabic
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem('language');
    return savedLanguage || 'Arabic';
  });

  // Set direction based on language
  const [direction, setDirection] = useState(() => {
    const savedLanguage = localStorage.getItem('language');
    return savedLanguage === 'Arabic' || !savedLanguage ? 'rtl' : 'ltr';
  });

  // Update direction and document attributes when language changes
  useEffect(() => {
    if (language === 'Arabic') {
      setDirection('rtl');
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
      document.body.classList.add('rtl-layout');
      
      // Add Arabic font from Google Fonts if not already present
      if (!document.getElementById('arabic-font')) {
        const link = document.createElement('link');
        link.id = 'arabic-font';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&family=Cairo:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;500;700&display=swap';
        document.head.appendChild(link);
      }
    } else {
      setDirection('ltr');
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = language === 'French' ? 'fr' : 'en';
      document.body.classList.remove('rtl-layout');
    }
    
    // Save language preference to localStorage
    localStorage.setItem('language', language);
  }, [language]);

  // Function to change language
  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage);
    
    // Force a reload to ensure all components update properly
    // This helps with components that don't properly re-render with language changes
    window.location.reload();
  };

  return (
    <LanguageContext.Provider value={{ language, direction, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
