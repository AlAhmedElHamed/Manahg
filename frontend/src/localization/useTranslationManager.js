import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import * as TranslationManager from './TranslationManager';

/**
 * Custom hook for using the Translation Manager functionality
 * @returns {Object} Translation manager functions and state
 */
const useTranslationManager = () => {
  const { i18n } = useTranslation('courses');
  
  // Get all available languages
  const getLanguages = useCallback(() => {
    return TranslationManager.getAvailableLanguages();
  }, []);
  
  // Get the default language
  const getDefaultLanguage = useCallback(() => {
    return TranslationManager.getDefaultLanguage();
  }, []);
  
  // Get a language by its code
  const getLanguageByCode = useCallback((code) => {
    return TranslationManager.getLanguageByCode(code);
  }, []);
  
  // Get all translations for a specific language
  const getTranslations = useCallback((languageCode) => {
    return TranslationManager.getTranslations(languageCode || i18n.language || 'en');
  }, [i18n.language]);
  
  // Get a specific translation by key
  const getTranslation = useCallback((key, languageCode) => {
    return TranslationManager.getTranslation(key, languageCode || i18n.language || 'en');
  }, [i18n.language]);
  
  // Get all translation keys from a namespace
  const getTranslationKeys = useCallback((namespace, languageCode) => {
    return TranslationManager.getTranslationKeys(namespace, languageCode || i18n.language || 'en');
  }, [i18n.language]);
  
  // Get all namespaces from translations
  const getNamespaces = useCallback((languageCode) => {
    return TranslationManager.getNamespaces(languageCode || i18n.language || 'en');
  }, [i18n.language]);
  
  // Check if a translation key exists
  const hasTranslation = useCallback((key, languageCode) => {
    return TranslationManager.hasTranslation(key, languageCode || i18n.language || 'en');
  }, [i18n.language]);
  
  // Compare translations between two languages
  const compareTranslations = useCallback((sourceLanguage = 'en', targetLanguage) => {
    return TranslationManager.compareTranslations(sourceLanguage, targetLanguage || i18n.language || 'en');
  }, [i18n.language]);
  
  // Get translation statistics for a language
  const getTranslationStats = useCallback((languageCode, referenceLanguage = 'en') => {
    return TranslationManager.getTranslationStats(languageCode || i18n.language || 'en', referenceLanguage);
  }, [i18n.language]);
  
  // Get all translation statistics for all languages
  const getAllTranslationStats = useCallback((referenceLanguage = 'en') => {
    return TranslationManager.getAllTranslationStats(referenceLanguage);
  }, []);
  
  return {
    currentLanguage: i18n.language || 'en', // For backward compatibility
    getLanguages,
    getDefaultLanguage,
    getLanguageByCode,
    getTranslations,
    getTranslation,
    getTranslationKeys,
    getNamespaces,
    hasTranslation,
    compareTranslations,
    getTranslationStats,
    getAllTranslationStats
  };
};

export default useTranslationManager;

