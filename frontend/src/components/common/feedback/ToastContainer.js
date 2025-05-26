import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import Toast from './Toast';
import './ToastContainer.css';

/**
 * ToastContainer component to manage multiple toast notifications
 * 
 * @param {Object} props - Component props
 * @param {string} props.position - Default position for all toasts
 * @param {number} props.maxToasts - Maximum number of toasts to show at once
 */
const ToastContainer = ({
  position = 'top-right',
  maxToasts = 5,
}) => {
  const [toasts, setToasts] = useState([]);

  // Create a new toast
  const addToast = useCallback(({ variant, title, message, duration, position: toastPosition }) => {
    const id = Date.now().toString();
    
    setToasts(prevToasts => {
      // If we're at max capacity, remove the oldest toast
      const newToasts = prevToasts.length >= maxToasts 
        ? prevToasts.slice(1) 
        : [...prevToasts];
      
      return [...newToasts, {
        id,
        variant,
        title,
        message,
        duration,
        position: toastPosition || position,
        isVisible: true
      }];
    });
    
    return id;
  }, [maxToasts, position]);

  // Remove a toast by id
  const removeToast = useCallback((id) => {
    setToasts(prevToasts => 
      prevToasts.filter(toast => toast.id !== id)
    );
  }, []);

  // Update the global toast manager on mount
  useEffect(() => {
    // Create a global toast manager
    window.toastManager = {
      success: (title, message, options = {}) => 
        addToast({ variant: 'success', title, message, ...options }),
      error: (title, message, options = {}) => 
        addToast({ variant: 'error', title, message, ...options }),
      warning: (title, message, options = {}) => 
        addToast({ variant: 'warning', title, message, ...options }),
      info: (title, message, options = {}) => 
        addToast({ variant: 'info', title, message, ...options }),
      remove: (id) => removeToast(id)
    };

    return () => {
      delete window.toastManager;
    };
  }, [addToast, removeToast]);

  // Group toasts by position
  const toastsByPosition = toasts.reduce((acc, toast) => {
    const pos = toast.position || position;
    if (!acc[pos]) acc[pos] = [];
    acc[pos].push(toast);
    return acc;
  }, {});

  return (
    <>
      {Object.entries(toastsByPosition).map(([pos, positionToasts]) => (
        <div key={pos} className={`toast-container toast-container-${pos}`}>
          {positionToasts.map(toast => (
            <Toast
              key={toast.id}
              variant={toast.variant}
              title={toast.title}
              message={toast.message}
              duration={toast.duration}
              position={pos}
              isVisible={toast.isVisible}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>
      ))}
    </>
  );
};

ToastContainer.propTypes = {
  position: PropTypes.oneOf([
    'top-right', 
    'top-left', 
    'bottom-right', 
    'bottom-left', 
    'top-center', 
    'bottom-center'
  ]),
  maxToasts: PropTypes.number
};

export default ToastContainer;
