import React from 'react';
import SidebarBase from '../base/SidebarBase';
import navigationConfig from '../../../navigation/navigationConfig';

/**
 * StudentSidebar - Sidebar component for the Student role
 * 
 * Uses the SidebarBase component with student-specific:
 * - Navigation items from navigationConfig
 * - Styling and branding
 */
const StudentSidebar = () => {
  return (
    <SidebarBase
      items={navigationConfig.student}
      role="student"
      title="Learning Portal"
    />
  );
};

export default StudentSidebar;
