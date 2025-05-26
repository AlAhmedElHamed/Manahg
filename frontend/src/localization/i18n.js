import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

// Import translations
import translationEN from './locales/en/translation.json';
import translationAR from './locales/ar/translation.json';

// Resources for i18next
const resources = {
  en: {
    translation: translationEN
  },
  ar: {
    translation: translationAR
  }
};

i18n
  // Load translations from server
  .use(Backend)
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    resources,
    fallbackLng: 'en',
    debug: process.env.NODE_ENV === 'development',
    
    interpolation: {
      escapeValue: false, // React already safes from XSS
    },
    
    // Language detection options
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    
    // React options
    react: {
      useSuspense: true,
    },
  });

// Function to change the language
export const changeLanguage = (lng) => {
  i18n.changeLanguage(lng);
  
  // Set the HTML dir attribute for RTL languages
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  
  // Store the language preference
  localStorage.setItem('i18nextLng', lng);
};

// Initialize language direction on load
const currentLng = i18n.language || window.localStorage.i18nextLng || 'en';
document.documentElement.dir = currentLng === 'ar' ? 'rtl' : 'ltr';

export default i18n;
