import React, {useState, useEffect, useCallback} from 'react';
import { FaEdit, FaSave, FaUndo, FaPlus, FaTrash, FaCheck, FaTimes, FaChartLine, FaUsers, FaMoneyBillWave, FaExchangeAlt } from 'react-icons/fa';
import './SubscriptionManagement.css';

const SubscriptionManagement = () => {
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [subscriptionMetrics, setSubscriptionMetrics] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    price: {
      monthly: 0,
      annual: 0
    },
    features: [],
    active: true
  });
  
  

const handleSavePlan = useCallback((planId) => { {
    setEditingPlanId(null);
    setIsEditing(false);
    // In a real app, this would make an API call to save the changes
  }, []);\n\nconst handleEditPlan = useCallback((planId) => { {
    setEditingPlanId(planId);
    setIsEditing(true);
  }, []);// Fetch subscription plans and metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockSubscriptionPlans = [
      {
        id: 1,
        name: 'Basic',
        description: 'Essential features for beginners',
        price: {
          monthly: 29.99,
          annual: 299.99
        },
        features: [
          { id: 1, name: 'Up to 3 courses', included: true },
          { id: 2, name: 'Basic analytics', included: true },
          { id: 3, name: 'Email support', included: true },
          { id: 4, name: 'Custom domain', included: false },
          { id: 5, name: 'Advanced marketing tools', included: false },
          { id: 6, name: 'API access', included: false },
          { id: 7, name: 'White labeling', included: false }
        ],
        active: true,
        subscribers: 1245,
        mrr: 37349.55,
        churnRate: 3.2
      },
      {
        id: 2,
        name: 'Professional',
        description: 'Advanced features for growing businesses',
        price: {
          monthly: 79.99,
          annual: 799.99
        },
        features: [
          { id: 1, name: 'Unlimited courses', included: true },
          { id: 2, name: 'Advanced analytics', included: true },
          { id: 3, name: 'Priority support', included: true },
          { id: 4, name: 'Custom domain', included: true },
          { id: 5, name: 'Advanced marketing tools', included: true },
          { id: 6, name: 'API access', included: false },
          { id: 7, name: 'White labeling', included: false }
        ],
        active: true,
        subscribers: 842,
        mrr: 67357.58,
        churnRate: 2.1
      },
      {
        id: 3,
        name: 'Enterprise',
        description: 'Complete solution for large organizations',
        price: {
          monthly: 199.99,
          annual: 1999.99
        },
        features: [
          { id: 1, name: 'Unlimited courses', included: true },
          { id: 2, name: 'Advanced analytics', included: true },
          { id: 3, name: 'Dedicated support', included: true },
          { id: 4, name: 'Custom domain', included: true },
          { id: 5, name: 'Advanced marketing tools', included: true },
          { id: 6, name: 'API access', included: true },
          { id: 7, name: 'White labeling', included: true }
        ],
        active: true,
        subscribers: 328,
        mrr: 65596.72,
        churnRate: 0.8
      },
      {
        id: 4,
        name: 'Starter',
        description: 'Free tier with limited features',
        price: {
          monthly: 0,
          annual: 0
        },
        features: [
          { id: 1, name: '1 course only', included: true },
          { id: 2, name: 'Basic analytics', included: true },
          { id: 3, name: 'Community support', included: true },
          { id: 4, name: 'Custom domain', included: false },
          { id: 5, name: 'Advanced marketing tools', included: false },
          { id: 6, name: 'API access', included: false },
          { id: 7, name: 'White labeling', included: false }
        ],
        active: true,
        subscribers: 5842,
        mrr: 0,
        churnRate: 8.5
      },
      {
        id: 5,
        name: 'Legacy Pro',
        description: 'Previous professional tier (deprecated)',
        price: {
          monthly: 59.99,
          annual: 599.99
        },
        features: [
          { id: 1, name: 'Up to 10 courses', included: true },
          { id: 2, name: 'Advanced analytics', included: true },
          { id: 3, name: 'Priority support', included: true },
          { id: 4, name: 'Custom domain', included: true },
          { id: 5, name: 'Basic marketing tools', included: true },
          { id: 6, name: 'API access', included: false },
          { id: 7, name: 'White labeling', included: false }
        ],
        active: false,
        subscribers: 124,
        mrr: 7438.76,
        churnRate: 5.7
      }
    ];
    
    const mockSubscriptionMetrics = {
      totalSubscribers: 8381,
      totalMRR: 177742.61,
      averageChurnRate: 2.8,
      conversionRate: 4.2,
      averageLTV: 1245.87,
      revenueByPlan: [
        { name: 'Basic', revenue: 37349.55, percentage: 21 },
        { name: 'Professional', revenue: 67357.58, percentage: 38 },
        { name: 'Enterprise', revenue: 65596.72, percentage: 37 },
        { name: 'Legacy Pro', revenue: 7438.76, percentage: 4 }
      ],
      subscribersByPlan: [
        { name: 'Starter', subscribers: 5842, percentage: 69.7 },
        { name: 'Basic', subscribers: 1245, percentage: 14.9 },
        { name: 'Professional', subscribers: 842, percentage: 10.0 },
        { name: 'Enterprise', subscribers: 328, percentage: 3.9 },
        { name: 'Legacy Pro', subscribers: 124, percentage: 1.5 }
      ],
      monthlyGrowth: [
        { month: 'Jan', subscribers: 7245 },
        { month: 'Feb', subscribers: 7512 },
        { month: 'Mar', subscribers: 7684 },
        { month: 'Apr', subscribers: 7925 },
        { month: 'May', subscribers: 8381 }
      ],
      upgrades: 342,
      downgrades: 87,
      cancellations: 156
    };
    
    setSubscriptionPlans(mockSubscriptionPlans);
    setSubscriptionMetrics(mockSubscriptionMetrics);
  }, []);
  
  // Start editing a plan
  
  
  // Save edited plan
  
  
  // Cancel editing
  const handleCancelEdit = () => {
    setEditingPlanId(null);
    setIsEditing(false);
  };
  
  // Toggle feature inclusion
  const toggleFeature = (planId, featureId) => {
    setSubscriptionPlans(prevPlans => 
      prevPlans.map(plan => 
        plan.id === planId 
          ? {
              ...plan,
              features: plan.features.map(feature => 
                feature.id === featureId 
                  ? { ...feature, included: !feature.included }
                  : feature
              )
            }
          : plan
      )
    );
  };
  
  // Toggle plan active status
  const togglePlanStatus = (planId) => {
    setSubscriptionPlans(prevPlans => 
      prevPlans.map(plan => 
        plan.id === planId 
          ? { ...plan, active: !plan.active }
          : plan
      )
    );
  };
  
  // Handle input change for new plan
  const handleNewPlanChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setNewPlan(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setNewPlan(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };
  
  // Add new feature to the new plan
  const addFeatureToNewPlan = () => {
    const newFeature = {
      id: Date.now(), // temporary ID
      name: '',
      included: true
    };
    
    setNewPlan(prev => ({
      ...prev,
      features: [...prev.features, newFeature]
    }));
  };
  
  // Update feature in new plan
  const updateFeatureInNewPlan = (featureId, field, value) => {
    setNewPlan(prev => ({
      ...prev,
      features: prev.features.map(feature => 
        feature.id === featureId 
          ? { ...feature, [field]: value }
          : feature
      )
    }));
  };
  
  // Remove feature from new plan
  const removeFeatureFromNewPlan = (featureId) => {
    setNewPlan(prev => ({
      ...prev,
      features: prev.features.filter(feature => feature.id !== featureId)
    }));
  };
  
  // Add new plan
  const handleAddPlan = () => {
    const newPlanWithId = {
      ...newPlan,
      id: Date.now(), // In a real app, this would be assigned by the server
      subscribers: 0,
      mrr: 0,
      churnRate: 0
    };
    
    setSubscriptionPlans(prev => [...prev, newPlanWithId]);
    setShowAddPlanModal(false);
    setNewPlan({
      name: '',
      description: '',
      price: {
        monthly: 0,
        annual: 0
      },
      features: [],
      active: true
    });
    
    // In a real app, this would make an API call to save the new plan
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  return (
    <div className="subscription-management">
      <div className="subscription-header">
        <h2>Subscription Management</h2>
        <button className="add-plan-button" onClick={() => setShowAddPlanModal(true)}>
          <FaPlus /> Add Subscription Plan
        </button>
      </div>
      
      <div className="subscription-content">
        <div className="subscription-plans-panel">
          <div className="panel-header">
            <h3>Subscription Plans</h3>
          </div>
          
          <div className="subscription-plans-list">
            {subscriptionPlans.map(plan => (
              <div key={plan.id} className={`plan-card ${!plan.active ? 'inactive' : ''}`}>
                <div className="plan-header">
                  <div className="plan-title">
                    {editingPlanId === plan.id ? (
                      <input 
                        type="text" 
                        value={plan.name} 
                        onChange={(e) => {
                          setSubscriptionPlans(prevPlans => 
                            prevPlans.map(p => 
                              p.id === plan.id 
                                ? { ...p, name: e.target.value }
                                : p
                            )
                          );
                        }}
                      />
                    ) : (
                      <h4>{plan.name}</h4>
                    )}
                    <span className={`plan-status ${plan.active ? 'active' : 'inactive'}`}>
                      {plan.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="plan-actions">
                    {editingPlanId === plan.id ? (
                      <>
                        <button className="icon-button" onClick={() => handleSavePlan(plan.id)}>
                          <FaSave />
                        </button>
                        <button className="icon-button" onClick={handleCancelEdit}>
                          <FaUndo />
                        </button>
                      </>
                    ) : (
                      <button className="icon-button" onClick={() => handleEditPlan(plan.id)}>
                        <FaEdit />
                      </button>
                    )}
                    <button 
                      className="icon-button" 
                      onClick={() => togglePlanStatus(plan.id)}
                    >
                      {plan.active ? <FaTimes /> : <FaCheck />}
                    </button>
                  </div>
                </div>
                
                <div className="plan-description">
                  {editingPlanId === plan.id ? (
                    <textarea 
                      value={plan.description} 
                      onChange={(e) => {
                        setSubscriptionPlans(prevPlans => 
                          prevPlans.map(p => 
                            p.id === plan.id 
                              ? { ...p, description: e.target.value }
                              : p
                          )
                        );
                      }}
                    />
                  ) : (
                    <p>{plan.description}</p>
                  )}
                </div>
                
                <div className="plan-pricing">
                  <div className="price-item">
                    <span className="price-label">Monthly</span>
                    {editingPlanId === plan.id ? (
                      <input 
                        type="number" 
                        value={plan.price.monthly} 
                        onChange={(e) => {
                          setSubscriptionPlans(prevPlans => 
                            prevPlans.map(p => 
                              p.id === plan.id 
                                ? { 
                                    ...p, 
                                    price: {
                                      ...p.price,
                                      monthly: parseFloat(e.target.value)
                                    } 
                                  }
                                : p
                            )
                          );
                        }}
                      />
                    ) : (
                      <span className="price-value">
                        {plan.price.monthly === 0 ? 'Free' : formatCurrency(plan.price.monthly)}
                      </span>
                    )}
                  </div>
                  <div className="price-item">
                    <span className="price-label">Annual</span>
                    {editingPlanId === plan.id ? (
                      <input 
                        type="number" 
                        value={plan.price.annual} 
                        onChange={(e) => {
                          setSubscriptionPlans(prevPlans => 
                            prevPlans.map(p => 
                              p.id === plan.id 
                                ? { 
                                    ...p, 
                                    price: {
                                      ...p.price,
                                      annual: parseFloat(e.target.value)
                                    } 
                                  }
                                : p
                            )
                          );
                        }}
                      />
                    ) : (
                      <span className="price-value">
                        {plan.price.annual === 0 ? 'Free' : formatCurrency(plan.price.annual)}
                      </span>
                    )}
                  </div>
                  {plan.price.annual > 0 && plan.price.monthly > 0 && (
                    <div className="price-savings">
                      Save {Math.round((1 - (plan.price.annual / (plan.price.monthly * 12))) * 100)}%
                    </div>
                  )}
                </div>
                
                <div className="plan-features">
                  <h5>Features</h5>
                  <ul>
                    {plan.features.map(feature => (
                      <li key={feature.id} className={feature.included ? 'included' : 'excluded'}>
                        {editingPlanId === plan.id ? (
                          <>
                            <input 
                              type="text" 
                              value={feature.name} 
                              onChange={(e) => {
                                setSubscriptionPlans(prevPlans => 
                                  prevPlans.map(p => 
                                    p.id === plan.id 
                                      ? {
                                          ...p,
                                          features: p.features.map(f => 
                                            f.id === feature.id 
                                              ? { ...f, name: e.target.value }
                                              : f
                                          )
                                        }
                                      : p
                                  )
                                );
                              }}
                            />
                            <div className="toggle-switch">
                              <input 
                                type="checkbox" 
                                id={`feature-${plan.id}-${feature.id}`} 
                                checked={feature.included} 
                                onChange={() => toggleFeature(plan.id, feature.id)}
                              />
                              <label htmlFor={`feature-${plan.id}-${feature.id}`}></label>
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="feature-icon">
                              {feature.included ? <FaCheck /> : <FaTimes />}
                            </span>
                            <span className="feature-name">{feature.name}</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="plan-metrics">
                  <div className="metric-item">
                    <span className="metric-value">{plan.subscribers}</span>
                    <span className="metric-label">Subscribers</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-value">{formatCurrency(plan.mrr)}</span>
                    <span className="metric-label">MRR</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-value">{plan.churnRate}%</span>
                    <span className="metric-label">Churn Rate</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="subscription-metrics-panel">
          <div className="panel-header">
            <h3>Subscription Analytics</h3>
            <div className="time-range">
              <select defaultValue="30days">
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
              </select>
            </div>
          </div>
          
          <div className="metrics-summary">
            <div className="metrics-cards">
              <div className="metric-card">
                <div className="metric-icon">
                  <FaUsers />
                </div>
                <div className="metric-value">{subscriptionMetrics.totalSubscribers?.toLocaleString()}</div>
                <div className="metric-label">Total Subscribers</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaMoneyBillWave />
                </div>
                <div className="metric-value">{formatCurrency(subscriptionMetrics.totalMRR)}</div>
                <div className="metric-label">Monthly Recurring Revenue</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaChartLine />
                </div>
                <div className="metric-value">{subscriptionMetrics.averageChurnRate}%</div>
                <div className="metric-label">Average Churn Rate</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaExchangeAlt />
                </div>
                <div className="metric-value">{subscriptionMetrics.conversionRate}%</div>
                <div className="metric-label">Conversion Rate</div>
              </div>
            </div>
            
            <div className="metrics-charts">
              <div className="chart-card">
                <h4>Revenue by Plan</h4>
                <div className="distribution-chart">
                  {subscriptionMetrics.revenueByPlan?.map((item, index) => (
                    <div key={index} className="distribution-item">
                      <div className="distribution-label">{item.name}</div>
                      <div className="distribution-bar-container">
                        <div 
                          className="distribution-bar" 
                          style={{ width: `${item.percentage}%` }}
                        >
                          {formatCurrency(item.revenue)} ({item.percentage}%)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="chart-card">
                <h4>Subscribers by Plan</h4>
                <div className="distribution-chart">
                  {subscriptionMetrics.subscribersByPlan?.map((item, index) => (
                    <div key={index} className="distribution-item">
                      <div className="distribution-label">{item.name}</div>
                      <div className="distribution-bar-container">
                        <div 
                          className="distribution-bar subscribers" 
                          style={{ width: `${item.percentage}%` }}
                        >
                          {item.subscribers.toLocaleString()} ({item.percentage}%)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="chart-card growth-chart">
              <h4>Subscriber Growth</h4>
              <div className="chart-placeholder">
                <div className="chart-message">Line chart showing subscriber growth would be displayed here</div>
              </div>
            </div>
            
            <div className="subscription-changes">
              <div className="changes-item">
                <div className="changes-value positive">{subscriptionMetrics.upgrades}</div>
                <div className="changes-label">Upgrades</div>
              </div>
              <div className="changes-item">
                <div className="changes-value neutral">{subscriptionMetrics.downgrades}</div>
                <div className="changes-label">Downgrades</div>
              </div>
              <div className="changes-item">
                <div className="changes-value negative">{subscriptionMetrics.cancellations}</div>
                <div className="changes-label">Cancellations</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {showAddPlanModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Subscription Plan</h3>
              <button className="close-button" onClick={() => setShowAddPlanModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Plan Name</label>
                <input 
                  type="text" 
                  value={newPlan.name} 
                  onChange={(e) => handleNewPlanChange('name', e.target.value)}
                  placeholder="e.g., Premium"
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={newPlan.description} 
                  onChange={(e) => handleNewPlanChange('description', e.target.value)}
                  placeholder="Describe the plan benefits"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Monthly Price ($)</label>
                  <input 
                    type="number" 
                    value={newPlan.price.monthly} 
                    onChange={(e) => handleNewPlanChange('price.monthly', parseFloat(e.target.value))}
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <div className="form-group">
                  <label>Annual Price ($)</label>
                  <input 
                    type="number" 
                    value={newPlan.price.annual} 
                    onChange={(e) => handleNewPlanChange('price.annual', parseFloat(e.target.value))}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Status</label>
                <div className="toggle-switch">
                  <input 
                    type="checkbox" 
                    id="new-plan-status" 
                    checked={newPlan.active} 
                    onChange={(e) => handleNewPlanChange('active', e.target.checked)}
                  />
                  <label htmlFor="new-plan-status"></label>
                </div>
                <span className="toggle-label">{newPlan.active ? 'Active' : 'Inactive'}</span>
              </div>
              
              <div className="form-group">
                <div className="features-header">
                  <label>Features</label>
                  <button 
                    type="button" 
                    className="add-feature-button"
                    onClick={addFeatureToNewPlan}
                  >
                    <FaPlus /> Add Feature
                  </button>
                </div>
                
                <div className="features-list">
                  {newPlan.features.map((feature, index) => (
                    <div key={feature.id} className="feature-item">
                      <input 
                        type="text" 
                        value={feature.name} 
                        onChange={(e) => updateFeatureInNewPlan(feature.id, 'name', e.target.value)}
                        placeholder="Feature description"
                      />
                      <div className="feature-controls">
                        <div className="toggle-switch small">
                          <input 
                            type="checkbox" 
                            id={`new-feature-${feature.id}`} 
                            checked={feature.included} 
                            onChange={(e) => updateFeatureInNewPlan(feature.id, 'included', e.target.checked)}
                          />
                          <label htmlFor={`new-feature-${feature.id}`}></label>
                        </div>
                        <span className="toggle-label small">{feature.included ? 'Included' : 'Not included'}</span>
                        <button 
                          type="button" 
                          className="remove-feature-button"
                          onClick={() => removeFeatureFromNewPlan(feature.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {newPlan.features.length === 0 && (
                    <div className="no-features-message">
                      No features added yet. Click "Add Feature" to add features to this plan.
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                type="button" 
                className="cancel-button"
                onClick={() => setShowAddPlanModal(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="add-button"
                onClick={handleAddPlan}
                disabled={!newPlan.name}
              >
                Add Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;
