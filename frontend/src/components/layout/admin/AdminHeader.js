import React from 'react';
import HeaderBase from '../base/HeaderBase';
import { useTranslation } from 'react-i18next';

/**
 * AdminHeader - Header component for the Admin role
 * 
 * Uses the HeaderBase component with admin-specific:
 * - Title and branding
 * - Role-specific controls
 */
const AdminHeader = () => {
  const { t } = useTranslation('admin');
  
  return (
    <HeaderBase
      role="admin"
      title={t('admin.dashboardTitle')}
      showBackButton={false}
    />
  );
};

export default AdminHeader;

