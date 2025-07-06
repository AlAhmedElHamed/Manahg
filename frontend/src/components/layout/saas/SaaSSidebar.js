import React from 'react';
import SidebarBase from '../base/SidebarBase';
import roleBasedNavigation from '../../../navigation/navigationConfig';

/**
 * SaaSSidebar - Sidebar component for the SaaS Admin role
 * 
 * Uses the SidebarBase component with SaaS-specific:
 * - Navigation items from navigationConfig
 * - Styling and branding
 */
const SaaSSidebar = () => {
  return (
    <SidebarBase
      items={roleBasedNavigation.saas}
      role="saas"
      title="SaaS Admin"
      logoUrl="https://cdn.salla.network/images/logo/logo-wide.svg"
    />
  );
};

export default SaaSSidebar;
