import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaLink, FaMoneyBillWave, FaUsers, FaChartLine, FaExternalLinkAlt, FaCopy } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const AffiliateDashboard = () => {
  const { t } = useTranslation();

  // Sample affiliate stats
  const affiliateStats = {
    totalReferrals: 85,
    totalCommission: 3250,
    conversionRate: 12.5,
    clickCount: 680
  };

  // Sample promoted products
  const promotedProducts = [
    {
      id: 1,
      title: "Digital Marketing Masterclass",
      commission: 40,
      sales: 28,
      revenue: 1120,
      clicks: 245,
      conversionRate: 11.4
    },
    {
      id: 2,
      title: "Web Development Bootcamp",
      commission: 35,
      sales: 32,
      revenue: 1120,
      clicks: 310,
      conversionRate: 10.3
    },
    {
      id: 3,
      title: "Social Media Strategy Course",
      commission: 30,
      sales: 25,
      revenue: 750,
      clicks: 125,
      conversionRate: 20.0
    }
  ];

  // Sample payout history
  const payoutHistory = [
    {
      id: 1,
      date: "May 15, 2025",
      amount: 850,
      status: "Paid",
      method: "Bank Transfer"
    },
    {
      id: 2,
      date: "April 15, 2025",
      amount: 720,
      status: "Paid",
      method: "Bank Transfer"
    },
    {
      id: 3,
      date: "March 15, 2025",
      amount: 680,
      status: "Paid",
      method: "Bank Transfer"
    }
  ];

  // Copy affiliate link to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        alert('Affiliate link copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  };

  return (
    <div className="dashboard-container affiliate-dashboard-container">
      <div className="dashboard-header affiliate-dashboard-header" style={{backgroundColor: '#fdf4ff', padding: '20px', borderRadius: '8px'}}>
        <div>
          <div className="dashboard-role-indicator affiliate-role" style={{backgroundColor: '#c026d3'}}>Affiliate Dashboard</div>
          <h1 style={{color: '#a21caf'}}>{t('dashboard.affiliateDashboard')}</h1>
          <p className="dashboard-subtitle">{t('dashboard.welcomeAffiliate')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon referrals">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalReferrals')}</h3>
              <p className="stat-value">{affiliateStats.totalReferrals}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon commission">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalCommission')}</h3>
              <p className="stat-value">EGP{affiliateStats.totalCommission.toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon conversion">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.conversionRate')}</h3>
              <p className="stat-value">{affiliateStats.conversionRate}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon clicks">
              <FaLink />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.clickCount')}</h3>
              <p className="stat-value">{affiliateStats.clickCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.yourAffiliateLink')}</h2>
          </div>
          <div className="affiliate-link-container">
            <div className="affiliate-link-box">
              <input 
                type="text" 
                readOnly 
                value="https://coursefunnels.com/?ref=your_affiliate_id" 
                className="affiliate-link-input"
              />
              <button 
                className="copy-button"
                onClick={() => copyToClipboard("https://coursefunnels.com/?ref=your_affiliate_id")}
              >
                <FaCopy /> {t('dashboard.copy')}
              </button>
            </div>
            <p className="affiliate-link-help">{t('dashboard.affiliateLinkHelp')}</p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.promotedProducts')}</h2>
            <Link to="/affiliate/products" className="view-all-button">
              <FaExternalLinkAlt /> {t('dashboard.viewAllProducts')}
            </Link>
          </div>
          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>{t('dashboard.product')}</th>
                  <th>{t('dashboard.commission')}</th>
                  <th>{t('dashboard.sales')}</th>
                  <th>{t('dashboard.revenue')}</th>
                  <th>{t('dashboard.clicks')}</th>
                  <th>{t('dashboard.conversionRate')}</th>
                  <th>{t('dashboard.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {promotedProducts.map(product => (
                  <tr key={product.id}>
                    <td>{product.title}</td>
                    <td>{product.commission}%</td>
                    <td>{product.sales}</td>
                    <td>EGP{product.revenue}</td>
                    <td>{product.clicks}</td>
                    <td>{product.conversionRate}%</td>
                    <td>
                      <div className="product-actions">
                        <button 
                          className="copy-link-button"
                          onClick={() => copyToClipboard(`https://coursefunnels.com/course/${product.id}?ref=your_affiliate_id`)}
                        >
                          <FaCopy /> {t('dashboard.copyLink')}
                        </button>
                        <Link to={`/affiliate/products/${product.id}/promote`} className="promote-button">
                          {t('dashboard.promote')}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.payoutHistory')}</h2>
            <Link to="/affiliate/payouts" className="view-all-button">
              <FaExternalLinkAlt /> {t('dashboard.viewAllPayouts')}
            </Link>
          </div>
          <div className="payouts-table">
            <table>
              <thead>
                <tr>
                  <th>{t('dashboard.date')}</th>
                  <th>{t('dashboard.amount')}</th>
                  <th>{t('dashboard.status')}</th>
                  <th>{t('dashboard.method')}</th>
                </tr>
              </thead>
              <tbody>
                {payoutHistory.map(payout => (
                  <tr key={payout.id}>
                    <td>{payout.date}</td>
                    <td>EGP{payout.amount}</td>
                    <td>
                      <span className={`status-badge ${payout.status.toLowerCase()}`}>
                        {payout.status}
                      </span>
                    </td>
                    <td>{payout.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffiliateDashboard;
