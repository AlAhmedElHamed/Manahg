import React, { useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { useAccessControl } from '../../../contexts/AccessControlContext';

/**
 * RoleBasedMenu - Renders navigation menu items based on user permissions
 * 
 * @param {Array} items - Array of menu items with permission requirements
 * @param {string} className - Optional class name for the menu container
 */
const RoleBasedMenu = ({ items, className = '' }) => {
  const { hasPermission, isLoading } = useAccessControl();
  
  if (isLoading) {
    return <div className="loading-menu">Loading menu...</div>;
  }
  
  // Filter menu items based on permissions
  const filteredItems = items.filter(item => {
    // If no permission requirements, always show
    if (!item.resource || !item.action) return true;
    
    // Check permission
    return hasPermission(item.resource, item.action);
  });
  
  // If no items are visible with current permissions, don't render the menu
  if (filteredItems.length === 0) {
    return null;
  }
  
  return (
    <nav className={`role-based-menu ${className}`}>
      <ul>
        {filteredItems.map((item, index) => (
          <li key={index}>
            <NavLink 
              to={item.path} 
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              {item.icon && <span className="menu-icon">{item.icon}</span>}
              <span className="menu-label">{item.label}</span>
            </NavLink>
            
            {/* Render submenu if exists and user has permission */}
            {item.submenu && (
              <RoleBasedMenu items={item.submenu} className="submenu" />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default RoleBasedMenu;
