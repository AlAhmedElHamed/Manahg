import React, {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import { FaSun, FaMoon, FaDesktop } from 'react-icons/fa';
import { useTheme } from '../../context/ThemeContext';
import './ThemeSwitcher.css';

/**
 * ThemeSwitcher Component
 * 
 * Provides a UI for switching between light and dark themes,
 * as well as using the system preference.
 * 
 * @param {string} variant - Visual variant of the theme switcher (dropdown, toggle, icon)
 * @param {string} position - Position of the dropdown (if applicable)
 * @param {string} className - Additional CSS classes
 */
const ThemeSwitcher = ({
  variant = 'dropdown',
  position = 'bottom-right',
  className = ''
}) => {
  // Get theme context values
  const { theme, isSystemPreference, toggleTheme, setTheme, useSystemPreference: setSystemPreference } = useTheme();
  
  // Dropdown state
  const [isOpen, setIsOpen] = useState(false);
  
  // Toggle dropdown
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };
  
  // Light theme handler
  const setLightTheme = () => {
    setTheme('light');
    setIsOpen(false);
  };
  
  // Dark theme handler
  const setDarkTheme = () => {
    setTheme('dark');
    setIsOpen(false);
  };
  
  // System preference handler
  const setSystemTheme = () => {
    setSystemPreference();
    setIsOpen(false);
  };
  
  // Toggle button content
  const toggleContent = theme === 'light' ? <FaMoon /> : <FaSun />;
  
  // Dropdown button content
  const dropdownContent = theme === 'light' ? 
    <FaSun /> : theme === 'dark' ? 
    <FaMoon /> : 
    <FaDesktop />;
  
  // Toggle variant
  if (variant === 'toggle') {
    return (
      <div className={`theme-switcher toggle ${className}`}>
        <button 
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {toggleContent}
        </button>
      </div>
    );
  }
  
  // Icon variant
  if (variant === 'icon') {
    return (
      <div className={`theme-switcher icon ${className}`}>
        <button 
          className={`theme-icon ${theme}`}
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {toggleContent}
        </button>
      </div>
    );
  }
  
  // Dropdown variant (default)
  return (
    <div className={`theme-switcher dropdown ${className}`}>
      <div className={`theme-dropdown ${position}`}>
        <button 
          className="theme-dropdown-toggle"
          onClick={toggleDropdown}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label="Toggle theme menu"
        >
          {dropdownContent}
        </button>
        
        {isOpen && (
          <div className="theme-dropdown-menu">
            <button 
              className={`theme-option ${theme === 'light' && !isSystemPreference ? 'active' : ''}`}
              onClick={setLightTheme}
            >
              <FaSun />
              <span>Light</span>
            </button>
            <button 
              className={`theme-option ${theme === 'dark' && !isSystemPreference ? 'active' : ''}`}
              onClick={setDarkTheme}
            >
              <FaMoon />
              <span>Dark</span>
            </button>
            <button 
              className={`theme-option ${isSystemPreference ? 'active' : ''}`}
              onClick={setSystemTheme}
            >
              <FaDesktop />
              <span>System</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

ThemeSwitcher.propTypes = {
  variant: PropTypes.oneOf(['dropdown', 'toggle', 'icon']),
  position: PropTypes.oneOf(['top-left', 'top-right', 'bottom-left', 'bottom-right']),
  className: PropTypes.string
};

export default ThemeSwitcher;
