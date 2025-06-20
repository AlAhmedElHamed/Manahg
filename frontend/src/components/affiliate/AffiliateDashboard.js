import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { getAffiliateStats, getAffiliatePayments, getAffiliateReferrals } from '../../services/affiliateService';
import { getAffiliateProfile } from '../../services/affiliate.service';
import { useAuth } from '../../contexts/AuthContext';
import './AffiliateDashboard.css';

/**
 * Dashboard for affiliates to track performance, manage links, and view earnings
 */
const AffiliateDashboard = () => {
  const { t } = useTranslation('courses');
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('month');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [affiliateData, setAffiliateData] = useState(null);
  
  // Fetch affiliate data from backend API
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        // Fetch affiliate profile
        const profileData = await getAffiliateProfile();
        
        // Fetch affiliate stats
        const statsData = await getAffiliateStats(user.id, { dateRange });
        
        // Fetch recent referrals
        const referralsData = await getAffiliateReferrals(user.id, { limit: 5 });
        
        // Fetch payment history
        const paymentsData = await getAffiliatePayments(user.id, { limit: 3 });
        
        setAffiliateData({
          status: profileData.status || 'active',
          joinDate: profileData.joinDate || new Date().toISOString(),
          referralCode: profileData.referralCode || 'N/A',
          referralLink: profileData.referralLink || '',
          balance: statsData.earnings?.pending || 0,
          pendingPayment: statsData.earnings?.pending || 0,
          totalEarnings: statsData.earnings?.total || 0,
          conversionRate: statsData.referrals?.conversionRate || 0,
          clicks: {
            today: statsData.clicks?.today || 0,
            week: statsData.clicks?.week || 0,
            month: statsData.clicks?.month || 0,
            total: statsData.clicks?.total || 0
          },
          referrals: {
            today: statsData.referrals?.today || 0,
            week: statsData.referrals?.week || 0,
            month: statsData.referrals?.month || 0,
            total: statsData.referrals?.total || 0
          },
          commissions: {
            today: statsData.earnings?.today || 0,
            week: statsData.earnings?.week || 0,
            month: statsData.earnings?.month || 0,
            total: statsData.earnings?.total || 0
          },
          recentReferrals: referralsData || [],
          paymentHistory: paymentsData || [],
          promotionalMaterials: profileData.promotionalMaterials || []
        });
      } catch (err) {
        console.error('Error fetching affiliate data:', err);
        setError('Failed to load affiliate data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [user?.id, dateRange]);
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  // Handle date range change
  const handleDateRangeChange = (range) => {
    setDateRange(range);
  };
  
  // Copy referral link to clipboard
  const copyReferralLink = () => {
    if (affiliateData?.referralLink) {
      navigator.clipboard.writeText(affiliateData.referralLink)
        .then(() => {
          alert(t('affiliate.linkCopied'));
        })
        .catch(err => {
          console.error('Error copying text: ', err);
        });
    }
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };
  
  // Get status class
  const getStatusClass = (status) => {
    switch (status) {
      case 'approved':
        return 'status-approved';
      case 'pending':
        return 'status-pending';
      case 'rejected':
        return 'status-rejected';
      default:
        return '';
    }
  };
  
  // Get status text
  const getStatusText = (status) => {
    switch (status) {
      case 'approved':
        return t('affiliate.statusApproved');
      case 'pending':
        return t('affiliate.statusPending');
      case 'rejected':
        return t('affiliate.statusRejected');
      default:
        return status;
    }
  };
  
  // Get date range value based on selected range
  const getDateRangeValue = (data) => {
    if (!data) return 0;
    
    switch (dateRange) {
      case 'today':
        return data.today || 0;
      case 'week':
        return data.week || 0;
      case 'month':
        return data.month || 0;
      case 'all':
        return data.total || 0;
      default:
        return data.month || 0;
    }
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="affiliate-dashboard loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }
  
  // Render dashboard content
  return (
    <div className="affiliate-dashboard">
      <div className="dashboard-header">
        <h1>{t('affiliate.dashboard')}</h1>
        
        <div className="affiliate-status">
          <span className={`status-badge status-${affiliateData?.status}`}>
            {t(`affiliate.status${affiliateData?.status?.charAt(0).toUpperCase() + affiliateData?.status?.slice(1)}`)}
          </span>
          <span className="join-date">
            {t('affiliate.memberSince', { date: formatDate(affiliateData?.joinDate) })}
          </span>
        </div>
      </div>
      
      <div className="referral-link-section">
        <div className="section-header">
          <h2>{t('affiliate.yourReferralLink')}</h2>
          <p>{t('affiliate.shareReferralLinkDescription')}</p>
        </div>
        
        <div className="referral-link-container">
          <div className="referral-link">
            <input 
              type="text" 
              value={affiliateData?.referralLink || ''} 
              readOnly 
            />
            <button className="copy-button" onClick={copyReferralLink}>
              <i className="fas fa-copy"></i>
              {t('affiliate.copy')}
            </button>
          </div>
          
          <div className="referral-code">
            <span className="code-label">{t('affiliate.referralCode')}:</span>
            <span className="code-value">{affiliateData?.referralCode}</span>
          </div>
        </div>
      </div>
      
      <div className="dashboard-tabs">
        <div className="tabs-header">
          <button 
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleTabChange('overview')}
          >
            {t('affiliate.overview')}
          </button>
          <button 
            className={`tab-button ${activeTab === 'referrals' ? 'active' : ''}`}
            onClick={() => handleTabChange('referrals')}
          >
            {t('affiliate.referrals')}
          </button>
          <button 
            className={`tab-button ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => handleTabChange('payments')}
          >
            {t('affiliate.payments')}
          </button>
          <button 
            className={`tab-button ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => handleTabChange('materials')}
          >
            {t('affiliate.marketingMaterials')}
          </button>
        </div>
        
        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-tab">
              <div className="date-range-selector">
                <span>{t('affiliate.dateRange')}:</span>
                <div className="range-buttons">
                  <button 
                    className={`range-button ${dateRange === 'today' ? 'active' : ''}`}
                    onClick={() => handleDateRangeChange('today')}
                  >
                    {t('affiliate.today')}
                  </button>
                  <button 
                    className={`range-button ${dateRange === 'week' ? 'active' : ''}`}
                    onClick={() => handleDateRangeChange('week')}
                  >
                    {t('affiliate.thisWeek')}
                  </button>
                  <button 
                    className={`range-button ${dateRange === 'month' ? 'active' : ''}`}
                    onClick={() => handleDateRangeChange('month')}
                  >
                    {t('affiliate.thisMonth')}
                  </button>
                  <button 
                    className={`range-button ${dateRange === 'all' ? 'active' : ''}`}
                    onClick={() => handleDateRangeChange('all')}
                  >
                    {t('affiliate.allTime')}
                  </button>
                </div>
              </div>
              
              <div className="stats-cards">
                <div className="stats-card">
                  <div className="stats-icon">
                    <i className="fas fa-mouse-pointer"></i>
                  </div>
                  <div className="stats-content">
                    <div className="stats-value">{getDateRangeValue(affiliateData?.clicks)}</div>
                    <div className="stats-label">{t('affiliate.clicks')}</div>
                  </div>
                </div>
                
                <div className="stats-card">
                  <div className="stats-icon">
                    <i className="fas fa-user-plus"></i>
                  </div>
                  <div className="stats-content">
                    <div className="stats-value">{getDateRangeValue(affiliateData?.referrals)}</div>
                    <div className="stats-label">{t('affiliate.referrals')}</div>
                  </div>
                </div>
                
                <div className="stats-card">
                  <div className="stats-icon">
                    <i className="fas fa-chart-line"></i>
                  </div>
                  <div className="stats-content">
                    <div className="stats-value">{affiliateData?.conversionRate}%</div>
                    <div className="stats-label">{t('affiliate.conversionRate')}</div>
                  </div>
                </div>
                
                <div className="stats-card">
                  <div className="stats-icon">
                    <i className="fas fa-dollar-sign"></i>
                  </div>
                  <div className="stats-content">
                    <div className="stats-value">{formatCurrency(getDateRangeValue(affiliateData?.commissions))}</div>
                    <div className="stats-label">{t('affiliate.commissions')}</div>
                  </div>
                </div>
              </div>
              
              <div className="earnings-section">
                <div className="earnings-card">
                  <div className="earnings-header">
                    <h3>{t('affiliate.availableBalance')}</h3>
                  </div>
                  <div className="earnings-amount">{formatCurrency(affiliateData?.balance)}</div>
                  <button className="btn btn-primary withdraw-button">
                    {t('affiliate.withdrawFunds')}
                  </button>
                </div>
                
                <div className="earnings-card">
                  <div className="earnings-header">
                    <h3>{t('affiliate.pendingCommissions')}</h3>
                  </div>
                  <div className="earnings-amount">{formatCurrency(affiliateData?.pendingPayment)}</div>
                  <div className="earnings-note">{t('affiliate.pendingNote')}</div>
                </div>
                
                <div className="earnings-card">
                  <div className="earnings-header">
                    <h3>{t('affiliate.totalEarnings')}</h3>
                  </div>
                  <div className="earnings-amount">{formatCurrency(affiliateData?.totalEarnings)}</div>
                  <div className="earnings-note">{t('affiliate.lifetimeEarnings')}</div>
                </div>
              </div>
              
              <div className="recent-referrals">
                <div className="section-header">
                  <h3>{t('affiliate.recentReferrals')}</h3>
                  <Link to="#" className="view-all-link">{t('affiliate.viewAll')}</Link>
                </div>
                
                {affiliateData?.recentReferrals?.length > 0 ? (
                  <div className="referrals-table">
                    <div className="table-header">
                      <div className="header-cell">{t('affiliate.referralId')}</div>
                      <div className="header-cell">{t('affiliate.date')}</div>
                      <div className="header-cell">{t('affiliate.amount')}</div>
                      <div className="header-cell">{t('affiliate.affiliateStatus')}</div>
                    </div>
                    
                    <div className="table-body">
                      {affiliateData.recentReferrals.map(referral => (
                        <div key={referral.id} className="table-row">
                          <div className="table-cell">{referral.id}</div>
                          <div className="table-cell">{formatDate(referral.date)}</div>
                          <div className="table-cell">{formatCurrency(referral.amount)}</div>
                          <div className="table-cell">
                            <span className={`status-badge ${getStatusClass(referral.status)}`}>
                              {getStatusText(referral.status)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <i className="fas fa-user-plus"></i>
                    </div>
                    <p>{t('affiliate.noReferralsYet')}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'referrals' && (
            <div className="referrals-tab">
              <div className="section-header">
                <h3>{t('affiliate.referralHistory')}</h3>
              </div>
              
              {affiliateData?.recentReferrals?.length > 0 ? (
                <div className="referrals-table full-table">
                  <div className="table-header">
                    <div className="header-cell">{t('affiliate.referralId')}</div>
                    <div className="header-cell">{t('affiliate.date')}</div>
                    <div className="header-cell">{t('affiliate.amount')}</div>
                    <div className="header-cell">{t('affiliate.affiliateStatus')}</div>
                    <div className="header-cell">{t('affiliate.affiliateActions')}</div>
                  </div>
                  
                  <div className="table-body">
                    {affiliateData.recentReferrals.map(referral => (
                      <div key={referral.id} className="table-row">
                        <div className="table-cell">{referral.id}</div>
                        <div className="table-cell">{formatDate(referral.date)}</div>
                        <div className="table-cell">{formatCurrency(referral.amount)}</div>
                        <div className="table-cell">
                          <span className={`status-badge ${getStatusClass(referral.status)}`}>
                            {getStatusText(referral.status)}
                          </span>
                        </div>
                        <div className="table-cell">
                          <button className="btn btn-sm btn-outline">
                            {t('affiliate.details')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="fas fa-user-plus"></i>
                  </div>
                  <p>{t('affiliate.noReferralsYet')}</p>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'payments' && (
            <div className="payments-tab">
              <div className="payment-methods-section">
                <div className="section-header">
                  <h3>{t('affiliate.paymentMethods')}</h3>
                  <button className="btn btn-sm btn-primary">
                    <i className="fas fa-plus"></i>
                    {t('affiliate.addPaymentMethod')}
                  </button>
                </div>
                
                <div className="payment-methods">
                  <div className="payment-method active">
                    <div className="method-icon">
                      <i className="fab fa-paypal"></i>
                    </div>
                    <div className="method-details">
                      <div className="method-name">PayPal</div>
                      <div className="method-email">john.doe@example.com</div>
                    </div>
                    <div className="method-actions">
                      <span className="default-badge">{t('affiliate.default')}</span>
                      <button className="btn btn-sm btn-outline">
                        {t('affiliate.edit')}
                      </button>
                    </div>
                  </div>
                  
                  <div className="payment-method">
                    <div className="method-icon">
                      <i className="fas fa-university"></i>
                    </div>
                    <div className="method-details">
                      <div className="method-name">{t('affiliate.bankTransfer')}</div>
                      <div className="method-account">**** **** **** 1234</div>
                    </div>
                    <div className="method-actions">
                      <button className="btn btn-sm btn-outline">
                        {t('affiliate.makeDefault')}
                      </button>
                      <button className="btn btn-sm btn-outline">
                        {t('affiliate.edit')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="payment-history-section">
                <div className="section-header">
                  <h3>{t('affiliate.paymentHistory')}</h3>
                </div>
                
                {affiliateData?.paymentHistory?.length > 0 ? (
                  <div className="payments-table">
                    <div className="table-header">
                      <div className="header-cell">{t('affiliate.paymentId')}</div>
                      <div className="header-cell">{t('affiliate.date')}</div>
                      <div className="header-cell">{t('affiliate.amount')}</div>
                      <div className="header-cell">{t('affiliate.method')}</div>
                      <div className="header-cell">{t('affiliate.actions')}</div>
                    </div>
                    
                    <div className="table-body">
                      {affiliateData.paymentHistory.map(payment => (
                        <div key={payment.id} className="table-row">
                          <div className="table-cell">{payment.id}</div>
                          <div className="table-cell">{formatDate(payment.date)}</div>
                          <div className="table-cell">{formatCurrency(payment.amount)}</div>
                          <div className="table-cell">{payment.method}</div>
                          <div className="table-cell">
                            <button className="btn btn-sm btn-outline">
                              {t('affiliate.receipt')}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <i className="fas fa-file-invoice-dollar"></i>
                    </div>
                    <p>{t('affiliate.noPaymentsYet')}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'materials' && (
            <div className="materials-tab">
              <div className="section-header">
                <h3>{t('affiliate.promotionalMaterials')}</h3>
                <p>{t('affiliate.materialsDescription')}</p>
              </div>
              
              <div className="materials-grid">
                {affiliateData?.promotionalMaterials?.map(material => (
                  <div key={material.id} className="material-card">
                    {material.type === 'banner' && (
                      <div className="material-preview">
                        <img src={material.url} alt={material.name} />
                      </div>
                    )}
                    
                    {material.type === 'text' && (
                      <div className="material-preview text-preview">
                        <div className="preview-content">{material.content}</div>
                      </div>
                    )}
                    
                    <div className="material-details">
                      <div className="material-name">{material.name}</div>
                      <div className="material-actions">
                        {material.type === 'banner' && (
                          <button className="btn btn-sm btn-outline">
                            <i className="fas fa-download"></i>
                            {t('affiliate.download')}
                          </button>
                        )}
                        
                        <button className="btn btn-sm btn-outline">
                          <i className="fas fa-copy"></i>
                          {t('affiliate.copy')}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="custom-links-section">
                <div className="section-header">
                  <h3>{t('affiliate.customLinks')}</h3>
                  <p>{t('affiliate.customLinksDescription')}</p>
                </div>
                
                <div className="custom-link-creator">
                  <div className="form-group">
                    <label htmlFor="custom-url">{t('affiliate.destinationUrl')}</label>
                    <input 
                      type="text" 
                      id="custom-url" 
                      placeholder="https://coursefunnels.com/courses/web-development" 
                    />
                  </div>
                  
                  <button className="btn btn-primary">
                    {t('affiliate.generateLink')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AffiliateDashboard;

