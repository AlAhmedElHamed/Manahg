import React, {useEffect, useRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import ReactDOM from 'react-dom';
import { TimesIcon } from '../icons';
import './Modal.css';

/**
 * Modal component for displaying content in a layer above the app
 * @param {boolean} isOpen - Whether the modal is visible
 * @param {function} onClose - Function to call when the modal should close
 * @param {node} children - Content to display inside the modal
 * @param {string} size - Size of the modal (sm, md, lg, xl, full)
 * @param {string} title - Optional title for the modal header
 * @param {boolean} closeOnEsc - Whether pressing Escape should close the modal
 * @param {boolean} closeOnOverlayClick - Whether clicking the overlay should close the modal
 * @param {boolean} showCloseButton - Whether to show the close button in the header
 * @param {string} className - Additional CSS class for the modal
 * @param {boolean} centered - Whether the modal should be vertically centered
 * @param {boolean} scrollable - Whether the modal body should be scrollable
 */
const Modal = (
const handleEscKey = useCallback((event) => { {
      if (closeOnEsc && event.key === 'Escape' && isOpen) {
        onClose();
      }
    }, []);{
  isOpen,
  onClose,
  children,
  size = 'md',
  title,
  closeOnEsc = true,
  closeOnOverlayClick = true,
  showCloseButton = true,
  className = '',
  centered = false,
  scrollable = true
}) => {
  const modalRef = useRef(null);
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
      
      // Focus the modal
      if (modalRef.current) {
        modalRef.current.focus();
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

  // Determine modal classes
  const modalClasses = [
    'modal',
    `modal-${size}`,
    centered ? 'modal-centered' : '',
    scrollable ? 'modal-scrollable' : '',
    className
  ].filter(Boolean).join(' ');

  // Don't render anything if the modal is not open
  if (!isOpen) return null;

  // Create portal to render the modal at the end of the document body
  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true">
      <div 
        className={modalClasses}
        ref={modalRef}
        tabIndex={-1}
        aria-labelledby={title ? 'modal-title' : undefined}
      >
        {title && (
          <div className="modal-header">
            <h3 id="modal-title" className="modal-title">{title}</h3>
            {showCloseButton && (
              <button 
                type="button" 
                className="modal-close-button" 
                onClick={onClose}
                aria-label="Close"
              >
                <TimesIcon />
              </button>
            )}
          </div>
        )}
        
        <div className="modal-content">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', 'full']),
  title: PropTypes.string,
  closeOnEsc: PropTypes.bool,
  closeOnOverlayClick: PropTypes.bool,
  showCloseButton: PropTypes.bool,
  className: PropTypes.string,
  centered: PropTypes.bool,
  scrollable: PropTypes.bool
};

export default Modal;
