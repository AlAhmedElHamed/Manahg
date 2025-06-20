import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import AffiliateRegistration from './AffiliateRegistration';
import AffiliateDashboard from './AffiliateDashboard';
import './AffiliateProgram.css';

/**
 * Main component for the affiliate program
 * Handles switching between registration and dashboard views
 */
const AffiliateProgram = () => {
  const { t } = useTranslation('courses');
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [affiliateStatus, setAffiliateStatus] = useState(null);
  
  
const checkAffiliateStatus = useCallback(async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call to check the user's affiliate status
        // For now, we'll simulate a response after a delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // For demo purposes, we'll set this to true to show the dashboard
        // In a real app, this would be based on the API response
        const mockIsAffiliate = true;
        const mockStatus = 'active'; // Could be 'active', 'pending', or 'inactive'
        
        setIsAffiliate(mockIsAffiliate);
        setAffiliateStatus(mockStatus);
      } catch (error) {
        console.error('Error checking affiliate status:', error);
        setIsAffiliate(false);
        setAffiliateStatus(null);
      } finally {
        setIsLoading(false);
      }
    }, []);

  // Check if the user is already an affiliate
  useEffect(() => {
    // Call the function to check affiliate status
    checkAffiliateStatus();
  }, []);
  
  // Determine which nav link is active
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="affiliate-program loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }
  
  // Render appropriate view based on affiliate status
  return (
    <div className="affiliate-program">
      {isAffiliate && (
        <div className="affiliate-navigation">
          <div className="nav-links">
            <Link to="/affiliate-program" className={`nav-link ${isActive('/affiliate-program') ? 'active' : ''}`}>
              <i className="fas fa-tachometer-alt"></i>
              {t('affiliate.dashboard')}
            </Link>
            <Link to="/affiliate-program/commission-structure" className={`nav-link ${isActive('/affiliate-program/commission-structure') ? 'active' : ''}`}>
              <i className="fas fa-percentage"></i>
              {t('affiliate.commissionStructure')}
            </Link>
            <Link to="/affiliate-program/tracking-links" className={`nav-link ${isActive('/affiliate-program/tracking-links') ? 'active' : ''}`}>
              <i className="fas fa-link"></i>
              {t('affiliate.trackingLinks')}
            </Link>
            <Link to="/affiliate-program/analytics" className={`nav-link ${isActive('/affiliate-program/analytics') ? 'active' : ''}`}>
              <i className="fas fa-chart-bar"></i>
              {t('affiliate.analytics')}
            </Link>
            <Link to="/affiliate-program/payments" className={`nav-link ${isActive('/affiliate-program/payments') ? 'active' : ''}`}>
              <i className="fas fa-money-bill-wave"></i>
              {t('affiliate.payments')}
            </Link>
          </div>
        </div>
      )}
      
      {isAffiliate ? (
        <AffiliateDashboard />
      ) : (
        <AffiliateRegistration />
      )}
    </div>
  );
};

export default AffiliateProgram;

