import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { FaBars } from 'react-icons/fa';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { translateNavItem } from '../../../utils/navigationTranslation';

// Safe rendering helper for any potentially problematic value
const SafeRender = ({ value }) => {
  if (value === null || value === undefined) {
    return null;
  }
  
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return <>{value}</>;
  }
  
  if (React.isValidElement(value)) {
    return value;
  }
  
  // If it's an object or array, don't render it directly
  return null;
};

/**
 * SidebarBase - Core sidebar component that all role-specific sidebars will extend
 * 
 * Features:
 * - Collapsible sidebar with toggle button
 * - Active link highlighting
 * - Expandable submenu support
 * - Role-specific styling
 * 
 * @param {Object} props Component props
 * @param {Array} props.items Navigation items to display
 * @param {string} props.role Role identifier for styling variations
 * @param {string} props.logoUrl URL to the logo image
 * @param {string} props.title Title to display in the sidebar header
 */
const SidebarBase = ({ items = [], role, logoUrl, title }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedMenus, setExpandedMenus] = useState({});
  const location = useLocation();
  const { currentUser } = useAuth();
  const { t } = useTranslation(['common', 'roles']);
  
  // Filter items by role and add path prefixes
  const pathPrefix = `/${role}`;
  
  // Create a deep clone of navigation items without problematic objects
  const safeCloneNavItem = (item) => {
    if (!item || typeof item !== 'object') return {};
    
    // Create a safe base item with only primitive values and valid React elements
    const safeItem = {
      id: item.id || '',
      title: item.title || '',
      path: item.path || ''
    };
    
    // Only include icon if it's a valid React element
    if (item.icon && React.isValidElement(item.icon)) {
      safeItem.icon = item.icon;
    } else {
      safeItem.icon = null;
    }
    
    // Only include badge if it has the expected structure
    if (item.badge && typeof item.badge === 'object' && item.badge !== null) {
      safeItem.badge = {
        text: typeof item.badge.text === 'string' ? item.badge.text : '',
        color: typeof item.badge.color === 'string' ? item.badge.color : 'primary'
      };
    }
    
    return safeItem;
  };
  
  // Process and filter navigation items
  const filteredItems = items && Array.isArray(items) ? items
    .filter(item => item && item.roles && Array.isArray(item.roles) && item.roles.includes(role))
    .map(item => {
      const safeItem = safeCloneNavItem(item);
      
      // Add path prefix, but avoid duplication
      // Check if path already starts with /{role}
      const alreadyHasPrefix = item.path.startsWith(`/${role}`);
      safeItem.path = item.path === '/dashboard' ? 
        `${pathPrefix}/dashboard` : 
        alreadyHasPrefix ? item.path : `${pathPrefix}${item.path}`;
      
      // Process children if they exist
      if (item.children && Array.isArray(item.children)) {
        safeItem.children = item.children
          .map(child => {
            const safeChild = safeCloneNavItem(child);
            // Check if child path already starts with /{role}
            const childAlreadyHasPrefix = child.path.startsWith(`/${role}`);
            safeChild.path = childAlreadyHasPrefix ? child.path : `${pathPrefix}${child.path}`;
            return safeChild;
          })
          .filter(Boolean); // Remove any null/undefined children
      }
      
      return safeItem;
    }) : [];

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const toggleSubmenu = (menuKey) => {
    setExpandedMenus({
      ...expandedMenus,
      [menuKey]: !expandedMenus[menuKey]
    });
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Check if any submenu item is active
  const isSubmenuActive = (items) => {
    return items.some(item => isActive(item.path));
  };

  // Default logo if not provided
  const defaultLogo = "https://cdn.salla.network/images/logo/logo-wide.svg";

  return (
    <div className={`sidebar ${role}-sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand">
          {isOpen ? (
            <>
              <img 
                src={logoUrl || defaultLogo} 
                alt={title || "CourseFunnels"} 
                className="sidebar-logo" 
              />
              <span className="sidebar-title">{title || "CourseFunnels"}</span>
            </>
          ) : (
            <img 
              src={logoUrl || defaultLogo} 
              alt={title || "CourseFunnels"} 
              className="sidebar-logo-small" 
            />
          )}
        </div>
        <button 
          className="sidebar-toggle" 
          onClick={toggleSidebar}
          aria-label={isOpen ? t('common.collapseSidebar') : t('common.expandSidebar')}
        >
          <FaBars />
        </button>
      </div>

      <div className="sidebar-content">
        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            {filteredItems.map((item, index) => {
              // Skip rendering if item is missing required properties
              if (!item || !item.path || typeof item.title !== 'string') {
                return null;
              }
              
              // Safe title rendering
              const safeTitle = typeof item.title === 'string' ? item.title : '';
              
              // Safe badge rendering
              const renderBadge = (badge) => {
                if (!badge || typeof badge !== 'object') return null;
                const badgeText = typeof badge.text === 'string' ? badge.text : '';
                const badgeColor = typeof badge.color === 'string' ? badge.color : 'primary';
                
                if (!badgeText) return null;
                
                return (
                  <span className={`sidebar-badge sidebar-badge-${badgeColor}`}>
                    <SafeRender value={badgeText} />
                  </span>
                );
              };
              
              return (
                <li 
                  key={`${role}-nav-${index}`} 
                  className={`sidebar-menu-item ${isActive(item.path) ? 'active' : ''}`}
                >
                  {item.children && Array.isArray(item.children) ? (
                    // Item with submenu
                    <>
                      <button
                        className={`sidebar-menu-button ${isSubmenuActive(item.children) ? 'active' : ''}`}
                        onClick={() => toggleSubmenu(index)}
                        aria-expanded={expandedMenus[index]}
                      >
                        <span className="sidebar-menu-icon">
                          {React.isValidElement(item.icon) ? item.icon : null}
                        </span>
                        {isOpen && (
                          <>
                            <span className="sidebar-menu-text"><SafeRender value={translateNavItem(t, role, safeTitle)} /></span>
                            {renderBadge(item.badge)}
                            <span className="sidebar-menu-arrow">
                              {expandedMenus[index] ? '▲' : '▼'}
                            </span>
                          </>
                        )}
                      </button>
                      {expandedMenus[index] && isOpen && (
                        <ul className="sidebar-submenu">
                          {item.children.map((subItem, subIndex) => {
                            // Skip rendering if subItem is missing required properties
                            if (!subItem || !subItem.path || typeof subItem.title !== 'string') {
                              return null;
                            }
                            
                            // Safe submenu title rendering
                            const safeSubTitle = typeof subItem.title === 'string' ? subItem.title : '';
                            
                            return (
                              <li 
                                key={`${role}-subnav-${index}-${subIndex}`} 
                                className={`sidebar-submenu-item ${isActive(subItem.path) ? 'active' : ''}`}
                              >
                                <Link 
                                  to={subItem.path} 
                                  className="sidebar-submenu-link"
                                >
                                  <span className="sidebar-submenu-icon">
                                    {React.isValidElement(subItem.icon) ? subItem.icon : null}
                                  </span>
                                  <span className="sidebar-submenu-text"><SafeRender value={translateNavItem(t, role, safeSubTitle)} /></span>
                                  {renderBadge(subItem.badge)}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </>
                  ) : (
                    // Regular item
                    <Link 
                      to={item.path} 
                      className="sidebar-menu-link"
                    >
                      <span className="sidebar-menu-icon">
                        {React.isValidElement(item.icon) ? item.icon : null}
                      </span>
                      {isOpen && (
                        <>
                          <span className="sidebar-menu-text"><SafeRender value={translateNavItem(t, role, safeTitle)} /></span>
                          {renderBadge(item.badge)}
                        </>
                      )}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {isOpen && (
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {currentUser?.avatar ? (
                <img src={currentUser.avatar} alt={currentUser.name} />
              ) : (
                <div className="sidebar-user-initial">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
              )}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{currentUser?.name || t('common.user')}</div>
              <div className="sidebar-user-role">{t(`roles.${currentUser?.role}`)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

SidebarBase.propTypes = {
  items: PropTypes.array,
  role: PropTypes.string.isRequired,
  logoUrl: PropTypes.string,
  title: PropTypes.string
};

SidebarBase.defaultProps = {
  items: []
};

export default SidebarBase;

