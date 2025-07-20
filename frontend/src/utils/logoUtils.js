/**
 * Logo Utilities
 * 
 * Utility functions for getting the correct logo based on theme and language
 */

/**
 * Get the appropriate logo URL based on current theme and language
 * @param {string} theme - Current theme ('light' or 'dark')
 * @param {string} language - Current language ('ar', 'en', etc.)
 * @returns {string} Logo URL
 */
export const getLogoUrl = (theme, language) => {
  const isArabic = language === 'ar';
  const isDark = theme === 'dark';

  if (isArabic) {
    // Use Arabic logos
    return isDark ? '/logo-arabic-dark.png' : '/logo-arabic-white.png';
  } else {
    // Use English logos
    return isDark ? '/logo-english-dark.png' : '/logo-english-white.png';
  }
};

/**
 * Get the appropriate alt text for the logo based on language
 * @param {string} language - Current language ('ar', 'en', etc.)
 * @param {string} customAlt - Custom alt text (optional)
 * @returns {string} Alt text
 */
export const getLogoAltText = (language, customAlt = 'Logo') => {
  if (language === 'ar') {
    return customAlt === 'Logo' ? 'شعار مناهج' : customAlt;
  }
  return customAlt === 'Logo' ? 'Manahg Logo' : customAlt;
};

/**
 * Get logo configuration object with URL and alt text
 * @param {string} theme - Current theme ('light' or 'dark')
 * @param {string} language - Current language ('ar', 'en', etc.)
 * @param {string} customAlt - Custom alt text (optional)
 * @returns {object} Logo configuration with url and alt properties
 */
export const getLogoConfig = (theme, language, customAlt = 'Logo') => {
  return {
    url: getLogoUrl(theme, language),
    alt: getLogoAltText(language, customAlt)
  };
};
