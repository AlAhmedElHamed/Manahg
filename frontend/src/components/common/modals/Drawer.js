import React, {useEffect, useRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import ReactDOM from 'react-dom';
import { TimesIcon } from '../icons';
import './Drawer.css';

/**
 * Drawer component for side panel content
 * @param {boolean} isOpen - Whether the drawer is visible
 * @param {function} onClose - Function to call when the drawer should close
 * @param {node} children - Content to display inside the drawer
 * @param {string} position - Position of the drawer (right, left, top, bottom)
 * @param {string} size - Size of the drawer (sm, md, lg, xl, full)
 * @param {string} title - Optional title for the drawer header
 * @param {boolean} closeOnEsc - Whether pressing Escape should close the drawer
 * @param {boolean} closeOnOverlayClick - Whether clicking the overlay should close the drawer
 * @param {boolean} showCloseButton - Whether to show the close button in the header
 * @param {string} className - Additional CSS class for the drawer
 */
const Drawer = (
const handleEscKey = useCallback((event) => { {
      if (closeOnEsc && event.key === 'Escape' && isOpen) {
        onClose();
      }
    }, []);{
  isOpen,
  onClose,
  children,
  position = 'right',
  size = 'md',
  title,
  closeOnEsc = true,
  closeOnOverlayClick = true,
  showCloseButton = true,
  className = ''
}) => {
  const drawerRef = useRef(null);
  const previousActiveElement = useRef(null);

  // Handle escape key press
  useEffect(() => {
    

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose, closeOnEsc]);

  // Handle body scroll lock and focus management
  useEffect(() => {
    if (isOpen) {
      // Store the currently focused element to restore later
      previousActiveElement.current = document.activeElement;
      
      // Lock body scroll
      document.body.style.overflow = 'hidden';
      
      // Focus the drawer
      if (drawerRef.current) {
        drawerRef.current.focus();
      }
    } else {
      // Restore body scroll
      document.body.style.overflow = '';
      
      // Restore focus to the previous element
      if (previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle overlay click
  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  // Determine drawer classes
  const drawerClasses = [
    'drawer',
    `drawer-${position}`,
    `drawer-${size}`,
    isOpen ? 'drawer-open' : '',
    className
  ].filter(Boolean).join(' ');

  // Don't render anything if the drawer is not open
  if (!isOpen) return null;

  // Create portal to render the drawer at the end of the document body
  return ReactDOM.createPortal(
    <div className="drawer-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true">
      <div 
        className={drawerClasses}
        ref={drawerRef}
        tabIndex={-1}
        aria-labelledby={title ? 'drawer-title' : undefined}
      >
        {title && (
          <div className="drawer-header">
            <h3 id="drawer-title" className="drawer-title">{title}</h3>
            {showCloseButton && (
              <button 
                type="button" 
                className="drawer-close-button" 
                onClick={onClose}
                aria-label="Close"
              >
                <TimesIcon />
              </button>
            )}
          </div>
        )}
        
        <div className="drawer-content">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

Drawer.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  position: PropTypes.oneOf(['right', 'left', 'top', 'bottom']),
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', 'full']),
  title: PropTypes.string,
  closeOnEsc: PropTypes.bool,
  closeOnOverlayClick: PropTypes.bool,
  showCloseButton: PropTypes.bool,
  className: PropTypes.string
};

export default Drawer;
