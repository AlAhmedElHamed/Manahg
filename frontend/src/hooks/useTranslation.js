import { useLanguage } from '../context/LanguageContext';
import translations from '../translations';

// Custom hook to get translations based on current language
export const useTranslation = () => {
  const { language } = useLanguage();
  
  // Get translations for current language
  const t = (key) => {
    if (!translations[language] || !translations[language][key]) {
      // Fallback to English if translation not found
      return translations.English[key] || key;
    }
    return translations[language][key];
  };
  
  return { t };
};
