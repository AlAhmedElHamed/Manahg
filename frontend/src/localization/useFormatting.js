import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  formatCurrency, 
  formatDate, 
  formatNumber,
  getCurrencySymbol,
  getCurrencyConfig,
  getDateConfig
} from './formatUtils';

/**
 * Custom hook for formatting currency, dates, and numbers based on the current locale
 * @returns {Object} Formatting functions and configuration
 */
export const useFormatting = () => {
  const { i18n } = useTranslation('courses');
  const currentLocale = i18n.language || 'en';
  
  // Format currency with current locale
  const formatCurrencyValue = useCallback((amount) => {
    return formatCurrency(amount, currentLocale);
  }, [currentLocale]);
  
  // Format date with current locale
  const formatDateValue = useCallback((date, format = 'default') => {
    return formatDate(date, format, currentLocale);
  }, [currentLocale]);
  
  // Format number with current locale
  const formatNumberValue = useCallback((number, decimals = 0) => {
    return formatNumber(number, decimals, currentLocale);
  }, [currentLocale]);
  
  // Get currency symbol for current locale
  const currencySymbol = useCallback(() => {
    return getCurrencySymbol(currentLocale);
  }, [currentLocale]);
  
  // Get currency configuration for current locale
  const currencyConfig = useCallback(() => {
    return getCurrencyConfig(currentLocale);
  }, [currentLocale]);
  
  // Get date configuration for current locale
  const dateConfig = useCallback(() => {
    return getDateConfig(currentLocale);
  }, [currentLocale]);
  
  return {
    formatCurrency: formatCurrencyValue,
    formatDate: formatDateValue,
    formatNumber: formatNumberValue,
    currencySymbol: currencySymbol(),
    currencyConfig: currencyConfig(),
    dateConfig: dateConfig(),
    locale: currentLocale
  };
};

export default useFormatting;

