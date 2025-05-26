import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import './SubscriptionManagement.css';

const SubscriptionManagement = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [planForm, setPlanForm] = useState({
    name: '',
    price: '',
    billingCycle: 'monthly',
    features: [],
    trialDays: 14,
    active: true
  });
  const [subscriptionStats, setSubscriptionStats] = useState({
    totalSubscriptions: 0,
    activeSubscriptions: 0,
    trialUsers: 0,
    revenue: 0,
    planDistribution: []
  });
  const [timeFilter, setTimeFilter] = useState('all');
  const [newFeature, setNewFeature] = useState('');

  

const fetchSubscriptionStats = useCallback(async () => { {
    try {
      // Mock subscription statistics
      const mockStats = {
        totalSubscriptions: 5842,
        activeSubscriptions: 3450,
        trialUsers: 235,
        revenue: 258750,
        planDistribution: [
          { plan: 'Free', count: 2392, percentage: 41 },
          { plan: 'Basic', count: 1845, percentage: 32 },
          { plan: 'Professional', count: 1258, percentage: 21 },
          { plan: 'Enterprise', count: 347, percentage: 6 }
        ]
      }, []);\n\nconst fetchPlans = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Mock data for subscription plans
      const mockPlans = [
        {
          id: 1,
          name: 'Free',
          price: 0,
          billingCycle: 'monthly',
          features: [
            'Access to basic courses',
            'Limited storage (500MB)',
            'Community forum access',
            'Email support'
          ],
          trialDays: 0,
          active: true,
          subscriberCount: 2392,
          revenue: 0
        },
        {
          id: 2,
          name: 'Basic',
          price: 39.99,
          billingCycle: 'monthly',
          features: [
            'Access to all courses',
            'Increased storage (5GB)',
            'Priority email support',
            'Course completion certificates',
            'Download course materials'
          ],
          trialDays: 14,
          active: true,
          subscriberCount: 1845,
          revenue: 73800
        },
        {
          id: 3,
          name: 'Professional',
          price: 99.99,
          billingCycle: 'monthly',
          features: [
            'Everything in Basic',
            'Unlimited storage',
            'Phone support',
            'Advanced analytics',
            'White-label options',
            'API access',
            'Custom domain'
          ],
          trialDays: 14,
          active: true,
          subscriberCount: 1258,
          revenue: 125800
        },
        {
          id: 4,
          name: 'Enterprise',
          price: 299.99,
          billingCycle: 'monthly',
          features: [
            'Everything in Professional',
            'Dedicated account manager',
            'Custom integrations',
            'SLA guarantees',
            'Bulk user management',
            'Advanced security features',
            'Custom reporting',
            'Onboarding training'
          ],
          trialDays: 30,
          active: true,
          subscriberCount: 347,
          revenue: 59150
        }
      ];
      
      setPlans(mockPlans);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      setLoading(false);
    }
  }, []);// Fetch subscription plans
  useEffect(() => {
    fetchPlans();
    fetchSubscriptionStats();
  }, []);

  

  
      
      setSubscriptionStats(mockStats);
    } catch (error) {
      console.error('Error fetching subscription statistics:', error);
    }
  };

  // Handle plan selection
  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setIsEditing(false);
  };

  // Handle create new plan
  const handleCreatePlan = () => {
    setSelectedPlan(null);
    setIsEditing(true);
    setPlanForm({
      name: '',
      price: '',
      billingCycle: 'monthly',
      features: [],
      trialDays: 14,
      active: true
    });
  };

  // Handle edit plan
  const handleEditPlan = () => {
    if (!selectedPlan) return;
    
    setPlanForm({
      name: selectedPlan.name,
      price: selectedPlan.price,
      billingCycle: selectedPlan.billingCycle,
      features: [...selectedPlan.features],
      trialDays: selectedPlan.trialDays,
      active: selectedPlan.active
    });
    
    setIsEditing(true);
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPlanForm({
      ...planForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Handle add feature
  const handleAddFeature = () => {
    if (newFeature.trim() === '') return;
    
    setPlanForm({
      ...planForm,
      features: [...planForm.features, newFeature.trim()]
    });
    
    setNewFeature('');
  };

  // Handle remove feature
  const handleRemoveFeature = (index) => {
    const updatedFeatures = [...planForm.features];
    updatedFeatures.splice(index, 1);
    
    setPlanForm({
      ...planForm,
      features: updatedFeatures
    });
  };

  // Handle save plan
  const handleSavePlan = () => {
    if (planForm.name.trim() === '' || planForm.price === '') {
      alert(t('admin.subscriptions.formError'));
      return;
    }
    
    const updatedPlan = {
      id: selectedPlan ? selectedPlan.id : Date.now(),
      ...planForm,
      price: parseFloat(planForm.price),
      trialDays: parseInt(planForm.trialDays, 10),
      subscriberCount: selectedPlan ? selectedPlan.subscriberCount : 0,
      revenue: selectedPlan ? selectedPlan.revenue : 0
    };
    
    if (selectedPlan) {
      // Update existing plan
      const updatedPlans = plans.map(plan => 
        plan.id === selectedPlan.id ? updatedPlan : plan
      );
      setPlans(updatedPlans);
    } else {
      // Create new plan
      setPlans([...plans, updatedPlan]);
    }
    
    setSelectedPlan(updatedPlan);
    setIsEditing(false);
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  // Handle delete plan
  const handleDeletePlan = (planId) => {
    if (window.confirm(t('admin.subscriptions.confirmDelete'))) {
      const updatedPlans = plans.filter(plan => plan.id !== planId);
      setPlans(updatedPlans);
      
      if (selectedPlan && selectedPlan.id === planId) {
        setSelectedPlan(null);
      }
    }
  };

  // Handle time filter change
  const handleTimeFilterChange = (filter) => {
    setTimeFilter(filter);
  };

  // Render subscription plans list
  const renderPlansList = () => {
    return (
      <div className="subscription-plans-list">
        <div className="plans-header">
          <h3>{t('admin.subscriptions.plansList')}</h3>
          <button 
            className="create-plan-btn"
            onClick={handleCreatePlan}
          >
            <i className="fas fa-plus"></i> {t('admin.subscriptions.createPlan')}
          </button>
        </div>
        
        <div className="plans-table">
          <table>
            <thead>
              <tr>
                <th>{t('admin.subscriptions.name')}</th>
                <th>{t('admin.subscriptions.price')}</th>
                <th>{t('admin.subscriptions.billingCycle')}</th>
                <th>{t('admin.subscriptions.subscribers')}</th>
                <th>{t('admin.subscriptions.status')}</th>
                <th>{t('admin.subscriptions.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {plans.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-plans">
                    {t('admin.subscriptions.noPlans')}
                  </td>
                </tr>
              ) : (
                plans.map(plan => (
                  <tr 
                    key={plan.id} 
                    className={selectedPlan?.id === plan.id ? 'selected-row' : ''}
                    onClick={() => handleSelectPlan(plan)}
                  >
                    <td className="plan-name">{plan.name}</td>
                    <td>
                      {plan.price === 0 ? 
                        t('admin.subscriptions.free') : 
                        `$${plan.price.toFixed(2)}`
                      }
                    </td>
                    <td>{t(`admin.subscriptions.${plan.billingCycle}`)}</td>
                    <td>{plan.subscriberCount.toLocaleString()}</td>
                    <td>
                      <span className={`status-badge ${plan.active ? 'active' : 'inactive'}`}>
                        {plan.active ? 
                          t('admin.subscriptions.active') : 
                          t('admin.subscriptions.inactive')
                        }
                      </span>
                    </td>
                    <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                      <button 
                        className="edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPlan(plan);
                          handleEditPlan();
                        }}
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button 
                        className="delete-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePlan(plan.id);
                        }}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Render plan details or form
  const renderPlanDetails = () => {
    if (isEditing) {
      return (
        <div className="plan-form">
          <div className="form-header">
            <h3>
              {selectedPlan ? 
                t('admin.subscriptions.editPlan') : 
                t('admin.subscriptions.createPlan')
              }
            </h3>
          </div>
          
          <div className="form-content">
            <div className="form-group">
              <label htmlFor="name">{t('admin.subscriptions.planName')}</label>
              <input 
                type="text" 
                id="name" 
                name="name" 
                value={planForm.name} 
                onChange={handleFormChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="price">{t('admin.subscriptions.planPrice')}</label>
              <input 
                type="number" 
                id="price" 
                name="price" 
                value={planForm.price} 
                onChange={handleFormChange}
                min="0"
                step="0.01"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="billingCycle">{t('admin.subscriptions.billingCycle')}</label>
              <select 
                id="billingCycle" 
                name="billingCycle" 
                value={planForm.billingCycle} 
                onChange={handleFormChange}
              >
                <option value="monthly">{t('admin.subscriptions.monthly')}</option>
                <option value="quarterly">{t('admin.subscriptions.quarterly')}</option>
                <option value="annually">{t('admin.subscriptions.annually')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="trialDays">{t('admin.subscriptions.trialDays')}</label>
              <input 
                type="number" 
                id="trialDays" 
                name="trialDays" 
                value={planForm.trialDays} 
                onChange={handleFormChange}
                min="0"
              />
            </div>
            
            <div className="form-group checkbox-group">
              <label htmlFor="active">{t('admin.subscriptions.planActive')}</label>
              <input 
                type="checkbox" 
                id="active" 
                name="active" 
                checked={planForm.active} 
                onChange={handleFormChange}
              />
            </div>
            
            <div className="form-group features-group">
              <label>{t('admin.subscriptions.features')}</label>
              <div className="features-list">
                {planForm.features.map((feature, index) => (
                  <div key={index} className="feature-item">
                    <span>{feature}</span>
                    <button 
                      className="remove-feature-btn"
                      onClick={() => handleRemoveFeature(index)}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="add-feature">
                <input 
                  type="text" 
                  value={newFeature} 
                  onChange={(e) => setNewFeature(e.target.value)}
                  placeholder={t('admin.subscriptions.newFeature')}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddFeature()}
                />
                <button 
                  className="add-feature-btn"
                  onClick={handleAddFeature}
                >
                  <i className="fas fa-plus"></i> {t('admin.subscriptions.addFeature')}
                </button>
              </div>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              className="cancel-btn"
              onClick={handleCancelEdit}
            >
              {t('admin.subscriptions.cancel')}
            </button>
            <button 
              className="save-btn"
              onClick={handleSavePlan}
            >
              {t('admin.subscriptions.save')}
            </button>
          </div>
        </div>
      );
    }
    
    if (!selectedPlan) {
      return (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="fas fa-tags"></i>
          </div>
          <h3>{t('admin.subscriptions.selectPlan')}</h3>
          <p>{t('admin.subscriptions.selectPlanDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="plan-details">
        <div className="details-header">
          <div className="plan-info">
            <h3>{selectedPlan.name}</h3>
            <div className="plan-meta">
              <span className="price">
                {selectedPlan.price === 0 ? 
                  t('admin.subscriptions.free') : 
                  `$${selectedPlan.price.toFixed(2)} / ${t(`admin.subscriptions.${selectedPlan.billingCycle}Short`)}`
                }
              </span>
              <span className={`status-badge ${selectedPlan.active ? 'active' : 'inactive'}`}>
                {selectedPlan.active ? 
                  t('admin.subscriptions.active') : 
                  t('admin.subscriptions.inactive')
                }
              </span>
            </div>
          </div>
          
          <div className="details-actions">
            <button 
              className="edit-btn"
              onClick={handleEditPlan}
            >
              <i className="fas fa-edit"></i> {t('admin.subscriptions.edit')}
            </button>
            <button 
              className="delete-btn"
              onClick={() => handleDeletePlan(selectedPlan.id)}
            >
              <i className="fas fa-trash"></i> {t('admin.subscriptions.delete')}
            </button>
          </div>
        </div>
        
        <div className="details-content">
          <div className="detail-section">
            <h4>{t('admin.subscriptions.planDetails')}</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">{t('admin.subscriptions.billingCycle')}</div>
                <div className="detail-value">{t(`admin.subscriptions.${selectedPlan.billingCycle}`)}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.subscriptions.trialPeriod')}</div>
                <div className="detail-value">
                  {selectedPlan.trialDays > 0 ? 
                    `${selectedPlan.trialDays} ${t('admin.subscriptions.days')}` : 
                    t('admin.subscriptions.noTrial')
                  }
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.subscriptions.subscribers')}</div>
                <div className="detail-value">{selectedPlan.subscriberCount.toLocaleString()}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.subscriptions.revenue')}</div>
                <div className="detail-value">${selectedPlan.revenue.toLocaleString()}</div>
              </div>
            </div>
          </div>
          
          <div className="detail-section">
            <h4>{t('admin.subscriptions.features')}</h4>
            <div className="features-list">
              {selectedPlan.features.map((feature, index) => (
                <div key={index} className="feature-item">
                  <i className="fas fa-check"></i>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render subscription statistics
  const renderSubscriptionStats = () => {
    return (
      <div className="subscription-stats">
        <div className="stats-header">
          <h3>{t('admin.subscriptions.statistics')}</h3>
          <div className="time-filter">
            <button 
              className={timeFilter === 'all' ? 'active' : ''}
              onClick={() => handleTimeFilterChange('all')}
            >
              {t('admin.subscriptions.allTime')}
            </button>
            <button 
              className={timeFilter === 'month' ? 'active' : ''}
              onClick={() => handleTimeFilterChange('month')}
            >
              {t('admin.subscriptions.thisMonth')}
            </button>
            <button 
              className={timeFilter === 'quarter' ? 'active' : ''}
              onClick={() => handleTimeFilterChange('quarter')}
            >
              {t('admin.subscriptions.thisQuarter')}
            </button>
            <button 
              className={timeFilter === 'year' ? 'active' : ''}
              onClick={() => handleTimeFilterChange('year')}
            >
              {t('admin.subscriptions.thisYear')}
            </button>
          </div>
        </div>
        
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{subscriptionStats.totalSubscriptions.toLocaleString()}</div>
              <div className="stat-label">{t('admin.subscriptions.totalSubscriptions')}</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-user-check"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{subscriptionStats.activeSubscriptions.toLocaleString()}</div>
              <div className="stat-label">{t('admin.subscriptions.activeSubscriptions')}</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-user-clock"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{subscriptionStats.trialUsers.toLocaleString()}</div>
              <div className="stat-label">{t('admin.subscriptions.trialUsers')}</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-dollar-sign"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">${subscriptionStats.revenue.toLocaleString()}</div>
              <div className="stat-label">{t('admin.subscriptions.totalRevenue')}</div>
            </div>
          </div>
        </div>
        
        <div className="plan-distribution">
          <h4>{t('admin.subscriptions.planDistribution')}</h4>
          <div className="distribution-bars">
            {subscriptionStats.planDistribution.map((item, index) => (
              <div key={index} className="distribution-item">
                <div className="distribution-label">
                  <span className="plan-name">{item.plan}</span>
                  <span className="plan-count">{item.count.toLocaleString()}</span>
                </div>
                <div className="distribution-bar-container">
                  <div 
                    className="distribution-bar"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                  <span className="percentage">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('admin.subscriptions.loading')}</div>
      </div>
    );
  }

  return (
    <div className="subscription-management">
      <div className="subscription-management-header">
        <h2>{t('admin.subscriptions.title')}</h2>
        <p>{t('admin.subscriptions.subtitle')}</p>
      </div>
      
      {renderSubscriptionStats()}
      
      <div className="subscription-management-content">
        <div className="subscription-management-plans">
          {renderPlansList()}
        </div>
        <div className="subscription-management-details">
          {renderPlanDetails()}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManagement;
