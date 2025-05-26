import React from 'react';
import SidebarBase from '../base/SidebarBase';
import navigationConfig from '../../../navigation/navigationConfig';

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
      items={navigationConfig.affiliate}
      role="affiliate"
      title="Affiliate Portal"
    />
  );
};

export default AffiliateSidebar;
