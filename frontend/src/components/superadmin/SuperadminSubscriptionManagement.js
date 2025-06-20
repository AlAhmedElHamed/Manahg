import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaCreditCard,
  FaChartLine,
  FaCalendarAlt,
  FaSearch,
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaPause,
  FaPlay,
  FaDownload,
  FaUpload,
  FaCog,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaDollarSign,
  FaUsers,
  FaBuilding,
  FaHistory,
  FaReceipt,
  FaRefresh
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminSubscriptionManagement = () => {
  const { t } = useTranslation();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlan, setFilterPlan] = useState('all');
  const [filterBilling, setFilterBilling] = useState('all');
  const [sortField, setSortField] = useState('tenantName');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedSubscriptions, setSelectedSubscriptions] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeSubscriptions: 0,
    trialSubscriptions: 0,
    churnRate: 0
  });

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockSubscriptions = [
        {
          id: 1,
          tenantId: 1,
          tenantName: 'TechEdu Academy',
          plan: 'Enterprise',
          status: 'active',
          billingCycle: 'annual',
          amount: 2400,
          currency: 'USD',
          startDate: new Date('2023-01-15'),
          endDate: new Date('2024-01-15'),
          nextBilling: new Date('2024-01-15'),
          lastPayment: new Date('2023-01-15'),
          paymentMethod: 'Credit Card',
          features: ['Unlimited Users', 'Advanced Analytics', 'Priority Support'],
          usage: {
            users: 1250,
            storage: 2.4,
            bandwidth: 1.8
          },
          discount: 20,
          mrr: 200,
          arr: 2400
        },
        {
          id: 2,
          tenantId: 2,
          tenantName: 'EduCorp',
          plan: 'Professional',
          status: 'active',
          billingCycle: 'monthly',
          amount: 199,
          currency: 'USD',
          startDate: new Date('2022-08-20'),
          endDate: new Date('2024-08-20'),
          nextBilling: new Date('2024-02-20'),
          lastPayment: new Date('2024-01-20'),
          paymentMethod: 'Bank Transfer',
          features: ['Up to 500 Users', 'Standard Analytics', 'Email Support'],
          usage: {
            users: 450,
            storage: 1.2,
            bandwidth: 0.8
          },
          discount: 0,
          mrr: 199,
          arr: 2388
        },
        {
          id: 3,
          tenantId: 3,
          tenantName: 'GlobalLearn',
          plan: 'Standard',
          status: 'past_due',
          billingCycle: 'monthly',
          amount: 99,
          currency: 'USD',
          startDate: new Date('2023-05-10'),
          endDate: new Date('2024-05-10'),
          nextBilling: new Date('2024-01-10'),
          lastPayment: new Date('2023-12-10'),
          paymentMethod: 'Credit Card',
          features: ['Up to 100 Users', 'Basic Analytics', 'Community Support'],
          usage: {
            users: 89,
            storage: 0.5,
            bandwidth: 0.3
          },
          discount: 0,
          mrr: 99,
          arr: 1188
        },
        {
          id: 4,
          tenantId: 4,
          tenantName: 'SkillBuilder',
          plan: 'Enterprise',
          status: 'active',
          billingCycle: 'annual',
          amount: 3600,
          currency: 'USD',
          startDate: new Date('2022-11-30'),
          endDate: new Date('2024-11-30'),
          nextBilling: new Date('2024-11-30'),
          lastPayment: new Date('2023-11-30'),
          paymentMethod: 'Credit Card',
          features: ['Unlimited Users', 'Advanced Analytics', 'Priority Support', 'Custom Integrations'],
          usage: {
            users: 1560,
            storage: 3.8,
            bandwidth: 2.9
          },
          discount: 25,
          mrr: 300,
          arr: 3600
        },
        {
          id: 5,
          tenantId: 5,
          tenantName: 'LearnHub',
          plan: 'Standard',
          status: 'trial',
          billingCycle: 'monthly',
          amount: 0,
          currency: 'USD',
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-02-15'),
          nextBilling: new Date('2024-02-15'),
          lastPayment: null,
          paymentMethod: null,
          features: ['Up to 100 Users', 'Basic Analytics', 'Community Support'],
          usage: {
            users: 25,
            storage: 0.1,
            bandwidth: 0.05
          },
          discount: 0,
          mrr: 0,
          arr: 0
        },
        {
          id: 6,
          tenantId: 6,
          tenantName: 'CodeAcademy Plus',
          plan: 'Professional',
          status: 'cancelled',
          billingCycle: 'monthly',
          amount: 199,
          currency: 'USD',
          startDate: new Date('2023-03-01'),
          endDate: new Date('2024-01-01'),
          nextBilling: null,
          lastPayment: new Date('2023-12-01'),
          paymentMethod: 'Credit Card',
          features: ['Up to 500 Users', 'Standard Analytics', 'Email Support'],
          usage: {
            users: 0,
            storage: 0,
            bandwidth: 0
          },
          discount: 0,
          mrr: 0,
          arr: 0
        }
      ];
      
      setSubscriptions(mockSubscriptions);
      
      // Calculate stats
      const activeSubscriptions = mockSubscriptions.filter(s => s.status === 'active').length;
      const trialSubscriptions = mockSubscriptions.filter(s => s.status === 'trial').length;
      const totalRevenue = mockSubscriptions.reduce((sum, s) => sum + s.arr, 0);
      const churnRate = 8.5; // Mock churn rate
      
      setStats({
        totalRevenue,
        activeSubscriptions,
        trialSubscriptions,
        churnRate
      });
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return <FaSort className="text-gray-400" />;
    return sortDirection === 'asc' ? 
      <FaSortUp className="text-blue-600" /> : 
      <FaSortDown className="text-blue-600" />;
  };

  const filteredAndSortedSubscriptions = subscriptions
    .filter(subscription => {
      const matchesSearch = subscription.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           subscription.plan.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || subscription.status === filterStatus;
      const matchesPlan = filterPlan === 'all' || subscription.plan === filterPlan;
      const matchesBilling = filterBilling === 'all' || subscription.billingCycle === filterBilling;
      return matchesSearch && matchesStatus && matchesPlan && matchesBilling;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

  const paginatedSubscriptions = filteredAndSortedSubscriptions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredAndSortedSubscriptions.length / itemsPerPage);

  const handleSelectSubscription = (subscriptionId) => {
    setSelectedSubscriptions(prev => 
      prev.includes(subscriptionId) 
        ? prev.filter(id => id !== subscriptionId)
        : [...prev, subscriptionId]
    );
  };

  const handleSelectAll = () => {
    if (selectedSubscriptions.length === paginatedSubscriptions.length) {
      setSelectedSubscriptions([]);
    } else {
      setSelectedSubscriptions(paginatedSubscriptions.map(subscription => subscription.id));
    }
  };

  const handleStatusChange = async (subscriptionId, newStatus) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setSubscriptions(prev => prev.map(subscription => 
        subscription.id === subscriptionId ? { ...subscription, status: newStatus } : subscription
      ));
    } catch (error) {
      console.error('Error updating subscription status:', error);
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    if (window.confirm('Are you sure you want to cancel this subscription?')) {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setSubscriptions(prev => prev.map(subscription => 
          subscription.id === subscriptionId ? { ...subscription, status: 'cancelled' } : subscription
        ));
      } catch (error) {
        console.error('Error cancelling subscription:', error);
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <FaCheckCircle className="text-green-500" />;
      case 'past_due':
        return <FaExclamationTriangle className="text-yellow-500" />;
      case 'trial':
        return <FaPlay className="text-blue-500" />;
      case 'cancelled':
        return <FaTimesCircle className="text-red-500" />;
      case 'suspended':
        return <FaPause className="text-orange-500" />;
      default:
        return <FaCheckCircle className="text-gray-500" />;
    }
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return date.toLocaleDateString();
  };

  const getDaysUntilBilling = (nextBilling) => {
    if (!nextBilling) return null;
    const today = new Date();
    const diffTime = nextBilling - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-subscription-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaCreditCard className="title-icon" />
            {t('superadmin.subscriptions.title', 'Subscription Management')}
          </h1>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-value">{formatCurrency(stats.totalRevenue)}</span>
              <span className="stat-label">Total ARR</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.activeSubscriptions}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.trialSubscriptions}</span>
              <span className="stat-label">Trial</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.churnRate}%</span>
              <span className="stat-label">Churn Rate</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <div className="search-filters">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search subscriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filters">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="past_due">Past Due</option>
              <option value="cancelled">Cancelled</option>
              <option value="suspended">Suspended</option>
            </select>
            
            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Plans</option>
              <option value="Standard">Standard</option>
              <option value="Professional">Professional</option>
              <option value="Enterprise">Enterprise</option>
            </select>
            
            <select
              value={filterBilling}
              onChange={(e) => setFilterBilling(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Billing</option>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
            </select>
          </div>
        </div>
        
        <div className="action-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus className="mr-2" />
            Add Subscription
          </button>
          <button className="btn btn-secondary">
            <FaDownload className="mr-2" />
            Export
          </button>
          <button className="btn btn-secondary">
            <FaChartLine className="mr-2" />
            Analytics
          </button>
          <button className="btn btn-secondary" onClick={fetchSubscriptions}>
            <FaRefresh className="mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedSubscriptions.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">
            {selectedSubscriptions.length} subscription(s) selected
          </span>
          <div className="bulk-buttons">
            <button className="bulk-btn activate">
              <FaPlay className="mr-1" />
              Activate
            </button>
            <button className="bulk-btn suspend">
              <FaPause className="mr-1" />
              Suspend
            </button>
            <button className="bulk-btn cancel">
              <FaTimesCircle className="mr-1" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Subscriptions Table */}
      <div className="subscriptions-table-container">
        <table className="subscriptions-table">
          <thead>
            <tr>
              <th className="checkbox-column">
                <input
                  type="checkbox"
                  checked={selectedSubscriptions.length === paginatedSubscriptions.length && paginatedSubscriptions.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th className="sortable" onClick={() => handleSort('tenantName')}>
                <div className="sort-header">
                  Tenant
                  {getSortIcon('tenantName')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('plan')}>
                <div className="sort-header">
                  Plan
                  {getSortIcon('plan')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('status')}>
                <div className="sort-header">
                  Status
                  {getSortIcon('status')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('amount')}>
                <div className="sort-header">
                  Amount
                  {getSortIcon('amount')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('billingCycle')}>
                <div className="sort-header">
                  Billing
                  {getSortIcon('billingCycle')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('nextBilling')}>
                <div className="sort-header">
                  Next Billing
                  {getSortIcon('nextBilling')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('mrr')}>
                <div className="sort-header">
                  MRR
                  {getSortIcon('mrr')}
                </div>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedSubscriptions.map((subscription) => {
              const daysUntilBilling = getDaysUntilBilling(subscription.nextBilling);
              return (
                <tr key={subscription.id} className={selectedSubscriptions.includes(subscription.id) ? 'selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedSubscriptions.includes(subscription.id)}
                      onChange={() => handleSelectSubscription(subscription.id)}
                    />
                  </td>
                  <td>
                    <div className="tenant-info">
                      <div className="tenant-name">{subscription.tenantName}</div>
                      <div className="tenant-id">ID: {subscription.tenantId}</div>
                    </div>
                  </td>
                  <td>
                    <div className="plan-info">
                      <span className={`plan-badge ${subscription.plan.toLowerCase()}`}>
                        {subscription.plan}
                      </span>
                      {subscription.discount > 0 && (
                        <div className="discount-badge">
                          -{subscription.discount}%
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="status-cell">
                      {getStatusIcon(subscription.status)}
                      <span className={`status-text ${subscription.status}`}>
                        {subscription.status.replace('_', ' ').charAt(0).toUpperCase() + subscription.status.replace('_', ' ').slice(1)}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="amount-info">
                      <div className="amount">{formatCurrency(subscription.amount)}</div>
                      <div className="payment-method">{subscription.paymentMethod || 'N/A'}</div>
                    </div>
                  </td>
                  <td>
                    <div className="billing-info">
                      <span className={`billing-badge ${subscription.billingCycle}`}>
                        {subscription.billingCycle.charAt(0).toUpperCase() + subscription.billingCycle.slice(1)}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="next-billing">
                      <div className="date">{formatDate(subscription.nextBilling)}</div>
                      {daysUntilBilling !== null && (
                        <div className={`days-until ${daysUntilBilling <= 7 ? 'urgent' : daysUntilBilling <= 30 ? 'warning' : 'normal'}`}>
                          {daysUntilBilling > 0 ? `${daysUntilBilling} days` : 'Overdue'}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="mrr">
                      {formatCurrency(subscription.mrr)}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="action-btn view"
                        title="View Details"
                      >
                        <FaEye />
                      </button>
                      <button 
                        className="action-btn edit"
                        title="Edit Subscription"
                        onClick={() => {
                          setEditingSubscription(subscription);
                          setShowEditModal(true);
                        }}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="action-btn billing"
                        title="Billing History"
                      >
                        <FaHistory />
                      </button>
                      <button 
                        className="action-btn invoice"
                        title="Generate Invoice"
                      >
                        <FaReceipt />
                      </button>
                      {subscription.status === 'active' ? (
                        <button 
                          className="action-btn suspend"
                          title="Suspend Subscription"
                          onClick={() => handleStatusChange(subscription.id, 'suspended')}
                        >
                          <FaPause />
                        </button>
                      ) : subscription.status === 'suspended' ? (
                        <button 
                          className="action-btn activate"
                          title="Activate Subscription"
                          onClick={() => handleStatusChange(subscription.id, 'active')}
                        >
                          <FaPlay />
                        </button>
                      ) : null}
                      {subscription.status !== 'cancelled' && (
                        <button 
                          className="action-btn cancel"
                          title="Cancel Subscription"
                          onClick={() => handleCancelSubscription(subscription.id)}
                        >
                          <FaTimesCircle />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="pagination-info">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedSubscriptions.length)} of {filteredAndSortedSubscriptions.length} subscriptions
        </div>
        <div className="pagination-controls">
          <button 
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
          <button 
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuperadminSubscriptionManagement;