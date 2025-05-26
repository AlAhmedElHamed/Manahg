import React, {useEffect, useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import './ScreenReaderAnnouncement.css';

/**
 * ScreenReaderAnnouncement component
 * 
 * This component creates an accessible live region that announces content to screen readers
 * without affecting the visual layout. It's useful for announcing dynamic content changes,
 * form submission results, and other important updates.
 * 
 * @param {string} message - The message to be announced to screen readers
 * @param {string} politeness - The politeness level of the announcement (assertive or polite)
 * @param {number} timeout - Time in ms after which the message is cleared (0 means no clearing)
 */
const ScreenReaderAnnouncement = ({ 
  message = '', 
  politeness = 'polite', 
  timeout = 5000 
}) => {
  const [announcement, setAnnouncement] = useState('');
  
  useEffect(() => {
    if (!message) return;
    
    // Set the announcement
    setAnnouncement(message);
    
    // Clear the announcement after timeout (if specified)
    if (timeout > 0) {
      const timerId = setTimeout(() => {
        setAnnouncement('');
      }, timeout);
      
      return () => clearTimeout(timerId);
    }
  }, [message, timeout]);
  
  return (
    <div 
      className="sr-only"
      aria-live={politeness}
      aria-atomic="true"
      role={politeness === 'assertive' ? 'alert' : 'status'}
    >
      {announcement}
    </div>
  );
};

ScreenReaderAnnouncement.propTypes = {
  message: PropTypes.string,
  politeness: PropTypes.oneOf(['polite', 'assertive']),
  timeout: PropTypes.number
};

export default ScreenReaderAnnouncement;
