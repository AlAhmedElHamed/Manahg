import React from 'react';
import BaseLayout from '../base/BaseLayout';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

/**
 * AdminLayout - Layout component for the Admin role
 * 
 * This component uses the BaseLayout and provides:
 * - Admin-specific sidebar navigation
 * - Admin-specific header
 * - Consistent styling for admin pages
 */
const AdminLayout = () => {
  return (
    <BaseLayout
      sidebar={<AdminSidebar />}
      header={<AdminHeader />}
      role="admin"
    />
  );
};

export default AdminLayout;
