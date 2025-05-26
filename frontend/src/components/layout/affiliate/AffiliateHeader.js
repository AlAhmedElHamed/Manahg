import React from 'react';
import HeaderBase from '../base/HeaderBase';
import { useTranslation } from 'react-i18next';

/**
 * AffiliateHeader - Header component for the Affiliate role
 * 
 * Uses the HeaderBase component with affiliate-specific:
 * - Title and branding
 * - Role-specific controls
 */
const AffiliateHeader = () => {
  const { t } = useTranslation();
  
  return (
    <HeaderBase
      role="affiliate"
      title={t('affiliate.dashboard')}
      showBackButton={false}
    />
  );
};

export default AffiliateHeader;
