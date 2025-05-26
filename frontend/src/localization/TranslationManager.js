/**
 * Translation Manager
 * 
 * A utility for managing translations across the application.
 * Provides functions for loading, saving, and managing translation files.
 */

import i18n from './i18n';

/**
 * Get all available languages in the system
 * @returns {Array} Array of language objects with code, name, and flag
 */
export const getAvailableLanguages = () => {
  return [
    { code: 'en', name: 'English', flag: '🇺🇸', direction: 'ltr', isDefault: true },
    { code: 'ar', name: 'العربية', flag: '🇸🇦', direction: 'rtl', isDefault: false }
  ];
};

/**
 * Get the default language
 * @returns {Object} Default language object
 */
export const getDefaultLanguage = () => {
  const languages = getAvailableLanguages();
  return languages.find(lang => lang.isDefault) || languages[0];
};

/**
 * Get a language by its code
 * @param {string} code - Language code
 * @returns {Object|null} Language object or null if not found
 */
export const getLanguageByCode = (code) => {
  const languages = getAvailableLanguages();
  return languages.find(lang => lang.code === code) || null;
};

/**
 * Get all translations for a specific language
 * @param {string} languageCode - Language code
 * @returns {Object} Translations object
 */
export const getTranslations = (languageCode) => {
  try {
    return i18n.getResourceBundle(languageCode, 'translation') || {};
  } catch (error) {
    console.error(`Error getting translations for ${languageCode}:`, error);
    return {};
  }
};

/**
 * Get a specific translation by key
 * @param {string} key - Translation key (dot notation supported)
 * @param {string} languageCode - Language code
 * @returns {string|Object|null} Translation value or null if not found
 */
export const getTranslation = (key, languageCode) => {
  try {
    const translations = getTranslations(languageCode);
    
    // Handle dot notation (e.g., 'common.save')
    if (key.includes('.')) {
      const parts = key.split('.');
      let value = translations;
      
      for (const part of parts) {
        if (value && typeof value === 'object' && part in value) {
          value = value[part];
        } else {
          return null;
        }
      }
      
      return value;
    }
    
    return translations[key] || null;
  } catch (error) {
    console.error(`Error getting translation for ${key} in ${languageCode}:`, error);
    return null;
  }
};

/**
 * Get all translation keys from a namespace
 * @param {string} namespace - Namespace (e.g., 'common', 'auth')
 * @param {string} languageCode - Language code
 * @returns {Array} Array of translation keys
 */
export const getTranslationKeys = (namespace, languageCode = 'en') => {
  try {
    const translations = getTranslations(languageCode);
    
    if (namespace) {
      const namespaceTranslations = translations[namespace];
      return namespaceTranslations ? Object.keys(namespaceTranslations) : [];
    }
    
    return Object.keys(translations);
  } catch (error) {
    console.error(`Error getting translation keys for ${namespace} in ${languageCode}:`, error);
    return [];
  }
};

/**
 * Get all namespaces from translations
 * @param {string} languageCode - Language code
 * @returns {Array} Array of namespace strings
 */
export const getNamespaces = (languageCode = 'en') => {
  try {
    const translations = getTranslations(languageCode);
    return Object.keys(translations).filter(key => 
      typeof translations[key] === 'object' && translations[key] !== null
    );
  } catch (error) {
    console.error(`Error getting namespaces for ${languageCode}:`, error);
    return [];
  }
};

/**
 * Check if a translation key exists
 * @param {string} key - Translation key (dot notation supported)
 * @param {string} languageCode - Language code
 * @returns {boolean} True if the key exists
 */
export const hasTranslation = (key, languageCode) => {
  return getTranslation(key, languageCode) !== null;
};

/**
 * Compare translations between two languages
 * @param {string} sourceLanguage - Source language code
 * @param {string} targetLanguage - Target language code
 * @returns {Object} Comparison results with missing and extra keys
 */
