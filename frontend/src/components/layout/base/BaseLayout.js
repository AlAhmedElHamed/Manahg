import React from 'react';
import { Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';

/**
 * BaseLayout - Core layout component that all role-specific layouts will extend
 * 
 * This component provides the basic structure for all dashboard layouts:
 * - Sidebar navigation (role-specific)
 * - Header with user controls (role-specific)
 * - Main content area with accessibility support
 * 
 * @param {Object} props Component props
 * @param {React.ReactNode} props.sidebar Sidebar component
 * @param {React.ReactNode} props.header Header component
 * @param {string} props.role Role identifier for styling variations
 */
const BaseLayout = ({ sidebar, header, role }) => {
  return (
    <div className={`base-layout ${role}-layout`}>
      {sidebar}
      <div className="layout-content">
        {header}
        <main id="main-content" className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

BaseLayout.propTypes = {
  sidebar: PropTypes.node.isRequired,
  header: PropTypes.node.isRequired,
  role: PropTypes.string.isRequired
};

export default BaseLayout;
