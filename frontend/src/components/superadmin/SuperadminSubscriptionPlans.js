import React, { useState, useEffect } from 'react';
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaPlus, FaEdit, FaTrash, FaCopy, FaEye, FaEyeSlash, FaCheck, FaTimes,
  FaSearch, FaFilter, FaSort, FaDownload, FaUpload, FaSync, FaSave,
  FaDollarSign, FaUsers, FaCrown, FaStar, FaGem, FaRocket, FaShield,
  FaChartLine, FaCog, FaHistory, FaExclamationTriangle, FaSpinner,
  FaCalendarAlt, FaPercentage, FaInfinity, FaLock, FaUnlock, FaBolt,
  FaTh, FaList, FaBook, FaHdd
} from 'react-icons/fa';
import './SuperadminSubscriptionPlans.css';

// Mock data for subscription plans
const mockSubscriptionPlans = [
  {
    id: 1,
    name: 'Basic',
    description: 'Perfect for individual instructors getting started',
    price: 29.99,
    currency: 'USD',
    billingCycle: 'monthly',
    status: 'active',
    isPopular: false,
    isFeatured: false,
    maxUsers: 100,
    maxCourses: 5,
    maxStorage: 10, // GB
    features: [
      'Up to 5 courses',
      '100 students',
      '10GB storage',
      'Basic analytics',
      'Email support',
      'Mobile app access'
    ],
    restrictions: [
      'No white-label',
      'Limited integrations',
      'Basic customization'
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    subscriberCount: 1250,
    revenue: 37475.00,
    conversionRate: 12.5,
    churnRate: 8.2,
    icon: 'FaUsers',
    color: '#28a745',
    trialDays: 14,
    setupFee: 0,
    yearlyDiscount: 20
  },
  {
    id: 2,
    name: 'Professional',
    description: 'Ideal for growing educational businesses',
    price: 79.99,
    currency: 'USD',
    billingCycle: 'monthly',
    status: 'active',
    isPopular: true,
    isFeatured: false,
    maxUsers: 500,
    maxCourses: 25,
    maxStorage: 100,
    features: [
      'Up to 25 courses',
      '500 students',
      '100GB storage',
      'Advanced analytics',
      'Priority support',
      'Custom branding',
      'API access',
      'Integrations',
      'Certificates'
    ],
    restrictions: [
      'Limited white-label options'
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-20T14:20:00Z',
    subscriberCount: 850,
    revenue: 67915.00,
    conversionRate: 18.3,
    churnRate: 5.8,
    icon: 'FaCrown',
    color: '#007bff',
    trialDays: 14,
    setupFee: 0,
    yearlyDiscount: 25
  },
  {
    id: 3,
    name: 'Enterprise',
    description: 'Complete solution for large organizations',
    price: 199.99,
    currency: 'USD',
    billingCycle: 'monthly',
    status: 'active',
    isPopular: false,
    isFeatured: true,
    maxUsers: -1, // unlimited
    maxCourses: -1, // unlimited
    maxStorage: -1, // unlimited
    features: [
      'Unlimited courses',
      'Unlimited students',
      'Unlimited storage',
      'Enterprise analytics',
      '24/7 dedicated support',
      'Full white-label',
      'Custom integrations',
      'SSO integration',
      'Advanced security',
      'Custom reporting',
      'Multi-tenant support'
    ],
    restrictions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-25T09:15:00Z',
    subscriberCount: 125,
    revenue: 24998.75,
    conversionRate: 8.7,
    churnRate: 2.1,
    icon: 'FaRocket',
    color: '#6f42c1',
    trialDays: 30,
    setupFee: 500,
    yearlyDiscount: 30
  },
  {
    id: 4,
    name: 'Starter',
    description: 'Free plan for testing and small projects',
    price: 0,
    currency: 'USD',
    billingCycle: 'monthly',
    status: 'active',
    isPopular: false,
    isFeatured: false,
    maxUsers: 25,
    maxCourses: 1,
    maxStorage: 1,
    features: [
      '1 course',
      '25 students',
      '1GB storage',
      'Basic features',
      'Community support'
    ],
    restrictions: [
      'No analytics',
      'No customization',
      'Limited support',
      'Watermarked'
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-10T16:45:00Z',
    subscriberCount: 3200,
    revenue: 0,
    conversionRate: 25.8,
    churnRate: 15.3,
    icon: 'FaStar',
    color: '#ffc107',
    trialDays: 0,
    setupFee: 0,
    yearlyDiscount: 0
  },
  {
    id: 5,
    name: 'Premium',
    description: 'Advanced features for serious educators',
    price: 149.99,
    currency: 'USD',
    billingCycle: 'monthly',
    status: 'draft',
    isPopular: false,
    isFeatured: false,
    maxUsers: 1000,
    maxCourses: 50,
    maxStorage: 500,
    features: [
      'Up to 50 courses',
      '1000 students',
      '500GB storage',
      'Premium analytics',
      'White-label options',
      'Advanced integrations',
      'Live streaming',
      'Webinar hosting'
    ],
    restrictions: [],
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-01-25T11:30:00Z',
    subscriberCount: 0,
    revenue: 0,
    conversionRate: 0,
    churnRate: 0,
    icon: 'FaGem',
    color: '#e83e8c',
    trialDays: 21,
    setupFee: 100,
    yearlyDiscount: 28
  }
];

const SuperadminSubscriptionPlans = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [plans, setPlans] = useState(mockSubscriptionPlans);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    price: 0,
    currency: 'USD',
    billingCycle: 'monthly',
    maxUsers: 100,
    maxCourses: 5,
    maxStorage: 10,
    features: [],
    restrictions: [],
    trialDays: 14,
    setupFee: 0,
    yearlyDiscount: 0,
    icon: 'FaUsers',
    color: '#007bff'
  });

  // Filter and sort plans
  const filteredPlans = plans.filter(plan => {
    const matchesSearch = plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || plan.status === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    if (sortBy === 'price' || sortBy === 'subscriberCount' || sortBy === 'revenue') {
      aValue = Number(aValue);
      bValue = Number(bValue);
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleCreatePlan = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const plan = {
        ...newPlan,
        id: Date.now(),
        status: 'draft',
        isPopular: false,
        isFeatured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        subscriberCount: 0,
        revenue: 0,
        conversionRate: 0,
        churnRate: 0
      };
      
      setPlans(prev => [...prev, plan]);
      setShowCreateModal(false);
      setNewPlan({
        name: '',
        description: '',
        price: 0,
        currency: 'USD',
        billingCycle: 'monthly',
        maxUsers: 100,
        maxCourses: 5,
        maxStorage: 10,
        features: [],
        restrictions: [],
        trialDays: 14,
        setupFee: 0,
        yearlyDiscount: 0,
        icon: 'FaUsers',
        color: '#007bff'
      });
      setError(null);
    } catch (err) {
      setError('Failed to create subscription plan');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePlan = async (planId, updates) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPlans(prev => prev.map(plan => 
        plan.id === planId 
          ? { ...plan, ...updates, updatedAt: new Date().toISOString() }
          : plan
      ));
      
      setError(null);
    } catch (err) {
      setError('Failed to update subscription plan');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async (planId) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPlans(prev => prev.filter(plan => plan.id !== planId));
      setShowDeleteModal(false);
      setSelectedPlan(null);
      setError(null);
    } catch (err) {
      setError('Failed to delete subscription plan');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (planId) => {
    const plan = plans.find(p => p.id === planId);
    const newStatus = plan.status === 'active' ? 'inactive' : 'active';
    await handleUpdatePlan(planId, { status: newStatus });
  };

  const handleTogglePopular = async (planId) => {
    const plan = plans.find(p => p.id === planId);
    await handleUpdatePlan(planId, { isPopular: !plan.isPopular });
  };

  const handleToggleFeatured = async (planId) => {
    const plan = plans.find(p => p.id === planId);
    await handleUpdatePlan(planId, { isFeatured: !plan.isFeatured });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'var(--success-color)';
      case 'inactive': return 'var(--error-color)';
      case 'draft': return 'var(--warning-color)';
      default: return 'var(--secondary-color)';
    }
  };

  const formatPrice = (price, currency) => {
    if (price === 0) return 'Free';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const formatLimit = (value) => {
    if (value === -1) return 'Unlimited';
    return value.toLocaleString();
  };

  const getIconComponent = (iconName) => {
    const icons = {
      FaUsers, FaCrown, FaRocket, FaStar, FaGem, FaShield, FaBolt
    };
    const IconComponent = icons[iconName] || FaUsers;
    return <IconComponent />;
  };

  const renderPlanCard = (plan) => (
    <div 
      key={plan.id} 
      className={`plan-card ${selectedPlan?.id === plan.id ? 'selected' : ''} ${plan.isPopular ? 'popular' : ''} ${plan.isFeatured ? 'featured' : ''}`}
      onClick={() => setSelectedPlan(plan)}
    >
      <div className="plan-header">
        <div className="plan-icon" style={{ color: plan.color }}>
          {getIconComponent(plan.icon)}
        </div>
        <div className="plan-title">
          <h3>{plan.name}</h3>
          <p>{plan.description}</p>
        </div>
        <div className="plan-badges">
          {plan.isPopular && <span className="badge popular">{t('Popular')}</span>}
          {plan.isFeatured && <span className="badge featured">{t('Featured')}</span>}
          <span className="badge status" style={{ backgroundColor: getStatusColor(plan.status) }}>
            {t(plan.status)}
          </span>
        </div>
      </div>

      <div className="plan-pricing">
        <div className="price">
          <span className="amount">{formatPrice(plan.price, plan.currency)}</span>
          <span className="cycle">/{plan.billingCycle}</span>
        </div>
        {plan.yearlyDiscount > 0 && (
          <div className="discount">
            <FaPercentage /> {plan.yearlyDiscount}% {t('off yearly')}
          </div>
        )}
      </div>

      <div className="plan-limits">
        <div className="limit-item">
          <FaUsers /> {formatLimit(plan.maxUsers)} {t('users')}
        </div>
        <div className="limit-item">
          <FaBook /> {formatLimit(plan.maxCourses)} {t('courses')}
        </div>
        <div className="limit-item">
          <FaHdd /> {formatLimit(plan.maxStorage)} GB
        </div>
      </div>

      <div className="plan-metrics">
        <div className="metric">
          <span className="metric-value">{plan.subscriberCount}</span>
          <span className="metric-label">{t('Subscribers')}</span>
        </div>
        <div className="metric">
          <span className="metric-value">{formatPrice(plan.revenue, plan.currency)}</span>
          <span className="metric-label">{t('Revenue')}</span>
        </div>
      </div>

      <div className="plan-actions">
        <button 
          className="btn btn-sm btn-outline"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlan(plan);
            setShowEditModal(true);
          }}
        >
          <FaEdit /> {t('Edit')}
        </button>
        <button 
          className={`btn btn-sm ${plan.status === 'active' ? 'btn-warning' : 'btn-success'}`}
          onClick={(e) => {
            e.stopPropagation();
            handleToggleStatus(plan.id);
          }}
          disabled={loading}
        >
          {plan.status === 'active' ? <FaEyeSlash /> : <FaEye />}
          {plan.status === 'active' ? t('Deactivate') : t('Activate')}
        </button>
      </div>
    </div>
  );

  const renderPlansList = () => (
    <div className="plans-list">
      <div className="list-header">
        <div className="search-filter-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('Search plans...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('All Status')}</option>
            <option value="active">{t('Active')}</option>
            <option value="inactive">{t('Inactive')}</option>
            <option value="draft">{t('Draft')}</option>
          </select>
          
          <select 
            value={`${sortBy}-${sortOrder}`} 
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="sort-select"
          >
            <option value="name-asc">{t('Name (A-Z)')}</option>
            <option value="name-desc">{t('Name (Z-A)')}</option>
            <option value="price-asc">{t('Price (Low to High)')}</option>
            <option value="price-desc">{t('Price (High to Low)')}</option>
            <option value="subscriberCount-desc">{t('Most Subscribers')}</option>
            <option value="revenue-desc">{t('Highest Revenue')}</option>
          </select>
          
          <div className="view-toggle">
            <button 
              className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setViewMode('grid')}
            >
              <FaTh />
            </button>
            <button 
              className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setViewMode('list')}
            >
              <FaList />
            </button>
          </div>
        </div>
      </div>

      <div className={`plans-container ${viewMode}`}>
        {filteredPlans.map(plan => renderPlanCard(plan))}
      </div>
    </div>
  );

  const renderPlanDetails = () => {
    if (!selectedPlan) return null;

    return (
      <div className="plan-details">
        <div className="details-header">
          <div className="plan-title-section">
            <div className="plan-icon" style={{ color: selectedPlan.color }}>
              {getIconComponent(selectedPlan.icon)}
            </div>
            <div>
              <h2>{selectedPlan.name}</h2>
              <p>{selectedPlan.description}</p>
            </div>
            <div className="plan-badges">
              {selectedPlan.isPopular && <span className="badge popular">{t('Popular')}</span>}
              {selectedPlan.isFeatured && <span className="badge featured">{t('Featured')}</span>}
              <span className="badge status" style={{ backgroundColor: getStatusColor(selectedPlan.status) }}>
                {t(selectedPlan.status)}
              </span>
            </div>
          </div>
          
          <div className="details-actions">
            <button 
              className="btn btn-outline"
              onClick={() => setShowEditModal(true)}
            >
              <FaEdit /> {t('Edit Plan')}
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => handleTogglePopular(selectedPlan.id)}
              disabled={loading}
            >
              <FaStar /> {selectedPlan.isPopular ? t('Remove Popular') : t('Mark Popular')}
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => handleToggleFeatured(selectedPlan.id)}
              disabled={loading}
            >
              <FaGem /> {selectedPlan.isFeatured ? t('Remove Featured') : t('Mark Featured')}
            </button>
            <button 
              className="btn btn-danger"
              onClick={() => setShowDeleteModal(true)}
            >
              <FaTrash /> {t('Delete')}
            </button>
          </div>
        </div>

        <div className="details-tabs">
          <button 
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            {t('Overview')}
          </button>
          <button 
            className={`tab ${activeTab === 'features' ? 'active' : ''}`}
            onClick={() => setActiveTab('features')}
          >
            {t('Features')}
          </button>
          <button 
            className={`tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            {t('Analytics')}
          </button>
          <button 
            className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            {t('Settings')}
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'features' && renderFeaturesTab()}
          {activeTab === 'analytics' && renderAnalyticsTab()}
          {activeTab === 'settings' && renderSettingsTab()}
        </div>
      </div>
    );
  };

  const renderOverviewTab = () => (
    <div className="overview-tab">
      <div className="overview-grid">
        <div className="overview-section">
          <h3>{t('Pricing Information')}</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>{t('Price')}</label>
              <span>{formatPrice(selectedPlan.price, selectedPlan.currency)}</span>
            </div>
            <div className="info-item">
              <label>{t('Billing Cycle')}</label>
              <span>{t(selectedPlan.billingCycle)}</span>
            </div>
            <div className="info-item">
              <label>{t('Setup Fee')}</label>
              <span>{formatPrice(selectedPlan.setupFee, selectedPlan.currency)}</span>
            </div>
            <div className="info-item">
              <label>{t('Trial Days')}</label>
              <span>{selectedPlan.trialDays} {t('days')}</span>
            </div>
            <div className="info-item">
              <label>{t('Yearly Discount')}</label>
              <span>{selectedPlan.yearlyDiscount}%</span>
            </div>
          </div>
        </div>

        <div className="overview-section">
          <h3>{t('Usage Limits')}</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>{t('Max Users')}</label>
              <span>{formatLimit(selectedPlan.maxUsers)}</span>
            </div>
            <div className="info-item">
              <label>{t('Max Courses')}</label>
              <span>{formatLimit(selectedPlan.maxCourses)}</span>
            </div>
            <div className="info-item">
              <label>{t('Max Storage')}</label>
              <span>{formatLimit(selectedPlan.maxStorage)} GB</span>
            </div>
          </div>
        </div>

        <div className="overview-section">
          <h3>{t('Performance Metrics')}</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-value">{selectedPlan.subscriberCount}</div>
              <div className="metric-label">{t('Total Subscribers')}</div>
            </div>
            <div className="metric-card">
              <div className="metric-value">{formatPrice(selectedPlan.revenue, selectedPlan.currency)}</div>
              <div className="metric-label">{t('Total Revenue')}</div>
            </div>
            <div className="metric-card">
              <div className="metric-value">{selectedPlan.conversionRate}%</div>
              <div className="metric-label">{t('Conversion Rate')}</div>
            </div>
            <div className="metric-card">
              <div className="metric-value">{selectedPlan.churnRate}%</div>
              <div className="metric-label">{t('Churn Rate')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFeaturesTab = () => (
    <div className="features-tab">
      <div className="features-grid">
        <div className="features-section">
          <h3>{t('Included Features')}</h3>
          <div className="features-list">
            {selectedPlan.features.map((feature, index) => (
              <div key={index} className="feature-item included">
                <FaCheck className="feature-icon" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {selectedPlan.restrictions.length > 0 && (
          <div className="features-section">
            <h3>{t('Restrictions')}</h3>
            <div className="features-list">
              {selectedPlan.restrictions.map((restriction, index) => (
                <div key={index} className="feature-item restricted">
                  <FaTimes className="feature-icon" />
                  <span>{restriction}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="analytics-tab">
      <div className="analytics-grid">
        <div className="analytics-card">
          <h4>{t('Revenue Trend')}</h4>
          <div className="chart-placeholder">
            <FaChartLine />
            <p>{t('Revenue analytics chart would be displayed here')}</p>
          </div>
        </div>
        
        <div className="analytics-card">
          <h4>{t('Subscriber Growth')}</h4>
          <div className="chart-placeholder">
            <FaUsers />
            <p>{t('Subscriber growth chart would be displayed here')}</p>
          </div>
        </div>
        
        <div className="analytics-card">
          <h4>{t('Conversion Funnel')}</h4>
          <div className="chart-placeholder">
            <FaPercentage />
            <p>{t('Conversion funnel chart would be displayed here')}</p>
          </div>
        </div>
        
        <div className="analytics-card">
          <h4>{t('Churn Analysis')}</h4>
          <div className="chart-placeholder">
            <FaExclamationTriangle />
            <p>{t('Churn analysis chart would be displayed here')}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="settings-tab">
      <div className="settings-section">
        <h4>{t('Plan Visibility')}</h4>
        <div className="setting-item">
          <label>
            <input 
              type="checkbox" 
              checked={selectedPlan.status === 'active'}
              onChange={() => handleToggleStatus(selectedPlan.id)}
              disabled={loading}
            />
            {t('Plan is active and visible to customers')}
          </label>
        </div>
        <div className="setting-item">
          <label>
            <input 
              type="checkbox" 
              checked={selectedPlan.isPopular}
              onChange={() => handleTogglePopular(selectedPlan.id)}
              disabled={loading}
            />
            {t('Mark as popular plan')}
          </label>
        </div>
        <div className="setting-item">
          <label>
            <input 
              type="checkbox" 
              checked={selectedPlan.isFeatured}
              onChange={() => handleToggleFeatured(selectedPlan.id)}
              disabled={loading}
            />
            {t('Feature this plan prominently')}
          </label>
        </div>
      </div>

      <div className="settings-section">
        <h4>{t('Plan History')}</h4>
        <div className="history-item">
          <FaCalendarAlt />
          <div>
            <strong>{t('Created')}</strong>
            <span>{new Date(selectedPlan.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="history-item">
          <FaHistory />
          <div>
            <strong>{t('Last Updated')}</strong>
            <span>{new Date(selectedPlan.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="superadmin-subscription-plans">
      <div className="page-header">
        <div className="header-content">
          <h1>{t('Subscription Plans Management')}</h1>
          <p>{t('Create and manage subscription plans for your platform')}</p>
        </div>
        
        <div className="header-actions">
          <button className="btn btn-outline">
            <FaDownload /> {t('Export')}
          </button>
          <button className="btn btn-outline">
            <FaSync /> {t('Refresh')}
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus /> {t('Create Plan')}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <FaExclamationTriangle />
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <FaTimes />
          </button>
        </div>
      )}

      <div className="page-content">
        <div className="content-layout">
          <div className="plans-panel">
            {renderPlansList()}
          </div>
          
          {selectedPlan && (
            <div className="details-panel">
              {renderPlanDetails()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
      }
    };
    
    fetchData();
  }, []);

  const handleAddPlan = () => {
    setShowAddModal(true);
  };

  const handleEditPlan = (plan) => {
    setCurrentPlan(plan);
    setShowEditModal(true);
  };

  const handleDeletePlan = (plan) => {
    setCurrentPlan(plan);
    setShowDeleteModal(true);
  };

  const renderFeatureCheck = (isIncluded) => {
    return isIncluded ? (
      <FontAwesomeIcon icon={faCheck} className="text-success" />
    ) : (
      <FontAwesomeIcon icon={faTimes} className="text-danger" />
    );
  };

  return (
    <Container fluid className="superadmin-subscription-plans">
      <Row className="mb-4">
        <Col>
          <h2>
            <FontAwesomeIcon icon={faCreditCard} className="me-2" />
            {t('superadmin.subscriptionPlans.title', 'Subscription Plans')}
          </h2>
          <p className="text-muted">
            {t('superadmin.subscriptionPlans.subtitle', 'Manage subscription plans and pricing tiers')}
          </p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={handleAddPlan}>
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            {t('superadmin.subscriptionPlans.addPlan', 'Add Plan')}
          </Button>
        </Col>
      </Row>

      <Card className="shadow mb-4">
        <Card.Header>
          <h5 className="m-0 font-weight-bold">
            {t('superadmin.subscriptionPlans.availablePlans', 'Available Plans')}
          </h5>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">{t('superadmin.subscriptionPlans.loading', 'Loading subscription plans...')}</p>
            </div>
          ) : plans.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead>
                  <tr>
                    <th>{t('superadmin.subscriptionPlans.name', 'Plan Name')}</th>
                    <th>{t('superadmin.subscriptionPlans.price', 'Price')}</th>
                    <th>{t('superadmin.subscriptionPlans.billingCycle', 'Billing Cycle')}</th>
                    <th>{t('superadmin.subscriptionPlans.users', 'Max Users')}</th>
                    <th>{t('superadmin.subscriptionPlans.storage', 'Storage')}</th>
                    <th>{t('superadmin.subscriptionPlans.features', 'Features')}</th>
                    <th>{t('superadmin.subscriptionPlans.status', 'Status')}</th>
                    <th>{t('superadmin.subscriptionPlans.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map(plan => (
                    <tr key={plan.id}>
                      <td>
                        <div className="plan-name">{plan.name}</div>
                        <div className="plan-description">{plan.description}</div>
                      </td>
                      <td>
                        <div className="plan-price">${plan.price}</div>
                        <div className="plan-trial">
                          {plan.trialDays > 0 && `${plan.trialDays} days trial`}
                        </div>
                      </td>
                      <td>{plan.billingCycle}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FontAwesomeIcon icon={faUsers} className="me-2 text-secondary" />
                          {plan.maxUsers}
                        </div>
                      </td>
                      <td>{plan.storage} GB</td>
                      <td>
                        <div className="features-list">
                          <div className="feature-item">
                            {renderFeatureCheck(plan.features?.advancedAnalytics)} Advanced Analytics
                          </div>
                          <div className="feature-item">
                            {renderFeatureCheck(plan.features?.apiAccess)} API Access
                          </div>
                          <div className="feature-item">
                            {renderFeatureCheck(plan.features?.prioritySupport)} Priority Support
                          </div>
                          <Button variant="link" size="sm" className="p-0">
                            {t('superadmin.subscriptionPlans.viewAll', 'View All')}
                          </Button>
                        </div>
                      </td>
                      <td>
                        {plan.isActive ? (
                          <Badge bg="success">Active</Badge>
                        ) : (
                          <Badge bg="secondary">Inactive</Badge>
                        )}
                      </td>
                      <td>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleEditPlan(plan)}
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </Button>
                        <Button 
                          variant="light" 
                          size="sm"
                          onClick={() => handleDeletePlan(plan)}
                        >
                          <FontAwesomeIcon icon={faTrash} className="text-danger" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <FontAwesomeIcon icon={faTag} className="empty-icon" />
              <h5 className="mt-3">{t('superadmin.subscriptionPlans.noPlans', 'No subscription plans found')}</h5>
              <p className="text-muted">
                {t('superadmin.subscriptionPlans.noPlansYet', 'No subscription plans have been created yet')}
              </p>
              <Button variant="primary" onClick={handleAddPlan}>
                <FontAwesomeIcon icon={faPlus} className="me-2" />
                {t('superadmin.subscriptionPlans.addFirstPlan', 'Add Your First Plan')}
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      <Row>
        <Col md={6}>
          <Card className="shadow mb-4">
            <Card.Header>
              <h5 className="m-0 font-weight-bold">
                <FontAwesomeIcon icon={faChartLine} className="me-2" />
                {t('superadmin.subscriptionPlans.planUsage', 'Plan Usage Statistics')}
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center py-5">
                <p className="text-muted">
                  {t('superadmin.subscriptionPlans.noUsageData', 'No usage data available')}
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow mb-4">
            <Card.Header>
              <h5 className="m-0 font-weight-bold">
                <FontAwesomeIcon icon={faLayerGroup} className="me-2" />
                {t('superadmin.subscriptionPlans.featureMatrix', 'Feature Matrix')}
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center py-5">
                <p className="text-muted">
                  {t('superadmin.subscriptionPlans.noFeatureMatrix', 'No feature matrix available')}
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SuperadminSubscriptionPlans;
