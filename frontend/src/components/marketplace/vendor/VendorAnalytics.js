import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import axios from 'axios';
import {
  FaChartLine,
  FaDollarSign,
  FaEye,
  FaHeart,
  FaShoppingCart,
  FaUsers,

  FaCalendarAlt,
  FaDownload,
  FaMinus,
  FaStar,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import './VendorAnalytics.css';

const VendorAnalytics = () => {
  const { currentUser: user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('30d');
  const [analytics, setAnalytics] = useState({
    overview: {
      totalRevenue: 0,
      totalSales: 0,
      totalViews: 0,
      totalListings: 0,
      averageRating: 0,
      conversionRate: 0
    },
    trends: {
      revenue: { value: 0, change: 0, trend: 'neutral' },
      sales: { value: 0, change: 0, trend: 'neutral' },
      views: { value: 0, change: 0, trend: 'neutral' },
      conversion: { value: 0, change: 0, trend: 'neutral' }
    },
    topListings: [],
    recentActivity: [],
    chartData: {
      revenue: [],
      sales: [],
      views: []
    }
  });

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user, timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(
        `/api/marketplace/vendor/analytics?timeRange=${timeRange}`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );
      
      setAnalytics(response.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data. Please try again.');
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

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatPercentage = (num) => {
    return `${num.toFixed(1)}%`;
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <FaArrowUp className="text-success" />;
      case 'down':
        return <FaArrowDown className="text-danger" />;
      default:
        return <FaMinus className="text-muted" />;
    }
  };

  const getTrendClass = (trend) => {
    switch (trend) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-danger';
      default:
        return 'text-muted';
    }
  };

  const timeRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' }
  ];

  if (loading) {
    return (
      <div className="vendor-analytics">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="vendor-analytics">
        <div className="alert alert-danger" role="alert">
          <h5 className="alert-heading">Error Loading Analytics</h5>
          <p className="mb-0">{error}</p>
          <hr />
          <button className="btn btn-outline-danger" onClick={fetchAnalytics}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="vendor-analytics">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-1">
            <FaChartLine className="me-2" />
            Analytics Dashboard
          </h4>
          <p className="text-muted mb-0">Track your marketplace performance and insights</p>
        </div>
        <div className="d-flex gap-2">
          <select
            className="form-select"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ width: 'auto' }}
          >
            {timeRangeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button className="btn btn-outline-primary">
            <FaDownload className="me-1" />
            Export
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-3 col-sm-6">
          <div className="card analytics-card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="card-subtitle text-muted mb-1">Total Revenue</h6>
                  <h4 className="card-title mb-0">{formatCurrency(analytics.overview.totalRevenue)}</h4>
                </div>
                <div className="analytics-icon bg-primary">
                  <FaDollarSign />
                </div>
              </div>
              <div className="d-flex align-items-center mt-2">
                {getTrendIcon(analytics.trends.revenue.trend)}
                <span className={`ms-1 ${getTrendClass(analytics.trends.revenue.trend)}`}>
                  {formatPercentage(Math.abs(analytics.trends.revenue.change))}
                </span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card analytics-card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="card-subtitle text-muted mb-1">Total Sales</h6>
                  <h4 className="card-title mb-0">{formatNumber(analytics.overview.totalSales)}</h4>
                </div>
                <div className="analytics-icon bg-success">
                  <FaShoppingCart />
                </div>
              </div>
              <div className="d-flex align-items-center mt-2">
                {getTrendIcon(analytics.trends.sales.trend)}
                <span className={`ms-1 ${getTrendClass(analytics.trends.sales.trend)}`}>
                  {formatPercentage(Math.abs(analytics.trends.sales.change))}
                </span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card analytics-card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="card-subtitle text-muted mb-1">Total Views</h6>
                  <h4 className="card-title mb-0">{formatNumber(analytics.overview.totalViews)}</h4>
                </div>
                <div className="analytics-icon bg-info">
                  <FaEye />
                </div>
              </div>
              <div className="d-flex align-items-center mt-2">
                {getTrendIcon(analytics.trends.views.trend)}
                <span className={`ms-1 ${getTrendClass(analytics.trends.views.trend)}`}>
                  {formatPercentage(Math.abs(analytics.trends.views.change))}
                </span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card analytics-card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="card-subtitle text-muted mb-1">Conversion Rate</h6>
                  <h4 className="card-title mb-0">{formatPercentage(analytics.overview.conversionRate)}</h4>
                </div>
                <div className="analytics-icon bg-warning">
                  <FaUsers />
                </div>
              </div>
              <div className="d-flex align-items-center mt-2">
                {getTrendIcon(analytics.trends.conversion.trend)}
                <span className={`ms-1 ${getTrendClass(analytics.trends.conversion.trend)}`}>
                  {formatPercentage(Math.abs(analytics.trends.conversion.change))}
                </span>
                <span className="text-muted ms-1">vs last period</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Top Performing Listings */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Top Performing Listings</h5>
            </div>
            <div className="card-body">
              {analytics.topListings.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Listing</th>
                        <th>Views</th>
                        <th>Sales</th>
                        <th>Revenue</th>
                        <th>Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topListings.map((listing, index) => (
                        <tr key={listing.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <img
                                src={listing.image || '/api/placeholder/40/40'}
                                alt={listing.title}
                                className="listing-thumbnail me-2"
                                width="40"
                                height="40"
                              />
                              <div>
                                <div className="fw-medium">{listing.title}</div>
                                <small className="text-muted">{listing.category}</small>
                              </div>
                            </div>
                          </td>
                          <td>{formatNumber(listing.views)}</td>
                          <td>{listing.sales}</td>
                          <td>{formatCurrency(listing.revenue)}</td>
                          <td>
                            <div className="d-flex align-items-center">
                              <span className="me-1">{listing.rating.toFixed(1)}</span>
                              <small className="text-muted">({listing.reviewCount})</small>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-4">
                  <FaChartLine className="text-muted mb-2" size={48} />
                  <h6>No performance data available</h6>
                  <p className="text-muted mb-0">Start selling to see your top performing listings here.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Activity</h5>
            </div>
            <div className="card-body">
              {analytics.recentActivity.length > 0 ? (
                <div className="activity-list">
                  {analytics.recentActivity.map((activity, index) => (
                    <div key={index} className="activity-item">
                      <div className="activity-icon">
                        {activity.type === 'sale' && <FaShoppingCart className="text-success" />}
                        {activity.type === 'view' && <FaEye className="text-info" />}
                        {activity.type === 'favorite' && <FaHeart className="text-danger" />}
                        {activity.type === 'review' && <FaUsers className="text-warning" />}
                      </div>
                      <div className="activity-content">
                        <div className="activity-title">{activity.title}</div>
                        <div className="activity-description">{activity.description}</div>
                        <div className="activity-time">
                          <FaCalendarAlt className="me-1" />
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <FaCalendarAlt className="text-muted mb-2" size={48} />
                  <h6>No recent activity</h6>
                  <p className="text-muted mb-0">Your recent marketplace activity will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="row g-4 mt-2">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Quick Stats</h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-6">
                  <div className="stat-item">
                    <div className="stat-value">{analytics.overview.totalListings}</div>
                    <div className="stat-label">Active Listings</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-item">
                    <div className="stat-value">{analytics.overview.averageRating.toFixed(1)}</div>
                    <div className="stat-label">Average Rating</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-item">
                    <div className="stat-value">{formatCurrency(analytics.overview.totalRevenue / analytics.overview.totalSales || 0)}</div>
                    <div className="stat-label">Avg. Order Value</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-item">
                    <div className="stat-value">{formatNumber(analytics.overview.totalViews / analytics.overview.totalListings || 0)}</div>
                    <div className="stat-label">Avg. Views per Listing</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Performance Tips</h5>
            </div>
            <div className="card-body">
              <div className="tips-list">
                <div className="tip-item">
                  <div className="tip-icon">
                    <FaEye className="text-info" />
                  </div>
                  <div className="tip-content">
                    <div className="tip-title">Improve Visibility</div>
                    <div className="tip-description">Add high-quality images and detailed descriptions</div>
                  </div>
                </div>
                <div className="tip-item">
                  <div className="tip-icon">
                    <FaShoppingCart className="text-success" />
                  </div>
                  <div className="tip-content">
                    <div className="tip-title">Boost Sales</div>
                    <div className="tip-description">Offer competitive pricing and promotions</div>
                  </div>
                </div>
                <div className="tip-item">
                  <div className="tip-icon">
                    <FaUsers className="text-warning" />
                  </div>
                  <div className="tip-content">
                    <div className="tip-title">Build Trust</div>
                    <div className="tip-description">Encourage customer reviews and ratings</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorAnalytics;