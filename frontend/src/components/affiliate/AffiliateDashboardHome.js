import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAffiliateStats } from '../../services/affiliateService';
import AffiliateService from '../../services/affiliate.service';

const AffiliateDashboardHome = () => {
  const [dashboardData, setDashboardData] = useState({
    stats: null,
    trackingLinks: [],
    recentCommissions: [],
    profile: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock affiliate ID - in real app, this would come from auth context
  const affiliateId = 'current-affiliate-id';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch affiliate-specific data
      const [statsData, trackingLinksData, profileData] = await Promise.all([
        getAffiliateStats(affiliateId),
        AffiliateService.getTrackingLinks({ limit: 5 }),
        AffiliateService.getAffiliateProfile()
      ]);

      // Mock recent commissions data (would come from API in real implementation)
      const recentCommissions = [
        {
          id: 1,
          amount: 125.50,
          course: 'Advanced React Development',
          customer: 'John D.',
          status: 'paid',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 2,
          amount: 89.99,
          course: 'JavaScript Fundamentals',
          customer: 'Sarah M.',
          status: 'pending',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 3,
          amount: 199.00,
          course: 'Full Stack Web Development',
          customer: 'Mike R.',
          status: 'paid',
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      setDashboardData({
        stats: statsData,
        trackingLinks: trackingLinksData?.data || [],
        recentCommissions,
        profile: profileData
      });
    } catch (err) {
      console.error('Error fetching affiliate dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      paid: 'status-paid',
      pending: 'status-pending',
      processing: 'status-processing'
    };
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-default'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="affiliate-dashboard-home">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading affiliate dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="affiliate-dashboard-home">
        <div className="error-message">
          <h3>Error Loading Dashboard</h3>
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const stats = dashboardData.stats || {};

  return (
    <div className="affiliate-dashboard-home">
      <div className="dashboard-header">
        <h1>Affiliate Dashboard</h1>
        <p>Track your earnings, referrals, and performance metrics.</p>
      </div>

      {/* Earnings Stats */}
      <div className="stats-grid">
        <div className="stat-card earnings">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>{formatCurrency(stats.earnings?.total || 0)}</h3>
            <p>Total Earnings</p>
            <span className="stat-change">+{formatCurrency(stats.earnings?.lastMonth || 0)} this month</span>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{formatCurrency(stats.earnings?.pending || 0)}</h3>
            <p>Pending Earnings</p>
          </div>
        </div>
        <div className="stat-card referrals">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{stats.referrals?.total || 0}</h3>
            <p>Total Referrals</p>
            <span className="stat-change">{stats.referrals?.conversionRate || 0}% conversion rate</span>
          </div>
        </div>
        <div className="stat-card clicks">
          <div className="stat-icon">🖱️</div>
          <div className="stat-content">
            <h3>{stats.clicks?.total || 0}</h3>
            <p>Total Clicks</p>
            <span className="stat-change">{stats.clicks?.unique || 0} unique</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Recent Commissions */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Commissions</h2>
            <Link to="/affiliate/commissions" className="view-all-link">
              View All Commissions →
            </Link>
          </div>
          <div className="commissions-table">
            <div className="table-header">
              <div>Course</div>
              <div>Customer</div>
              <div>Amount</div>
              <div>Status</div>
              <div>Date</div>
            </div>
            {dashboardData.recentCommissions.map(commission => (
              <div key={commission.id} className="table-row">
                <div className="commission-course">{commission.course}</div>
                <div className="commission-customer">{commission.customer}</div>
                <div className="commission-amount">{formatCurrency(commission.amount)}</div>
                <div className="commission-status">{getStatusBadge(commission.status)}</div>
                <div className="commission-date">{formatDate(commission.date)}</div>
              </div>
            ))}
          </div>
          {dashboardData.recentCommissions.length === 0 && (
            <div className="empty-state">
              <p>No commissions yet. Start promoting courses to earn commissions!</p>
            </div>
          )}
        </div>

        {/* Tracking Links */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>My Tracking Links</h2>
            <Link to="/affiliate/links" className="view-all-link">
              Manage Links →
            </Link>
          </div>
          <div className="links-grid">
            {dashboardData.trackingLinks.slice(0, 4).map(link => (
              <div key={link.id} className="link-card">
                <div className="link-info">
                  <h4>{link.name || link.course?.title || 'Untitled Link'}</h4>
                  <p className="link-url">{link.url}</p>
                  <div className="link-stats">
                    <span>Clicks: {link.clicks || 0}</span>
                    <span>Conversions: {link.conversions || 0}</span>
                  </div>
                </div>
                <div className="link-actions">
                  <button 
                    onClick={() => navigator.clipboard.writeText(link.url)}
                    className="btn-copy"
                  >
                    Copy Link
                  </button>
                </div>
              </div>
            ))}
          </div>
          {dashboardData.trackingLinks.length === 0 && (
            <div className="empty-state">
              <p>No tracking links created yet.</p>
              <Link to="/affiliate/links/create" className="btn-primary">
                Create Your First Link
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="dashboard-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/affiliate/links/create" className="action-card">
              <div className="action-icon">🔗</div>
              <h3>Create Link</h3>
              <p>Generate a new tracking link</p>
            </Link>
            <Link to="/affiliate/courses" className="action-card">
              <div className="action-icon">📚</div>
              <h3>Browse Courses</h3>
              <p>Find courses to promote</p>
            </Link>
            <Link to="/affiliate/analytics" className="action-card">
              <div className="action-icon">📊</div>
              <h3>View Analytics</h3>
              <p>Track your performance</p>
            </Link>
            <Link to="/affiliate/payouts" className="action-card">
              <div className="action-icon">💳</div>
              <h3>Payouts</h3>
              <p>Manage payment settings</p>
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .affiliate-dashboard-home {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .dashboard-header {
          margin-bottom: 30px;
        }

        .dashboard-header h1 {
          color: #333;
          margin-bottom: 8px;
        }

        .dashboard-header p {
          color: #666;
          font-size: 16px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: white;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          gap: 16px;
          position: relative;
          overflow: hidden;
        }

        .stat-card.earnings {
          background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
          color: white;
        }

        .stat-card.pending {
          background: linear-gradient(135deg, #ffc107 0%, #fd7e14 100%);
          color: white;
        }

        .stat-card.referrals {
          background: linear-gradient(135deg, #007bff 0%, #6610f2 100%);
          color: white;
        }

        .stat-card.clicks {
          background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
          color: white;
        }

        .stat-icon {
          font-size: 32px;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.2);
          border-radius: 12px;
        }

        .stat-content h3 {
          font-size: 28px;
          font-weight: bold;
          margin: 0;
        }

        .stat-content p {
          margin: 4px 0 0 0;
          font-size: 14px;
          opacity: 0.9;
        }

        .stat-change {
          font-size: 12px;
          opacity: 0.8;
          display: block;
          margin-top: 4px;
        }

        .dashboard-content {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .dashboard-section {
          background: white;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .section-header h2 {
          color: #333;
          margin: 0;
        }

        .view-all-link {
          color: #007bff;
          text-decoration: none;
          font-weight: 500;
        }

        .view-all-link:hover {
          text-decoration: underline;
        }

        .commissions-table {
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid #e9ecef;
        }

        .table-header {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
          gap: 16px;
          padding: 16px;
          background: #f8f9fa;
          font-weight: 600;
          color: #495057;
          font-size: 14px;
        }

        .table-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
          gap: 16px;
          padding: 16px;
          border-top: 1px solid #e9ecef;
          align-items: center;
        }

        .table-row:hover {
          background: #f8f9fa;
        }

        .commission-course {
          font-weight: 500;
          color: #333;
        }

        .commission-amount {
          font-weight: 600;
          color: #28a745;
        }

        .status-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
        }

        .status-paid {
          background: #d4edda;
          color: #155724;
        }

        .status-pending {
          background: #fff3cd;
          color: #856404;
        }

        .status-processing {
          background: #d1ecf1;
          color: #0c5460;
        }

        .links-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }

        .link-card {
          border: 1px solid #e9ecef;
          border-radius: 8px;
          padding: 20px;
          transition: transform 0.2s;
        }

        .link-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .link-info h4 {
          margin: 0 0 8px 0;
          color: #333;
        }

        .link-url {
          color: #666;
          font-size: 14px;
          margin: 0 0 12px 0;
          word-break: break-all;
        }

        .link-stats {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;
        }

        .link-stats span {
          font-size: 12px;
          color: #666;
          background: #f8f9fa;
          padding: 4px 8px;
          border-radius: 4px;
        }

        .btn-copy {
          background: #007bff;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        .btn-copy:hover {
          background: #0056b3;
        }

        .quick-actions {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .action-card {
          padding: 20px;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          text-decoration: none;
          color: inherit;
          text-align: center;
          transition: all 0.2s;
        }

        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          text-decoration: none;
          color: inherit;
        }

        .action-icon {
          font-size: 32px;
          margin-bottom: 12px;
        }

        .action-card h3 {
          margin: 0 0 8px 0;
          color: #333;
        }

        .action-card p {
          margin: 0;
          color: #666;
          font-size: 14px;
        }

        .empty-state {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        .btn-primary {
          background: #007bff;
          color: white;
          padding: 12px 24px;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 500;
          display: inline-block;
          margin-top: 16px;
        }

        .btn-primary:hover {
          background: #0056b3;
          text-decoration: none;
          color: white;
        }

        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-message {
          text-align: center;
          padding: 40px;
        }

        .error-message h3 {
          color: #dc3545;
          margin-bottom: 16px;
        }

        .retry-btn {
          background: #007bff;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }

        .retry-btn:hover {
          background: #0056b3;
        }

        @media (max-width: 768px) {
          .affiliate-dashboard-home {
            padding: 16px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .table-header,
          .table-row {
            grid-template-columns: 1fr;
            gap: 8px;
          }

          .table-header {
            display: none;
          }

          .table-row {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
          }

          .links-grid {
            grid-template-columns: 1fr;
          }

          .quick-actions {
            grid-template-columns: repeat(2, 1fr);
          }

          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default AffiliateDashboardHome;