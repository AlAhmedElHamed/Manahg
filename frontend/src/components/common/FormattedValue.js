import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import useFormatting from '../../localization/useFormatting';

/**
 * Component for displaying formatted values (currency, date, number)
 * 
 * @param {Object} props - Component props
 * @param {string} props.type - Type of value to format ('currency', 'date', 'number')
 * @param {number|string|Date} props.value - The value to format
 * @param {string} props.format - Format type for dates ('default', 'short', 'long', 'time', 'dateTime')
 * @param {number} props.decimals - Number of decimal places for numbers
 * @param {string} props.className - Additional CSS class
 * @returns {JSX.Element} Formatted value component
 */
const FormattedValue = ({ type, value, format, decimals, className }) => {
  const { formatCurrency, formatDate, formatNumber } = useFormatting();
  
  if (value === null || value === undefined) {
    return <span className={className}>-</span>;
  }
  
  let formattedValue;
  
  switch (type) {
    case 'currency':
      formattedValue = formatCurrency(value);
      break;
    case 'date':
      formattedValue = formatDate(value, format);
      break;
    case 'number':
      formattedValue = formatNumber(value, decimals);
      break;
    default:
      formattedValue = value.toString();
  }
  
  return <span className={className}>{formattedValue}</span>;
};

FormattedValue.propTypes = {
  type: PropTypes.oneOf(['currency', 'date', 'number', 'text']).isRequired,
  value: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
    PropTypes.instanceOf(Date)
  ]),
  format: PropTypes.oneOf(['default', 'short', 'long', 'time', 'dateTime']),
  decimals: PropTypes.number,
  className: PropTypes.string
};

FormattedValue.defaultProps = {
  format: 'default',
  decimals: 0,
  className: ''
};

export default FormattedValue;
