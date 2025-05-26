import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import Modal from './Modal';
import { 
  InfoCircleIcon, 
  ExclamationCircleIcon, 
  CheckIcon, 
  QuestionCircleIcon 
} from '../icons';
import './Dialog.css';

/**
 * Dialog component for common dialog types (alert, confirm, success, etc.)
 * @param {boolean} isOpen - Whether the dialog is visible
 * @param {function} onClose - Function to call when the dialog should close
 * @param {string} title - Title for the dialog
 * @param {string} message - Message to display in the dialog
 * @param {string} type - Type of dialog (info, success, warning, error, confirm)
 * @param {array} actions - Array of action buttons to display
 * @param {string} size - Size of the dialog (sm, md, lg)
 * @param {boolean} closeOnEsc - Whether pressing Escape should close the dialog
 * @param {boolean} closeOnOverlayClick - Whether clicking the overlay should close the dialog
 */
const Dialog = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  actions = [],
  size = 'sm',
  closeOnEsc = true,
  closeOnOverlayClick = true
}) => {
  // Get icon based on dialog type
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckIcon className="dialog-icon dialog-icon-success" />;
      case 'warning':
        return <ExclamationCircleIcon className="dialog-icon dialog-icon-warning" />;
      case 'error':
        return <ExclamationCircleIcon className="dialog-icon dialog-icon-error" />;
      case 'confirm':
        return <QuestionCircleIcon className="dialog-icon dialog-icon-confirm" />;
      case 'info':
      default:
        return <InfoCircleIcon className="dialog-icon dialog-icon-info" />;
    }
  };

  // Default actions based on dialog type
  const getDefaultActions = () => {
    if (actions && actions.length > 0) {
      return actions;
    }

    switch (type) {
      case 'confirm':
        return [
          {
            label: 'Cancel',
            onClick: onClose,
            variant: 'outline'
          },
          {
            label: 'Confirm',
            onClick: () => {
              onClose();
              // Additional confirm action would be handled by the parent component
            },
            variant: 'primary'
          }
        ];
      case 'success':
      case 'warning':
      case 'error':
      case 'info':
      default:
        return [
          {
            label: 'OK',
            onClick: onClose,
            variant: 'primary'
          }
        ];
    }
  };

  const dialogActions = getDefaultActions();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size={size}
      closeOnEsc={closeOnEsc}
      closeOnOverlayClick={closeOnOverlayClick}
      className={`dialog dialog-${type}`}
      centered
    >
      <div className="dialog-body">
        <div className="dialog-icon-container">
          {getIcon()}
        </div>
        <div className="dialog-message">
          {message}
        </div>
      </div>
      <div className="modal-footer">
        {dialogActions.map((action, index) => (
          <button
            key={index}
            className={`button button-${action.variant || 'primary'}`}
            onClick={action.onClick}
            disabled={action.disabled}
          >
            {action.label}
          </button>
        ))}
      </div>
    </Modal>
  );
};

Dialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
  type: PropTypes.oneOf(['info', 'success', 'warning', 'error', 'confirm']),
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      onClick: PropTypes.func.isRequired,
      variant: PropTypes.string,
      disabled: PropTypes.bool
    })
  ),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  closeOnEsc: PropTypes.bool,
  closeOnOverlayClick: PropTypes.bool
};

// Convenience methods for common dialog types
Dialog.info = (props) => <Dialog {...props} type="info" />;
Dialog.success = (props) => <Dialog {...props} type="success" />;
Dialog.warning = (props) => <Dialog {...props} type="warning" />;
Dialog.error = (props) => <Dialog {...props} type="error" />;
Dialog.confirm = (props) => <Dialog {...props} type="confirm" />;

export default Dialog;