export const compareTranslations = (sourceLanguage, targetLanguage) => {
  try {
    const sourceTranslations = getTranslations(sourceLanguage);
    const targetTranslations = getTranslations(targetLanguage);
    
    const missingKeys = [];
    const extraKeys = [];
    
    // Helper function to recursively find missing keys
    const findMissingKeys = (source, target, path = '') => {
      for (const key in source) {
        const currentPath = path ? `${path}.${key}` : key;
        
        if (typeof source[key] === 'object' && source[key] !== null) {
          // If it's an object, recurse
          if (!target[key] || typeof target[key] !== 'object') {
            missingKeys.push(currentPath);
          } else {
            findMissingKeys(source[key], target[key], currentPath);
          }
        } else if (!(key in target)) {
          // If it's a value and missing in target
          missingKeys.push(currentPath);
        }
      }
    };
    
    // Helper function to recursively find extra keys
    const findExtraKeys = (target, source, path = '') => {
      for (const key in target) {
        const currentPath = path ? `${path}.${key}` : key;
        
        if (typeof target[key] === 'object' && target[key] !== null) {
          // If it's an object, recurse
          if (!source[key] || typeof source[key] !== 'object') {
            extraKeys.push(currentPath);
          } else {
            findExtraKeys(target[key], source[key], currentPath);
          }
        } else if (!(key in source)) {
          // If it's a value and not in source
          extraKeys.push(currentPath);
        }
      }
    };
    
    findMissingKeys(sourceTranslations, targetTranslations);
    findExtraKeys(targetTranslations, sourceTranslations);
    
    return {
      missingKeys,
      extraKeys,
      sourceLanguage,
      targetLanguage
    };
  } catch (error) {
    console.error(`Error comparing translations between ${sourceLanguage} and ${targetLanguage}:`, error);
    return {
      missingKeys: [],
      extraKeys: [],
      sourceLanguage,
      targetLanguage,
      error: error.message
    };
  }
};

/**
 * Get translation statistics for a language
 * @param {string} languageCode - Language code
 * @param {string} referenceLanguage - Reference language code (default: 'en')
 * @returns {Object} Statistics object
 */
export const getTranslationStats = (languageCode, referenceLanguage = 'en') => {
  try {
    if (languageCode === referenceLanguage) {
      const translations = getTranslations(languageCode);
      const totalKeys = countTranslationKeys(translations);
      
      return {
        languageCode,
        totalKeys,
        translatedKeys: totalKeys,
        missingKeys: 0,
        completionPercentage: 100,
        isReference: true
      };
    }
    
    const comparison = compareTranslations(referenceLanguage, languageCode);
    const referenceTranslations = getTranslations(referenceLanguage);
    const totalKeys = countTranslationKeys(referenceTranslations);
    const missingKeys = comparison.missingKeys.length;
    const translatedKeys = totalKeys - missingKeys;
    const completionPercentage = (translatedKeys / totalKeys) * 100;
    
    return {
      languageCode,
      totalKeys,
      translatedKeys,
      missingKeys,
      completionPercentage,
      isReference: false
    };
  } catch (error) {
    console.error(`Error getting translation stats for ${languageCode}:`, error);
    return {
      languageCode,
      totalKeys: 0,
      translatedKeys: 0,
      missingKeys: 0,
      completionPercentage: 0,
      isReference: languageCode === referenceLanguage,
      error: error.message
    };
  }
};

/**
 * Count the total number of translation keys in an object (recursive)
 * @param {Object} translations - Translations object
 * @returns {number} Total number of keys
 */
const countTranslationKeys = (translations) => {
  let count = 0;
  
  const countKeys = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        countKeys(obj[key]);
      } else {
        count++;
      }
    }
  };
  
  countKeys(translations);
  return count;
};

/**
 * Get all translation statistics for all languages
 * @param {string} referenceLanguage - Reference language code (default: 'en')
 * @returns {Array} Array of statistics objects
 */
export const getAllTranslationStats = (referenceLanguage = 'en') => {
  try {
    const languages = getAvailableLanguages();
    return languages.map(language => 
      getTranslationStats(language.code, referenceLanguage)
    );
  } catch (error) {
    console.error('Error getting all translation stats:', error);
    return [];
  }
};
