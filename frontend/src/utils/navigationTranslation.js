/**
 * Navigation translation utilities
 * 
 * This module provides helper functions for translating navigation items
 * consistently across the application.
 */

/**
 * Translates a navigation item based on role and item title
 * 
 * @param {Function} t - The translation function from useTranslation hook
 * @param {string} role - The user role (instructor, student, admin, etc.)
 * @param {string} item - The navigation item title to translate
 * @returns {string} - The translated title or the original if translation not found
 */
import i18n from 'i18next';
import translationEN from '../localization/locales/en/translation.json';
import translationAR from '../localization/locales/ar/translation.json';
import { arabicTranslations } from './defaultTranslationData';


/**
 * Direct access to translation objects to bypass potential i18next issues
 */
const translations = {
  en: translationEN,
  ar: translationAR
};

/**
 * Get a nested property from an object using a dot-notation path
 * @param {Object} obj - The object to traverse
 * @param {string} path - Dot notation path (e.g. 'navigation.instructor.Dashboard')
 * @returns {any} - The value at the path or undefined if not found
 */
const getNestedValue = (obj, path) => {
  return path.split('.').reduce((prev, curr) => {
    return prev && prev[curr] ? prev[curr] : undefined;
  }, obj);
};

export const translateNavItem = (t, role, item) => {
  // Safety check: ensure we're not trying to translate an object
  if (typeof item === 'object') {
    console.error('Attempted to translate an object instead of a string:', item);
    return ''; // Return empty string instead of the object
  }
  
  if (!t || !role || !item) return String(item || '');
  
  // Manual language detection from HTML element
  const htmlLang = document.documentElement.lang || document.documentElement.getAttribute('lang');
  const htmlDir = document.documentElement.dir;
  
  // Get current language with multiple fallbacks
  let currentLang = 'en';
  
  // If direction is RTL, we can be pretty sure it's Arabic
  if (htmlDir === 'rtl') {
    currentLang = 'ar';
  }
  // Try i18n language
  else if (i18n.language === 'ar') {
    currentLang = 'ar';
  }
  // Try HTML lang attribute
  else if (htmlLang === 'ar') {
    currentLang = 'ar';
  }
  // Try localStorage
  else if (localStorage.getItem('i18nextLng') === 'ar') {
    currentLang = 'ar';
  }
  
  // Special case for Arabic UI - hardcoded translations for critical navigation items
  if (currentLang === 'ar') {
    // Use imported Arabic translations
    // These are now maintained in defaultTranslationData.js
    
    if (arabicTranslations[item]) {
      return String(arabicTranslations[item] || '');
    }
  }
  
  // Try to get translation directly from the translation objects
  const path = `navigation.${role}.${item}`;
  const directTranslation = getNestedValue(translations[currentLang], path);
  
  // If we found a direct translation, use it and ensure it's a string
  if (directTranslation !== undefined && directTranslation !== null) {
    return String(directTranslation);
  }
  
  // Otherwise fall back to the original item title, ensuring it's a string
  return String(item || '');
};
