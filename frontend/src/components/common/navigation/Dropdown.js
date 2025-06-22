import React, {useState, useRef, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { ChevronDownIcon } from '../icons';
import './Dropdown.css';

/**
 * Dropdown component for dropdown menus and navigation
 * @param {node} trigger - Element that triggers the dropdown
 * @param {array} items - Array of dropdown items
 * @param {string} placement - Placement of the dropdown (bottom-start, bottom-end, top-start, top-end)
 * @param {string} size - Size of the dropdown (sm, md, lg)
 * @param {boolean} fullWidth - Whether the dropdown should take full width of the parent
 * @param {function} onSelect - Callback function when an item is selected
 */
const Dropdown = ({ 
  trigger, 
  items, 
  placement = 'bottom-start', 
  size = 'md', 
  fullWidth = false,
  onSelect 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  
  const handleClickOutside = useCallback((event) => {
    if (
      dropdownRef.current && 
      !dropdownRef.current.contains(event.target) &&
      triggerRef.current &&
      !triggerRef.current.contains(event.target)
    ) {
      setIsOpen(false);
    }
  }, []);

  const handleEscapeKey = useCallback((event) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close dropdown when pressing Escape key
  useEffect(() => {
    

    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleSelect = (item) => {
    if (item.onClick) {
      item.onClick();
    }
    
    if (onSelect) {
      onSelect(item);
    }
    
    if (!item.keepOpen) {
      setIsOpen(false);
    }
  };

  const renderItems = () => {
    return items.map((item, index) => {
      if (item.divider) {
        return <div key={`divider-${index}`} className="dropdown-divider"></div>;
      }

      if (item.header) {
        return (
          <div key={`header-${index}`} className="dropdown-header">
            {item.label}
          </div>
        );
      }

      return (
        <button
          key={item.id || index}
          className={`dropdown-item ${item.disabled ? 'disabled' : ''} ${item.active ? 'active' : ''}`}
          onClick={() => !item.disabled && handleSelect(item)}
          disabled={item.disabled}
          role="menuitem"
          tabIndex={0}
        >
          {item.icon && <span className="dropdown-item-icon">{item.icon}</span>}
          <span className="dropdown-item-label">{item.label}</span>
          {item.badge && <span className="dropdown-item-badge">{item.badge}</span>}
        </button>
      );
    });
  };

  // Determine dropdown menu classes based on props
  const dropdownMenuClasses = [
    'dropdown-menu',
    `dropdown-${size}`,
    `dropdown-${placement}`,
    isOpen ? 'show' : '',
    fullWidth ? 'dropdown-full-width' : ''
  ].filter(Boolean).join(' ');

  // Custom trigger or default button
  const triggerElement = trigger || (
    <button className="dropdown-toggle">
      <span>Dropdown</span>
      <ChevronDownIcon className="dropdown-arrow" />
    </button>
  );

  return (
    <div className="dropdown">
      <div 
        ref={triggerRef}
        className="dropdown-trigger"
        onClick={toggleDropdown}
      >
        {triggerElement}
      </div>
      <div
        ref={dropdownRef}
        className={dropdownMenuClasses}
        role="menu"
        aria-orientation="vertical"
        aria-hidden={!isOpen}
      >
        {renderItems()}
      </div>
    </div>
  );
};

Dropdown.propTypes = {
  trigger: PropTypes.node,
  items: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.shape({
        id: PropTypes.string,
        label: PropTypes.string.isRequired,
        icon: PropTypes.node,
        badge: PropTypes.node,
        onClick: PropTypes.func,
        disabled: PropTypes.bool,
        active: PropTypes.bool,
        keepOpen: PropTypes.bool
      }),
      PropTypes.shape({
        divider: PropTypes.bool.isRequired
      }),
      PropTypes.shape({
        header: PropTypes.bool.isRequired,
        label: PropTypes.string.isRequired
      })
    ])
  ).isRequired,
  placement: PropTypes.oneOf(['bottom-start', 'bottom-end', 'top-start', 'top-end']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  fullWidth: PropTypes.bool,
  onSelect: PropTypes.func
};

export default Dropdown;
