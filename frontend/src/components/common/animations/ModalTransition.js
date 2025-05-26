import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, backdropVariants } from '../../../utils/animations';
import './ModalTransition.css';

/**
 * ModalTransition Component
 * 
 * Provides smooth animations for modals, dialogs, and popovers
 * 
 * @param {boolean} isOpen - Whether the modal is open
 * @param {node} children - The modal content
 * @param {object} contentVariants - Animation variants for the modal content
 * @param {object} backdropVariants - Animation variants for the backdrop
 * @param {boolean} showBackdrop - Whether to show a backdrop
 * @param {function} onClose - Function to call when backdrop is clicked
 * @param {string} className - Additional CSS classes
 */
const ModalTransition = ({
  isOpen,
  children,
  contentVariants = modalVariants,
  backdropVariants: customBackdropVariants = backdropVariants,
  showBackdrop = true,
  onClose,
  className = ''
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {showBackdrop && (
            <motion.div
              className="modal-backdrop"
              initial="initial"
              animate="animate"
              exit="exit"
              variants={customBackdropVariants}
              onClick={onClose}
            />
          )}
          <motion.div
            className={`modal-content ${className}`}
            initial="initial"
            animate="animate"
            exit="exit"
            variants={contentVariants}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

ModalTransition.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
  contentVariants: PropTypes.object,
  backdropVariants: PropTypes.object,
  showBackdrop: PropTypes.bool,
  onClose: PropTypes.func,
  className: PropTypes.string
};

export default ModalTransition;
