import React, {createContext, useContext, useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';

// Create the theme context
const ThemeContext = createContext();

/**
 * ThemeProvider Component
 * 
 * Provides theme state and functions to toggle between light and dark modes
 * Persists user preference in localStorage and detects system preference
 * 
 * @param {node} children - Child components
 */
export const ThemeProvider = ({ children }) => {
  // Initialize theme state
  const [theme, setTheme] = useState('light');
  const [isSystemPreference, setIsSystemPreference] = useState(false);
  
  
const handleChange = useCallback(() => {
    // Check system preference
    const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isSystemPreference) {
      setTheme(prefersDarkMode ? 'dark' : 'light');
    }
  }, [isSystemPreference]);
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
      // Use saved preference
      setTheme(savedTheme);
      setIsSystemPreference(false);
    } else {
      // Check for system preference
      const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDarkMode ? 'dark' : 'light');
      setIsSystemPreference(true);
      
      // Add listener for system preference changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      
      // Add event listener
      mediaQuery.addEventListener('change', handleChange);
      
      // Clean up
      return () => {
        mediaQuery.removeEventListener('change', handleChange);
      };
    }
  }, [isSystemPreference]);
  
  // Apply theme class to document element
  useEffect(() => {
    // Set the data-theme attribute which controls CSS variables
    document.documentElement.setAttribute('data-theme', theme);
    
    // Remove previous theme class
    document.documentElement.classList.remove('theme-light', 'theme-dark');
    
    // Add current theme class
    document.documentElement.classList.add(`theme-${theme}`);
    
    // Also add a class to the body for components that might use body-based selectors
    document.body.classList.remove('light-mode', 'dark-mode');
    document.body.classList.add(`${theme}-mode`);
    
    console.log(`Theme switched to: ${theme}`);
  }, [theme]);
  
  // Toggle between light and dark mode
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    setIsSystemPreference(false);
    localStorage.setItem('theme', newTheme);
  };
  
  // Set specific theme
  const setSpecificTheme = (newTheme) => {
    if (newTheme === 'light' || newTheme === 'dark') {
      setTheme(newTheme);
      setIsSystemPreference(false);
      localStorage.setItem('theme', newTheme);
    }
  };
  
  // Use system preference
  const useSystemPreference = () => {
    const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDarkMode ? 'dark' : 'light');
    setIsSystemPreference(true);
    localStorage.removeItem('theme');
  };
  
  // Context value
  const contextValue = {
    theme,
    isSystemPreference,
    toggleTheme,
    setTheme: setSpecificTheme,
    useSystemPreference
  };
  
  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired
};

// Custom hook to use the theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
};

export default ThemeContext;
