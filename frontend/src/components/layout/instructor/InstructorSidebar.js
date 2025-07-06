import React from 'react';
import SidebarBase from '../base/SidebarBase';
import roleBasedNavigation from '../../../navigation/navigationConfig';

/**
 * InstructorSidebar - Sidebar component for the Instructor role
 * 
 * Uses the SidebarBase component with instructor-specific:
 * - Navigation items from navigationConfig
 * - Styling and branding
 */
const InstructorSidebar = () => {
  return (
    <SidebarBase
      items={roleBasedNavigation.instructor}
      role="instructor"
      title="Instructor Portal"
    />
  );
};

export default InstructorSidebar;
