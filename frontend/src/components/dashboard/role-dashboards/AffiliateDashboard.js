import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaLink, FaMoneyBillWave, FaUsers, FaChartLine, FaExternalLinkAlt, FaCopy } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { analyticsService } from '../../../services/analyticsService';

const AffiliateDashboard = () => {
  const { t } = useTranslation('affiliate');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [affiliateStats, setAffiliateStats] = useState({
    totalEarnings: 0,
    pendingPayouts: 0,
    conversionRate: 0,
    clickCount: 0,
    referralCount: 0,
    activeReferrals: 0
  });
  const [promotedProducts, setPromotedProducts] = useState([]);
  const [payoutHistory, setPayoutHistory] = useState([]);
  
  useEffect(() => {
    const fetchAffiliateData = async () => {
      setLoading(true);
      try {
        // Fetch data in parallel from both sources
        const [statsResponse, productsResponse, payoutsResponse, analyticsData] = await Promise.all([
          axios.get('/api/affiliate/dashboard/stats'),
          axios.get('/api/affiliate/products'),
          axios.get('/api/affiliate/payouts'),
          analyticsService.getAffiliateAnalytics()
        ]);
        
        // Merge analytics data with affiliate stats
        const enhancedStats = {
          ...statsResponse.data,
          ...analyticsData
        };
        
        setAffiliateStats(enhancedStats);
        setPromotedProducts(productsResponse.data);
        setPayoutHistory(payoutsResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching affiliate dashboard data:', err);
        setError(err.message || 'Failed to load dashboard data');
        setLoading(false);
      }
    };
    
    fetchAffiliateData();
    
    // Set up data refresh interval (5 minutes)
    const interval = setInterval(fetchAffiliateData, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Copy affiliate link to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        alert('Affiliate link copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy: ', err);
      });
  };
  
  if (loading) {
    return (
      <div className="dashboard-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dashboard-container error-state">
        <div className="error-message">
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header affiliate-dashboard-header">
        <div>
          <div className="dashboard-role-indicator affiliate-role">Affiliate Dashboard</div>
          <h1>{t('dashboard.affiliateDashboard')}</h1>
          <p className="dashboard-subtitle">{t('dashboard.welcomeAffiliate')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon earnings-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalEarnings')}</h3>
              <p className="stat-value">${affiliateStats.totalEarnings.toLocaleString()}</p>
              <p className="stat-change positive">+{affiliateStats.earningsGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon referrals-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalReferrals')}</h3>
              <p className="stat-value">{affiliateStats.totalReferrals}</p>
              <p className="stat-change positive">+{affiliateStats.referralsGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon clicks-icon">
              <FaLink />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalClicks')}</h3>
              <p className="stat-value">{affiliateStats.totalClicks}</p>
              <p className="stat-change positive">+{affiliateStats.clicksGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon conversion-icon">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.conversionRate')}</h3>
              <p className="stat-value">{affiliateStats.conversionRate}%</p>
              <p className="stat-change positive">+{affiliateStats.conversionGrowth}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid affiliate-grid">
        <div className="dashboard-card affiliate-links">
          <h2>{t('dashboard.yourAffiliateLinks')}</h2>
          <div className="card-content">
            <div className="affiliate-link-item">
              <div className="link-details">
                <h3>{t('dashboard.mainAffiliateLink')}</h3>
                <div className="link-url">
                  <span className="url-text">{affiliateStats.affiliateLink}</span>
                  <button 
                    className="copy-btn" 
                    onClick={() => copyToClipboard(affiliateStats.affiliateLink)}
                    aria-label={t('dashboard.copyLink')}
                  >
                    <FaCopy />
                  </button>
                </div>
              </div>
              <div className="link-stats">
                <div className="link-stat">
                  <span className="stat-label">{t('dashboard.clicks')}</span>
                  <span className="stat-value">{affiliateStats.mainLinkClicks}</span>
                </div>
                <div className="link-stat">
                  <span className="stat-label">{t('dashboard.conversions')}</span>
                  <span className="stat-value">{affiliateStats.mainLinkConversions}</span>
                </div>
                <div className="link-stat">
                  <span className="stat-label">{t('dashboard.convRate')}</span>
                  <span className="stat-value">{affiliateStats.mainLinkConversionRate}%</span>
                </div>
              </div>
            </div>
            <Link to="/affiliate/links" className="dashboard-action-btn">
              {t('dashboard.manageLinks')}
            </Link>
          </div>
        </div>

        <div className="dashboard-card promoted-products">
          <h2>{t('dashboard.promotedProducts')}</h2>
          <div className="card-content">
            <div className="product-list">
              {promotedProducts.map((product, index) => (
                <div className="product-item" key={index}>
                  <img src={product.image} alt={product.name} className="product-image" />
                  <div className="product-details">
                    <h3>{product.name}</h3>
                    <p className="product-commission">
                      {t('dashboard.commission')}: {product.commissionRate}%
                    </p>
                    <div className="product-stats">
                      <span className="stat">
                        {t('dashboard.clicks')}: {product.clicks}
                      </span>
                      <span className="stat">
                        {t('dashboard.conversions')}: {product.conversions}
                      </span>
                      <span className="stat">
                        {t('dashboard.earnings')}: ${product.earnings}
                      </span>
                    </div>
                    <div className="product-actions">
                      <button 
                        className="promote-btn"
                        onClick={() => copyToClipboard(product.affiliateLink)}
                      >
                        <FaCopy /> {t('dashboard.copyLink')}
                      </button>
                      <a 
                        href={product.previewLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="preview-btn"
                      >
                        <FaExternalLinkAlt /> {t('dashboard.preview')}
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/affiliate/products" className="dashboard-action-btn">
              {t('dashboard.viewAllProducts')}
            </Link>
          </div>
        </div>

        <div className="dashboard-card payout-history">
          <h2>{t('dashboard.payoutHistory')}</h2>
          <div className="card-content">
            <div className="payout-list">
              {payoutHistory.map((payout, index) => (
                <div className="payout-item" key={index}>
                  <div className="payout-date">{payout.date}</div>
                  <div className="payout-amount">${payout.amount}</div>
                  <div className="payout-status">
                    <span className={`status-badge ${payout.status.toLowerCase()}`}>
                      {payout.status}
                    </span>
                  </div>
                  <div className="payout-method">{payout.method}</div>
                </div>
              ))}
            </div>
            <Link to="/affiliate/payouts" className="dashboard-action-btn">
              {t('dashboard.viewAllPayouts')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffiliateDashboard;
