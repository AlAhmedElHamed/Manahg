import React from 'react';
import HeaderBase from '../base/HeaderBase';
import { useTranslation } from 'react-i18next';

/**
 * SaaSHeader - Header component for the SaaS Admin role
 * 
 * Uses the HeaderBase component with SaaS-specific:
 * - Title and branding
 * - Back to main app button
 * - Role-specific controls
 */
const SaaSHeader = () => {
  const { t } = useTranslation(['saas', 'courses']);
  
  return (
    <HeaderBase
      role="saas"
      title={t('saas:saas.dashboard')}
      showBackButton={true}
      backButtonUrl="/admin/dashboard"
    />
  );
};

export default SaaSHeader;

