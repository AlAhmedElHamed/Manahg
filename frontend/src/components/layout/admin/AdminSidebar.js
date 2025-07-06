import React from 'react';
import SidebarBase from '../base/SidebarBase';
import roleBasedNavigation from '../../../navigation/navigationConfig';

/**
 * AdminSidebar - Sidebar component for the Admin role
 * 
 * Uses the SidebarBase component with admin-specific:
 * - Navigation items from navigationConfig
 * - Styling and branding
 */
const AdminSidebar = () => {
  return (
    <SidebarBase
      items={roleBasedNavigation.admin}
      role="admin"
      title="Admin Dashboard"
    />
  );
};

export default AdminSidebar;
