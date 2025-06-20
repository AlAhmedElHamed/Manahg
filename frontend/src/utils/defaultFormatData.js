/**
 * Default format configurations for currency and date formatting
 * 
 * This file provides standard format configurations for currency and date formatting.
 * It's designed to be used by formatUtils.js for consistent formatting across the application.
 * 
 * DEPRECATED: This module is provided for backward compatibility only.
 * New code should use proper localization systems instead.
 */

// Default currency configurations
export const defaultCurrencyConfigs = {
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

// Default date configurations
export const defaultDateConfigs = {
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

// Export for use in defaultData.js
export default {
  currencyConfigs: defaultCurrencyConfigs,
  dateConfigs: defaultDateConfigs
};
