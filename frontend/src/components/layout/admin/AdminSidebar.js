import React from 'react';
import SidebarBase from '../base/SidebarBase';
import navigationConfig from '../../../navigation/navigationConfig';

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
      items={navigationConfig.admin}
      role="admin"
      title="Admin Dashboard"
    />
  );
};

export default AdminSidebar;
