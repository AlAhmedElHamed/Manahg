import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { pageTransitionVariants } from '../../../utils/animations';
import './PageTransition.css';

/**
 * PageTransition Component
 * 
 * Wraps page content with animated transitions when navigating between routes
 * 
 * @param {node} children - The page content to be animated
 * @param {string} location - Current location path (from router)
 * @param {object} variants - Animation variants for the transition
 * @param {string} className - Additional CSS classes
 */
const PageTransition = ({
  children,
  location,
  variants = pageTransitionVariants,
  className = ''
}) => {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location}
        className={`page-transition ${className}`}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

PageTransition.propTypes = {
  children: PropTypes.node.isRequired,
  location: PropTypes.string.isRequired,
  variants: PropTypes.object,
  className: PropTypes.string
};

export default PageTransition;
