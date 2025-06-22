import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { FaBars } from 'react-icons/fa';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { translateNavItem } from '../../../utils/navigationTranslation';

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
            {items && items.map((item, index) => (
              <li 
                key={`${role}-nav-${index}`} 
                className={`sidebar-menu-item ${isActive(item.path) ? 'active' : ''}`}
              >
                {item.children ? (
                  // Item with submenu
                  <>
                    <button
                      className={`sidebar-menu-button ${isSubmenuActive(item.children) ? 'active' : ''}`}
                      onClick={() => toggleSubmenu(index)}
                      aria-expanded={expandedMenus[index]}
                    >
                      <span className="sidebar-menu-icon">{item.icon}</span>
                      {isOpen && (
                        <>
                          <span className="sidebar-menu-text">{translateNavItem(t, role, item.title)}</span>
                          <span className="sidebar-menu-arrow">
                            {expandedMenus[index] ? '▲' : '▼'}
                          </span>
                        </>
                      )}
                    </button>
                    {expandedMenus[index] && isOpen && (
                      <ul className="sidebar-submenu">
                        {item.children.map((subItem, subIndex) => (
                          <li 
                            key={`${role}-subnav-${index}-${subIndex}`} 
                            className={`sidebar-submenu-item ${isActive(subItem.path) ? 'active' : ''}`}
                          >
                            <Link 
                              to={subItem.path} 
                              className="sidebar-submenu-link"
                            >
                              <span className="sidebar-submenu-icon">{subItem.icon}</span>
                              <span className="sidebar-submenu-text">{translateNavItem(t, role, subItem.title)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  // Regular item
                  <Link 
                    to={item.path} 
                    className="sidebar-menu-link"
                  >
                    <span className="sidebar-menu-icon">{item.icon}</span>
                    {isOpen && (
                      <span className="sidebar-menu-text">{translateNavItem(t, role, item.title)}</span>
                    )}
                  </Link>
                )}
              </li>
            ))}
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

