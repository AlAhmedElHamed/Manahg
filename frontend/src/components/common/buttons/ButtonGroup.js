import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './ButtonGroup.css';

/**
 * ButtonGroup component for grouping related buttons
 * 
 * @param {Object} props - Component props
 * @param {string} props.size - Button size for all buttons in the group (sm, md, lg)
 * @param {boolean} props.vertical - Whether to display buttons vertically
 * @param {React.ReactNode} props.children - Button components to be grouped
 * @param {string} props.className - Additional CSS classes
 */
const ButtonGroup = ({
  size,
  vertical = false,
  children,
  className = '',
  ...rest
}) => {
  // Apply size prop to all Button children if provided
  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child) && size) {
      return React.cloneElement(child, { size });
    }
    return child;
  });

  const groupClasses = [
    'btn-group',
    vertical ? 'btn-group-vertical' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={groupClasses} role="group" {...rest}>
      {childrenWithProps}
    </div>
  );
};

ButtonGroup.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  vertical: PropTypes.bool,
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};

export default ButtonGroup;
