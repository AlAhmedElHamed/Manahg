import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Generates breadcrumb items based on the current URL path
 * 
 * @param {string} pathname - The current URL path
 * @param {Object} customLabels - Custom labels for specific paths
 * @returns {Array} Array of breadcrumb objects with path and label
 */
export const generateBreadcrumbs = (pathname, customLabels = {}) => {
  // Split the path into segments and filter out empty segments
  const segments = pathname.split('/').filter(Boolean);
  
  // Generate breadcrumb items
  return segments.map((segment, index) => {
    // Create the path for this breadcrumb item
    const path = `/${segments.slice(0, index + 1).join('/')}`;
    
    // Check if we have a custom label for this path
    const label = customLabels[path] || 
      // If not, capitalize the segment and replace hyphens with spaces
      segment.charAt(0).toUpperCase() + 
      segment.slice(1).replace(/-/g, ' ');
    
    return { path, label };
  });
};

/**
 * BreadcrumbTrail component that renders breadcrumbs for the current path
 * 
 * @param {Object} props Component props
 * @param {string} props.pathname Current URL path
 * @param {Object} props.customLabels Custom labels for specific paths
 * @param {string} props.separator Separator between breadcrumb items
 */
const BreadcrumbTrail = ({ 
  pathname, 
  customLabels = {}, 
  separator = '/' 
}) => {
  const { t } = useTranslation();
  const breadcrumbs = generateBreadcrumbs(pathname, customLabels);
  
  // Add home breadcrumb at the beginning
  const allBreadcrumbs = [
    { path: '/', label: t('common.home') },
    ...breadcrumbs
  ];
  
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb-container">
      <ol className="breadcrumb-list">
        {allBreadcrumbs.map((crumb, index) => {
          const isLast = index === allBreadcrumbs.length - 1;
          
          return (
            <li 
              key={`breadcrumb-${index}`} 
              className={`breadcrumb-item ${isLast ? 'active' : ''}`}
            >
              {isLast ? (
                <span aria-current="page">{crumb.label}</span>
              ) : (
                <>
                  <Link to={crumb.path}>{crumb.label}</Link>
                  <span className="breadcrumb-separator" aria-hidden="true">
                    {separator}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default BreadcrumbTrail;
