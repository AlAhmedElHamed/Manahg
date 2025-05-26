import React from 'react';
import BaseLayout from '../base/BaseLayout';
import SaaSSidebar from './SaaSSidebar';
import SaaSHeader from './SaaSHeader';

/**
 * SaaSLayout - Layout component for the SaaS Admin role
 * 
 * This component uses the BaseLayout and provides:
 * - SaaS-specific sidebar navigation
 * - SaaS-specific header with back to main app button
 * - Consistent styling for SaaS admin pages
 */
const SaaSLayout = () => {
  return (
    <BaseLayout
      sidebar={<SaaSSidebar />}
      header={<SaaSHeader />}
      role="saas"
    />
  );
};

export default SaaSLayout;
