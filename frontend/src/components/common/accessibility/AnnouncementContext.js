import React, { createContext, useContext, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import ScreenReaderAnnouncement from './ScreenReaderAnnouncement';

// Create the context
const AnnouncementContext = createContext();

/**
 * AnnouncementProvider component
 * 
 * This provider allows any component in the application to make screen reader
 * announcements without having to directly include the ScreenReaderAnnouncement component.
 * 
 * @param {node} children - Child components
 */
export const AnnouncementProvider = ({ children }) => {
  const [announcement, setAnnouncement] = useState('');
  const [politeness, setPoliteness] = useState('polite');
  const [timeout, setTimeout] = useState(5000);
  
  // Function to announce messages to screen readers
  const announce = useCallback((message, options = {}) => {
    if (!message) return;
    
    setPoliteness(options.politeness || 'polite');
    setTimeout(options.timeout !== undefined ? options.timeout : 5000);
    setAnnouncement(message);
  }, []);
  
  // Clear the current announcement
  const clearAnnouncement = useCallback(() => {
    setAnnouncement('');
  }, []);
  
  // Context value
  const contextValue = {
    announce,
    clearAnnouncement
  };
  
  return (
    <AnnouncementContext.Provider value={contextValue}>
      {children}
      <ScreenReaderAnnouncement 
        message={announcement} 
        politeness={politeness}
        timeout={timeout}
      />
    </AnnouncementContext.Provider>
  );
};

AnnouncementProvider.propTypes = {
  children: PropTypes.node.isRequired
};

// Custom hook to use the announcement context
export const useAnnouncement = () => {
  const context = useContext(AnnouncementContext);
  
  if (!context) {
    throw new Error('useAnnouncement must be used within an AnnouncementProvider');
  }
  
  return context;
};

export default AnnouncementContext;
