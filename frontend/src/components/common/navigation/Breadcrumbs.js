import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from '../icons';
import './Breadcrumbs.css';

/**
 * Breadcrumbs component for hierarchical navigation
 * @param {array} items - Array of breadcrumb items with label and path properties
 * @param {boolean} showHome - Whether to show the home icon at the beginning
 * @param {string} homeUrl - URL for the home link
 * @param {string} separator - Custom separator between breadcrumb items
 * @param {boolean} collapsed - Whether to collapse long breadcrumb paths
 * @param {number} maxVisible - Maximum number of visible items when collapsed
 */
const Breadcrumbs = ({ 
  items, 
  showHome = true, 
  homeUrl = '/', 
  separator = null,
  collapsed = false,
  maxVisible = 3
}) => {
  // If no custom separator is provided, use the default chevron icon
  const defaultSeparator = <ChevronRightIcon className="breadcrumb-separator-icon" />;
  const breadcrumbSeparator = separator || defaultSeparator;

  // Handle collapsed breadcrumbs
  const renderItems = () => {
    if (!collapsed || items.length <= maxVisible) {
      return items.map((item, index) => (
        <li key={index} className="breadcrumb-item">
          {index > 0 && <span className="breadcrumb-separator">{breadcrumbSeparator}</span>}
          {item.path ? (
            <Link to={item.path} className="breadcrumb-link">
              {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
              <span className="breadcrumb-label">{item.label}</span>
            </Link>
          ) : (
            <span className="breadcrumb-text">
              {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
              <span className="breadcrumb-label">{item.label}</span>
            </span>
          )}
        </li>
      ));
    }

    // Show first item, ellipsis, and last (maxVisible - 1) items
    const firstItem = items[0];
    const lastItems = items.slice(-(maxVisible - 1));
    
    return (
      <>
        <li key="first" className="breadcrumb-item">
          {firstItem.path ? (
            <Link to={firstItem.path} className="breadcrumb-link">
              {firstItem.icon && <span className="breadcrumb-icon">{firstItem.icon}</span>}
              <span className="breadcrumb-label">{firstItem.label}</span>
            </Link>
          ) : (
            <span className="breadcrumb-text">
              {firstItem.icon && <span className="breadcrumb-icon">{firstItem.icon}</span>}
              <span className="breadcrumb-label">{firstItem.label}</span>
            </span>
          )}
        </li>
        <li key="ellipsis" className="breadcrumb-item breadcrumb-ellipsis">
          <span className="breadcrumb-separator">{breadcrumbSeparator}</span>
          <span className="breadcrumb-text">...</span>
        </li>
        {lastItems.map((item, index) => (
          <li key={`last-${index}`} className="breadcrumb-item">
            <span className="breadcrumb-separator">{breadcrumbSeparator}</span>
            {item.path ? (
              <Link to={item.path} className="breadcrumb-link">
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                <span className="breadcrumb-label">{item.label}</span>
              </Link>
            ) : (
              <span className="breadcrumb-text">
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                <span className="breadcrumb-label">{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </>
    );
  };

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol className="breadcrumb-list">
        {showHome && (
          <li className="breadcrumb-item breadcrumb-home">
            <Link to={homeUrl} className="breadcrumb-link" aria-label="Home">
              <HomeIcon className="breadcrumb-home-icon" />
            </Link>
          </li>
        )}
        {renderItems()}
      </ol>
    </nav>
  );
};

Breadcrumbs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      path: PropTypes.string,
      icon: PropTypes.node
    })
  ).isRequired,
  showHome: PropTypes.bool,
  homeUrl: PropTypes.string,
  separator: PropTypes.node,
  collapsed: PropTypes.bool,
  maxVisible: PropTypes.number
};

export default Breadcrumbs;
