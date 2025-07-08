import React, { useState, useEffect } from 'react';
import { FaStore, FaBoxes, FaDollarSign, FaStar, FaChartLine, FaPlus, FaDownload, FaEye, FaUser, FaCog, FaFileAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import MarketplaceLayout from '../common/MarketplaceLayout';
import ListingManager from './ListingManager';
import VendorAnalytics from './VendorAnalytics';
import VendorProfile from './VendorProfile';
import PayoutHistory from './PayoutHistory';
import MarketplaceService from '../../../services/marketplaceService';
import './VendorDashboard.css';

const VendorDashboard = () => {
  const { currentUser: user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vendorData, setVendorData] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalListings: 0,
    activeListings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalDownloads: 0,
    averageRating: 0,
    pendingPayouts: 0,
    recentOrders: []
  });

  useEffect(() => {
    if (!user || !user.token) {
      navigate('/login');
      return;
    }
    fetchVendorData();
    fetchDashboardStats();
  }, [user, navigate]);

  const fetchVendorData = async () => {
    try {
      const vendorProfile = await MarketplaceService.getVendorProfile();
      setVendorData(vendorProfile);
    } catch (error) {
      console.error('Error fetching vendor data:', error);
      if (error.response?.status === 404) {
        navigate('/marketplace/vendor/register');
      } else {
        setError('Failed to load vendor profile');
        // Fallback to mock data if API fails
        const mockVendorData = {
          businessName: 'TechCorp Solutions',
          email: user?.email || 'vendor@example.com',
          phone: '+1 (555) 123-4567',
          website: 'https://techcorp.com',
          description: 'Leading provider of educational technology solutions',
          verified: true,
          joinDate: '2023-01-15'
        };
        setVendorData(mockVendorData);
      }
    }
  };

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const dashboardData = await MarketplaceService.getVendorDashboard();
      setDashboardStats(dashboardData);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setError('Failed to load dashboard statistics');
      // Fallback to mock data if API fails
      const mockStats = {
        totalListings: 24,
        activeListings: 18,
        totalRevenue: 45780,
        monthlyRevenue: 8950,
        totalDownloads: 1247,
        averageRating: 4.7,
        pendingPayouts: 2340,
        recentOrders: [
          {
            id: 1,
            customerName: 'John Doe',
            itemTitle: 'Advanced React Course',
            amount: 299.99,
            date: new Date(Date.now() - 1000 * 60 * 60 * 2),
            status: 'completed'
          },
          {
            id: 2,
            customerName: 'Jane Smith',
            itemTitle: 'JavaScript Fundamentals',
            amount: 199.99,
            date: new Date(Date.now() - 1000 * 60 * 60 * 6),
            status: 'processing'
          },
          {
            id: 3,
            customerName: 'Mike Johnson',
            itemTitle: 'Node.js Masterclass',
            amount: 399.99,
            date: new Date(Date.now() - 1000 * 60 * 60 * 12),
            status: 'completed'
          }
        ]
      };
      setDashboardStats(mockStats);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateListing = () => {
    navigate('/marketplace/vendor/listings/create');
  };

  const handleExportData = async () => {
    try {
      // Mock export functionality
      const csvContent = `Date,Item,Revenue,Downloads\n${dashboardStats.recentOrders.map(order => 
        `${order.date.toLocaleDateString()},${order.itemTitle},${order.amount},1`
      ).join('\n')}`;
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `vendor-data-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
      setError('Failed to export data');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 24) {
      return `${hours} hours ago`;
    } else {
      return `${days} days ago`;
    }
  };

  if (loading) {
    return (
      <MarketplaceLayout>
        <div className="vendor-dashboard">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        </div>
      </MarketplaceLayout>
    );
  }

  return (
    <MarketplaceLayout>
      <div className="vendor-dashboard">
        {error && (
          <div className="alert alert-danger alert-dismissible" role="alert">
            {error}
            <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="dashboard-header">
          <h1>
            <FaStore className="me-2" />
            Vendor Dashboard
          </h1>
          <p>Welcome back, {vendorData?.businessName || user?.name}! Manage your marketplace presence.</p>
        </div>

        {/* Dashboard Tabs */}
        <div className="vendor-dashboard-tabs mb-4">
          <ul className="nav nav-tabs" role="tablist">
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
                type="button"
                role="tab"
              >
                <FaChartLine className="me-2" />Overview
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'listings' ? 'active' : ''}`}
                onClick={() => setActiveTab('listings')}
                type="button"
                role="tab"
              >
                <FaBoxes className="me-2" />Manage Listings
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setActiveTab('analytics')}
                type="button"
                role="tab"
              >
                <FaChartLine className="me-2" />Analytics
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'payouts' ? 'active' : ''}`}
                onClick={() => setActiveTab('payouts')}
                type="button"
                role="tab"
              >
                <FaDollarSign className="me-2" />Payouts
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
                type="button"
                role="tab"
              >
                <FaUser className="me-2" />Profile
              </button>
            </li>
          </ul>
          
          <div className="tab-content mt-3">
            {activeTab === 'overview' && (
              <div className="tab-pane fade show active">
                <VendorOverview 
                  stats={dashboardStats}
                  vendorData={vendorData}
                  onCreateListing={handleCreateListing}
                  onExportData={handleExportData}
                  formatCurrency={formatCurrency}
                  formatTimeAgo={formatTimeAgo}
                />
              </div>
            )}
            
            {activeTab === 'listings' && (
              <div className="tab-pane fade show active">
                <ListingManager />
              </div>
            )}
            
            {activeTab === 'analytics' && (
              <div className="tab-pane fade show active">
                <VendorAnalytics />
              </div>
            )}
            
            {activeTab === 'payouts' && (
              <div className="tab-pane fade show active">
                <PayoutHistory />
              </div>
            )}
            
            {activeTab === 'profile' && (
              <div className="tab-pane fade show active">
                <VendorProfile />
              </div>
            )}
          </div>
        </div>
      </div>
    </MarketplaceLayout>
  );
};

// Vendor Overview Component
const VendorOverview = ({ stats, vendorData, onCreateListing, onExportData, formatCurrency, formatTimeAgo }) => {
  return (
    <>
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaBoxes />
          </div>
          <div className="stat-content">
            <h3>{stats.totalListings}</h3>
            <p>Total Listings</p>
            <small className="text-success">{stats.activeListings} active</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaDollarSign />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(stats.totalRevenue)}</h3>
            <p>Total Revenue</p>
            <small className="text-info">{formatCurrency(stats.monthlyRevenue)} this month</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaDownload />
          </div>
          <div className="stat-content">
            <h3>{stats.totalDownloads.toLocaleString()}</h3>
            <p>Total Downloads</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaStar />
          </div>
          <div className="stat-content">
            <h3>{stats.averageRating}</h3>
            <p>Average Rating</p>
            <small className="text-warning">★★★★★</small>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Recent Orders */}
        <div className="recent-orders">
          <h2>Recent Orders</h2>
          <div className="orders-list">
            {stats.recentOrders.map(order => (
              <div key={order.id} className="order-item">
                <div className="order-info">
                  <h4>{order.itemTitle}</h4>
                  <p>Customer: {order.customerName}</p>
                  <span className="order-time">{formatTimeAgo(order.date)}</span>
                </div>
                <div className="order-details">
                  <div className="order-amount">{formatCurrency(order.amount)}</div>
                  <span className={`order-status ${order.status}`}>{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button className="action-btn primary" onClick={onCreateListing}>
              <FaPlus />
              <span>Create New Listing</span>
            </button>
            <button className="action-btn secondary">
              <FaEye />
              <span>View Analytics</span>
            </button>
            <button className="action-btn info" onClick={onExportData}>
              <FaDownload />
              <span>Export Data</span>
            </button>
            <button className="action-btn warning">
              <FaCog />
              <span>Settings</span>
            </button>
            <button className="action-btn success">
              <FaFileAlt />
              <span>Generate Report</span>
            </button>
          </div>
          
          {stats.pendingPayouts > 0 && (
            <div className="pending-payouts mt-3">
              <div className="alert alert-info">
                <strong>Pending Payouts:</strong> {formatCurrency(stats.pendingPayouts)}
                <br />
                <small>Your next payout will be processed within 3-5 business days.</small>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default VendorDashboard;