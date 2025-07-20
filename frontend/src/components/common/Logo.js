import React from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import './Logo.css';

/**
 * Logo Component
 * 
 * A smart logo component that automatically switches between different logo variants
 * based on the current theme (light/dark) and language (Arabic/English).
 * 
 * @param {string} className - Additional CSS classes
 * @param {string} alt - Alt text for the logo image
 * @param {string} width - Logo width (CSS value)
 * @param {string} height - Logo height (CSS value)
 * @param {object} style - Additional inline styles
 * @param {function} onClick - Click handler for the logo
 * @param {boolean} clickable - Whether the logo should be clickable (adds cursor pointer)
 */
const Logo = ({
  className = '',
  alt = 'Logo',
  width = 'auto',
  height = '40px',
  style = {},
  onClick = null,
  clickable = false
}) => {
  const { theme } = useTheme();
  const { language } = useLanguage();

  // Determine which logo to use based on theme and language
  const getLogoSrc = () => {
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

  // Generate alt text based on language
  const getAltText = () => {
    if (language === 'ar') {
      return alt === 'Logo' ? 'الشعار' : alt;
    }
    return alt;
  };

  const logoStyles = {
    width,
    height,
    cursor: (clickable || onClick) ? 'pointer' : 'default',
    transition: 'opacity 0.3s ease-in-out',
    ...style
  };

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <img
      src={getLogoSrc()}
      alt={getAltText()}
      className={`logo ${className}`}
      style={logoStyles}
      onClick={handleClick}
      loading="lazy"
    />
  );
};

Logo.propTypes = {
  className: PropTypes.string,
  alt: PropTypes.string,
  width: PropTypes.string,
  height: PropTypes.string,
  style: PropTypes.object,
  onClick: PropTypes.func,
  clickable: PropTypes.bool
};

export default Logo;
