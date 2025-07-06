import React from 'react';
import SidebarBase from '../base/SidebarBase';
import roleBasedNavigation from '../../../navigation/navigationConfig';

/**
 * AffiliateSidebar - Sidebar component for the Affiliate role
 * 
 * Uses the SidebarBase component with affiliate-specific:
 * - Navigation items from navigationConfig
 * - Styling and branding
 */
const AffiliateSidebar = () => {
  return (
    <SidebarBase
      items={roleBasedNavigation.affiliate}
      role="affiliate"
      title="Affiliate Portal"
    />
  );
};

export default AffiliateSidebar;
