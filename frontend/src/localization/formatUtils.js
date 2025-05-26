/**
 * Utility functions for currency and date formatting based on locale
 */

// Currency formatting configurations
const currencyConfigs = {
  en: {
    currency: 'USD',
    symbol: '$',
    position: 'before', // 'before' or 'after'
    decimalSeparator: '.',
    thousandsSeparator: ',',
    decimalPlaces: 2
  },
  ar: {
    currency: 'EGP',
    symbol: 'ج.م',
    position: 'after', // 'before' or 'after'
    decimalSeparator: '٫',
    thousandsSeparator: '٬',
    decimalPlaces: 2
  }
};

// Date formatting configurations
const dateConfigs = {
  en: {
    dateFormat: 'MM/DD/YYYY', // Month/Day/Year
    timeFormat: 'h:mm A', // 12-hour with AM/PM
    dateTimeFormat: 'MM/DD/YYYY h:mm A',
    shortDateFormat: 'MM/DD/YY',
    longDateFormat: 'MMMM D, YYYY',
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    shortDayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    shortMonthNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  },
  ar: {
    dateFormat: 'DD/MM/YYYY', // Day/Month/Year
    timeFormat: 'h:mm A', // 12-hour with AM/PM
    dateTimeFormat: 'DD/MM/YYYY h:mm A',
    shortDateFormat: 'DD/MM/YY',
    longDateFormat: 'D MMMM, YYYY',
    dayNames: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    monthNames: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    shortDayNames: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    shortMonthNames: ['ينا', 'فبر', 'مار', 'أبر', 'مايو', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس']
  }
};

/**
 * Format a number as currency based on locale
 * @param {number} amount - The amount to format
 * @param {string} locale - The locale code (e.g., 'en', 'ar')
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, locale = 'en') => {
  try {
    // Use Intl.NumberFormat if available (modern browsers)
    if (typeof Intl !== 'undefined' && Intl.NumberFormat) {
      const config = currencyConfigs[locale] || currencyConfigs.en;
      
      return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
        style: 'currency',
        currency: config.currency,
        minimumFractionDigits: config.decimalPlaces,
        maximumFractionDigits: config.decimalPlaces
      }).format(amount);
    }
    
    // Fallback for older browsers
    const config = currencyConfigs[locale] || currencyConfigs.en;
    const formattedNumber = amount.toFixed(config.decimalPlaces);
    const parts = formattedNumber.split('.');
    
    // Format the integer part with thousands separator
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.thousandsSeparator);
    
    // Combine integer and decimal parts
    const formattedAmount = parts.length > 1 
      ? integerPart + config.decimalSeparator + parts[1] 
      : integerPart;
    
    // Add currency symbol in the correct position
    return config.position === 'before' 
      ? `${config.symbol}${formattedAmount}` 
      : `${formattedAmount} ${config.symbol}`;
  } catch (error) {
    console.error('Error formatting currency:', error);
    return `${amount}`;
  }
};

/**
 * Format a date based on locale
 * @param {Date|string|number} date - The date to format
 * @param {string} format - The format type ('default', 'short', 'long', 'time', 'dateTime')
 * @param {string} locale - The locale code (e.g., 'en', 'ar')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, format = 'default', locale = 'en') => {
  try {
    // Convert to Date object if not already
    const dateObj = date instanceof Date ? date : new Date(date);
    
    // Use Intl.DateTimeFormat if available (modern browsers)
    if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
      let options = {};
      
      switch (format) {
        case 'short':
          options = { year: '2-digit', month: 'numeric', day: 'numeric' };
          break;
        case 'long':
          options = { year: 'numeric', month: 'long', day: 'numeric' };
          break;
        case 'time':
          options = { hour: 'numeric', minute: 'numeric', hour12: true };
          break;
        case 'dateTime':
          options = { 
            year: 'numeric', 
            month: 'numeric', 
            day: 'numeric',
            hour: 'numeric', 
            minute: 'numeric', 
            hour12: true 
          };
          break;
        default:
          options = { year: 'numeric', month: 'numeric', day: 'numeric' };
      }
      
      return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', options).format(dateObj);
    }
    
    // Fallback for older browsers
    const config = dateConfigs[locale] || dateConfigs.en;
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();
    const day = dateObj.getDate();
    const hours = dateObj.getHours();
    const minutes = dateObj.getMinutes();
    
    // Format based on requested format type
    let formatString = '';
    switch (format) {
      case 'short':
        formatString = config.shortDateFormat;
        break;
      case 'long':
        formatString = config.longDateFormat;
        break;
      case 'time':
        formatString = config.timeFormat;
        break;
      case 'dateTime':
        formatString = config.dateTimeFormat;
        break;
      default:
        formatString = config.dateFormat;
    }
    
    // Replace tokens with actual values
    return formatString
      .replace('YYYY', year)
      .replace('YY', String(year).slice(-2))
      .replace('MMMM', config.monthNames[month])
      .replace('MMM', config.shortMonthNames[month])
      .replace('MM', String(month + 1).padStart(2, '0'))
      .replace('M', month + 1)
      .replace('DD', String(day).padStart(2, '0'))
      .replace('D', day)
      .replace('h', hours % 12 || 12)
      .replace('HH', String(hours).padStart(2, '0'))
      .replace('H', hours)
      .replace('mm', String(minutes).padStart(2, '0'))
      .replace('m', minutes)
      .replace('A', hours >= 12 ? 'PM' : 'AM')
      .replace('a', hours >= 12 ? 'pm' : 'am');
  } catch (error) {
    console.error('Error formatting date:', error);
    return String(date);
  }
};

/**
 * Get the appropriate currency symbol for a locale
 * @param {string} locale - The locale code (e.g., 'en', 'ar')
 * @returns {string} Currency symbol
 */
export const getCurrencySymbol = (locale = 'en') => {
  const config = currencyConfigs[locale] || currencyConfigs.en;
  return config.symbol;
};

/**
 * Get the currency configuration for a locale
 * @param {string} locale - The locale code (e.g., 'en', 'ar')
 * @returns {object} Currency configuration
 */
export const getCurrencyConfig = (locale = 'en') => {
  return currencyConfigs[locale] || currencyConfigs.en;
};

/**
 * Get the date configuration for a locale
 * @param {string} locale - The locale code (e.g., 'en', 'ar')
 * @returns {object} Date configuration
 */
export const getDateConfig = (locale = 'en') => {
  return dateConfigs[locale] || dateConfigs.en;
};

/**
 * Format a number based on locale
 * @param {number} number - The number to format
 * @param {number} decimals - Number of decimal places
 * @param {string} locale - The locale code (e.g., 'en', 'ar')
 * @returns {string} Formatted number
 */
export const formatNumber = (number, decimals = 0, locale = 'en') => {
  try {
    // Use Intl.NumberFormat if available
    if (typeof Intl !== 'undefined' && Intl.NumberFormat) {
      return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(number);
    }
    
    // Fallback
    const config = currencyConfigs[locale] || currencyConfigs.en;
    const formattedNumber = number.toFixed(decimals);
    const parts = formattedNumber.split('.');
    
    // Format the integer part with thousands separator
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.thousandsSeparator);
    
    // Combine integer and decimal parts
    return parts.length > 1 
      ? integerPart + config.decimalSeparator + parts[1] 
      : integerPart;
  } catch (error) {
    console.error('Error formatting number:', error);
    return `${number}`;
  }
};
