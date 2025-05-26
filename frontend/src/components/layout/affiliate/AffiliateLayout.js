import React from 'react';
import BaseLayout from '../base/BaseLayout';
import AffiliateSidebar from './AffiliateSidebar';
import AffiliateHeader from './AffiliateHeader';

/**
 * AffiliateLayout - Layout component for the Affiliate role
 * 
 * This component uses the BaseLayout and provides:
 * - Affiliate-specific sidebar navigation
 * - Affiliate-specific header
 * - Consistent styling for affiliate pages
 */
const AffiliateLayout = () => {
  return (
    <BaseLayout
      sidebar={<AffiliateSidebar />}
      header={<AffiliateHeader />}
      role="affiliate"
    />
  );
};

export default AffiliateLayout;
