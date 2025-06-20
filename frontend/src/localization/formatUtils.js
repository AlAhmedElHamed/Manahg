 

/**
 * Utility functions for currency and date formatting based on locale
 */

// Currency configurations
const currencyConfigs = {
  en: {
    currency: 'USD',
    symbol: '$',
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
    decimalPlaces: 2
  },
  ar: {
    currency: 'SAR',
    symbol: 'ر.س',
    symbolPosition: 'after',
    thousandsSeparator: '٬',
    decimalSeparator: '٫',
    decimalPlaces: 2
  }
};

// Date configurations
const dateConfigs = {
  en: {
    dateFormat: 'MM/DD/YYYY',
    timeFormat: 'h:mm A',
    dateTimeFormat: 'MM/DD/YYYY h:mm A',
    shortDateFormat: 'MM/DD/YY',
    longDateFormat: 'MMMM D, YYYY',
    firstDayOfWeek: 0, // Sunday
    weekdayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    shortWeekdayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    shortMonthNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  },
  ar: {
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'h:mm A',
    dateTimeFormat: 'DD/MM/YYYY h:mm A',
    shortDateFormat: 'DD/MM/YY',
    longDateFormat: 'D MMMM, YYYY',
    firstDayOfWeek: 6, // Saturday
    weekdayNames: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    shortWeekdayNames: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    monthNames: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    shortMonthNames: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس']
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
    let integerPart = parts[0];
    const pattern = /(-?\d+)(\d{3})/;
    while (pattern.test(integerPart)) {
      integerPart = integerPart.replace(pattern, `$1${config.thousandsSeparator}$2`);
    }
    
    // Combine integer and decimal parts
    let result = parts.length > 1 
      ? `${integerPart}${config.decimalSeparator}${parts[1]}`
      : integerPart;
    
    // Add currency symbol in the correct position
    if (config.symbolPosition === 'before') {
      result = `${config.symbol}${result}`;
    } else {
      result = `${result} ${config.symbol}`;
    }
    
    return result;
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
    // Convert to Date object if string or number
    const dateObj = date instanceof Date ? date : new Date(date);
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      throw new Error('Invalid date');
    }
    
    // Use Intl.DateTimeFormat if available (modern browsers)
    if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
      const options = {};
      
      switch (format) {
        case 'short':
          options.year = 'numeric';
          options.month = 'numeric';
          options.day = 'numeric';
          break;
        case 'long':
          options.year = 'numeric';
          options.month = 'long';
          options.day = 'numeric';
          break;
        case 'time':
          options.hour = 'numeric';
          options.minute = 'numeric';
          break;
        case 'dateTime':
          options.year = 'numeric';
          options.month = 'numeric';
          options.day = 'numeric';
          options.hour = 'numeric';
          options.minute = 'numeric';
          break;
        default:
          options.year = 'numeric';
          options.month = 'numeric';
          options.day = 'numeric';
      }
      
      return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-US', options).format(dateObj);
    }
    
    // Fallback for older browsers
    const config = dateConfigs[locale] || dateConfigs.en;
    const day = dateObj.getDate();
    const month = dateObj.getMonth();
    const year = dateObj.getFullYear();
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
    
    // Replace format tokens with actual values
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
      .replace('A', hours >= 12 ? 'PM' : 'AM');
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
    // Use Intl.NumberFormat if available (modern browsers)
    if (typeof Intl !== 'undefined' && Intl.NumberFormat) {
      return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(number);
    }
    
    // Fallback for older browsers
    const config = currencyConfigs[locale] || currencyConfigs.en;
    const formattedNumber = number.toFixed(decimals);
    const parts = formattedNumber.split('.');
    
    // Format the integer part with thousands separator
    let integerPart = parts[0];
    const pattern = /(-?\d+)(\d{3})/;
    while (pattern.test(integerPart)) {
      integerPart = integerPart.replace(pattern, `$1${config.thousandsSeparator}$2`);
    }
    
    // Combine integer and decimal parts
    return parts.length > 1 
      ? `${integerPart}${config.decimalSeparator}${parts[1]}`
      : integerPart;
  } catch (error) {
    console.error('Error formatting number:', error);
    return `${number}`;
  }
};
