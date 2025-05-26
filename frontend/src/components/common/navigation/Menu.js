import React, {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ChevronDownIcon, ChevronRightIcon } from '../icons';
import './Menu.css';

/**
 * Menu component for navigation menus, sidebars, and more
 * @param {array} items - Array of menu items
 * @param {string} variant - Visual variant of menu (default, vertical, horizontal)
 * @param {string} size - Size of the menu (sm, md, lg)
 * @param {boolean} collapsible - Whether menu items with children can be collapsed
 * @param {array} defaultExpanded - Array of item IDs that should be expanded by default
 * @param {function} onSelect - Callback function when an item is selected
 */
const Menu = ({ 
  items, 
  variant = 'vertical', 
  size = 'md', 
  collapsible = true,
  defaultExpanded = [],
  onSelect 
}) => {
  const [expandedItems, setExpandedItems] = useState(defaultExpanded || []);
  const [activeItem, setActiveItem] = useState(null);

  const isExpanded = (itemId) => expandedItems.includes(itemId);

  const toggleExpand = (itemId) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId) 
        : [...prev, itemId]
    );
  };

  const handleSelect = (item) => {
    setActiveItem(item.id);
    
    if (onSelect) {
      onSelect(item);
    }
  };

  const renderMenuItems = (menuItems, level = 0) => {
    return menuItems.map((item) => {
      const hasChildren = item.children && item.children.length > 0;
      const isItemExpanded = hasChildren && isExpanded(item.id);
      const isItemActive = activeItem === item.id;
      
      // Determine item classes
      const itemClasses = [
        'menu-item',
        `menu-level-${level}`,
        isItemActive ? 'active' : '',
        item.disabled ? 'disabled' : '',
        hasChildren ? 'has-children' : '',
        isItemExpanded ? 'expanded' : ''
      ].filter(Boolean).join(' ');

      return (
        <li key={item.id} className={itemClasses}>
          {item.path ? (
            <Link
              to={item.path}
              className="menu-link"
              onClick={() => !item.disabled && handleSelect(item)}
              aria-disabled={item.disabled}
            >
              {item.icon && <span className="menu-icon">{item.icon}</span>}
              <span className="menu-label">{item.label}</span>
              {item.badge && <span className="menu-badge">{item.badge}</span>}
              {hasChildren && collapsible && (
                <button 
                  className="menu-expand-button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleExpand(item.id);
                  }}
                  aria-expanded={isItemExpanded}
                >
                  {isItemExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                </button>
              )}
            </Link>
          ) : (
            <div 
              className="menu-item-content"
              onClick={() => !item.disabled && handleSelect(item)}
            >
              {item.icon && <span className="menu-icon">{item.icon}</span>}
              <span className="menu-label">{item.label}</span>
              {item.badge && <span className="menu-badge">{item.badge}</span>}
              {hasChildren && collapsible && (
                <button 
                  className="menu-expand-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(item.id);
                  }}
                  aria-expanded={isItemExpanded}
                >
                  {isItemExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                </button>
              )}
            </div>
          )}
          
          {hasChildren && (
            <ul 
              className={`menu-submenu ${isItemExpanded ? 'expanded' : ''}`}
              aria-hidden={!isItemExpanded}
            >
              {renderMenuItems(item.children, level + 1)}
            </ul>
          )}
        </li>
      );
    });
  };

  const menuClasses = `menu menu-${variant} menu-${size}`;

  return (
    <nav className="menu-container">
      <ul className={menuClasses} role="menu">
        {renderMenuItems(items)}
      </ul>
    </nav>
  );
};

Menu.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      path: PropTypes.string,
      icon: PropTypes.node,
      badge: PropTypes.node,
      disabled: PropTypes.bool,
      children: PropTypes.array
    })
  ).isRequired,
  variant: PropTypes.oneOf(['default', 'vertical', 'horizontal']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  collapsible: PropTypes.bool,
  defaultExpanded: PropTypes.arrayOf(PropTypes.string),
  onSelect: PropTypes.func
};

export default Menu;
