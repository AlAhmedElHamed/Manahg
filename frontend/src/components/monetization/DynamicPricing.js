import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaCheck, FaChartLine, FaCalendarAlt, FaUsers, FaGlobe, FaPercent } from 'react-icons/fa';
import './DynamicPricing.css';
 


const DynamicPricing = () => {
  const [pricingRules, setPricingRules] = useState([]);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [activeTab, setActiveTab] = useState('rules');
  const [courses, setCourses] = useState([]);
  const [pricingAnalytics, setPricingAnalytics] = useState({});
  
  
const handleRuleSubmit = useCallback((e) => { {
    e.preventDefault();
    // Logic to save pricing rule
    setShowRuleForm(false);
    setEditingRule(null);
  }, []);// Fetch pricing rules, courses, and analytics
  useEffect(() => {
    // Mocconst mockPricingRules = mockData.DynamicPricing_mockPricingRules;       },
 const mockCourses = mockData.DynamicPricing_mockCourses; Design Princonst mockPricingAnalytics = mockData.DynamicPricing_mockPricingAnalytics;timalPrice: 89.99 }
        ]
      }
    };
    
    setPricingRules(mockPricingRules);
    setCourses(mockCourses);
    setPricingAnalytics(mockPricingAnalytics);
  }, []);
  
  // Handle rule form submission
  
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Format discount
  const formatDiscount = (rule) => {
    if (rule.discountType === 'percentage') {
      return `${rule.discountValue}%`;
    } else {
      return `$${rule.discountValue.toFixed(2)}`;
    }
  };
  
  // Get rule type icon
  const getRuleTypeIcon = (type) => {
    switch (type) {
      case 'time-limited':
        return <FaCalendarAlt />;
      case 'quantity':
        return <FaPercent />;
      case 'geographic':
        return <FaGlobe />;
      case 'customer':
        return <FaUsers />;
      default:
        return <FaPercent />;
    }
  };
  
  // Get rule conditions text
  const getRuleConditionsText = (rule) => {
    switch (rule.type) {
      case 'time-limited':
        return `Valid from ${formatDate(rule.startDate)} to ${formatDate(rule.endDate)}`;
      case 'quantity':
        return `Minimum ${rule.conditions.minQuantity} courses`;
      case 'geographic':
        return `Available in ${rule.conditions.countries.join(', ')}`;
      case 'customer':
        return `Requires ${rule.conditions.minPreviousPurchases} previous purchase(s)`;
      default:
        return '';
    }
  };
  
  return (
    <div className="dynamic-pricing">
      <div className="pricing-header">
        <h2>Dynamic Pricing</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'rules' ? 'active' : ''} 
            onClick={() => setActiveTab('rules')}
          >
            Pricing Rules
          </button>
          <button 
            className={activeTab === 'analytics' ? 'active' : ''} 
            onClick={() => setActiveTab('analytics')}
          >
            Price Analytics
          </button>
        </div>
      </div>
      
      <div className="pricing-content">
        {/* Pricing Rules Tab */}
        {activeTab === 'rules' && (
          <div className="rules-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingRule(null);
                setShowRuleForm(true);
              }}>
                <FaPlus /> Add New Pricing Rule
              </button>
            </div>
            
            {showRuleForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingRule ? 'Edit Pricing Rule' : 'Add New Pricing Rule'}</h3>
                  <form onSubmit={handleRuleSubmit}>
                    <div className="form-group">
                      <label>Rule Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingRule?.name || ''} 
                        required 
                      />
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Rule Type</label>
                        <select defaultValue={editingRule?.type || 'time-limited'}>
                          <option value="time-limited">Time-Limited Discount</option>
                          <option value="quantity">Quantity Discount</option>
                          <option value="geographic">Geographic Pricing</option>
                          <option value="customer">Customer Segment Pricing</option>
                        </select>
                      </div>
                      
                      <div className="form-group">
                        <label>Priority</label>
                        <input 
                          type="number" 
                          min="1"
                          defaultValue={editingRule?.priority || 1} 
                          required 
                        />
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Apply to Courses</label>
                      <select defaultValue={editingRule?.courseIds || 'all'}>
                        <option value="all">All Courses</option>
                        <option value="selected">Selected Courses</option>
                      </select>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Discount Type</label>
                        <select defaultValue={editingRule?.discountType || 'percentage'}>
                          <option value="percentage">Percentage</option>
                          <option value="fixed">Fixed Amount</option>
                        </select>
                      </div>
                      
                      <div className="form-group">
                        <label>Discount Value</label>
                        <input 
                          type="number" 
                          step="0.01"
                          min="0"
                          defaultValue={editingRule?.discountValue || ''} 
                          required 
                        />
                      </div>
                    </div>
                    
                    {/* Conditional fields based on rule type */}
                    <div className="conditional-fields">
                      {/* Time-Limited fields */}
                      <div className="form-row">
                        <div className="form-group">
                          <label>Start Date</label>
                          <input 
                            type="date"
                            defaultValue={editingRule?.startDate || ''} 
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>End Date</label>
                          <input 
                            type="date"
                            defaultValue={editingRule?.endDate || ''} 
                          />
                        </div>
                      </div>
                      
                      {/* Quantity fields */}
                      <div className="form-group">
                        <label>Minimum Quantity</label>
                        <input 
                          type="number"
                          min="1"
                          defaultValue={editingRule?.conditions?.minQuantity || 2} 
                        />
                      </div>
                      
                      {/* Geographic fields */}
                      <div className="form-group">
                        <label>Countries (comma separated ISO codes)</label>
                        <input 
                          type="text"
                          defaultValue={editingRule?.conditions?.countries?.join(', ') || ''} 
                        />
                      </div>
                      
                      {/* Customer fields */}
                      <div className="form-group">
                        <label>Minimum Previous Purchases</label>
                        <input 
                          type="number"
                          min="1"
                          defaultValue={editingRule?.conditions?.minPreviousPurchases || 1} 
                        />
                      </div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="newCustomersOnly"
                        defaultChecked={editingRule?.conditions?.newCustomersOnly || false}
                      />
                      <label htmlFor="newCustomersOnly">New Customers Only</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="active"
                        defaultChecked={editingRule?.active || true}
                      />
                      <label htmlFor="active">Rule Active</label>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowRuleForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingRule ? 'Update Rule' : 'Create Rule'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="rules-list">
              <table>
                <thead>
                  <tr>
                    <th>Rule Name</th>
                    <th>Type</th>
                    <th>Discount</th>
                    <th>Conditions</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pricingRules.map(rule => (
                    <tr key={rule.id}>
                      <td>{rule.name}</td>
                      <td>
                        <span className="rule-type">
                          {getRuleTypeIcon(rule.type)} {rule.type}
                        </span>
                      </td>
                      <td>{formatDiscount(rule)}</td>
                      <td>{getRuleConditionsText(rule)}</td>
                      <td>{rule.priority}</td>
                      <td>
                        <span className={`status-badge ${rule.active ? 'active' : 'inactive'}`}>
                          {rule.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="actions">
                        <button className="icon-button" title="Edit rule" onClick={() => {
                          setEditingRule(rule);
                          setShowRuleForm(true);
                        }}>
                          <FaEdit />
                        </button>
                        <button className="icon-button danger" title="Delete rule">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="course-pricing-preview">
              <h3>Course Pricing Preview</h3>
              <p className="help-text">
                This shows how your pricing rules affect the final prices of your courses.
              </p>
              
              <table>
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Base Price</th>
                    <th>Applied Rules</th>
                    <th>Final Price</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(course => {
                    // Calculate final price based on active rules
                    // This is simplified - in a real app, this would be more complex
                    const applicableRules = pricingRules.filter(rule => 
                      rule.active && (rule.courseIds === 'all' || rule.courseIds.includes(course.id))
                    );
                    
                    let finalPrice = course.basePrice;
                    let appliedRuleNames = [];
                    
                    if (applicableRules.length > 0) {
                      // Just use the highest priority rule for this example
                      const highestPriorityRule = applicableRules.sort((a, b) => a.priority - b.priority)[0];
                      
                      if (highestPriorityRule.discountType === 'percentage') {
                        finalPrice = finalPrice * (1 - highestPriorityRule.discountValue / 100);
                      } else {
                        finalPrice = finalPrice - highestPriorityRule.discountValue;
                      }
                      
                      appliedRuleNames.push(highestPriorityRule.name);
                    }
                    
                    return (
                      <tr key={course.id}>
                        <td>{course.title}</td>
                        <td>${course.basePrice.toFixed(2)}</td>
                        <td>
                          {appliedRuleNames.length > 0 ? 
                            appliedRuleNames.join(', ') : 
                            <span className="text-muted">None</span>
                          }
                        </td>
                        <td className={appliedRuleNames.length > 0 ? 'discounted-price' : ''}>
                          ${finalPrice.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Price Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Conversion Rate by Pricing Strategy</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {pricingAnalytics.conversionRates?.map((item, index) => (
                      <div className="chart-item" key={index}>
                        <div className="chart-label">{item.name}</div>
                        <div className="chart-bar-container">
                          <div 
                            className="chart-bar" 
                            style={{ 
                              width: `${(item.value / Math.max(...pricingAnalytics.conversionRates.map(i => i.value))) * 100}%` 
                            }}
                          >
                            {item.value}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="analytics-card">
                <h3>Revenue Impact (Relative to Base Price)</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {pricingAnalytics.revenueImpact?.map((item, index) => (
                      <div className="chart-item" key={index}>
                        <div className="chart-label">{item.name}</div>
                        <div className="chart-bar-container">
                          <div 
                            className="chart-bar" 
                            style={{ 
                              width: `${(item.value / Math.max(...pricingAnalytics.revenueImpact.map(i => i.value))) * 100}%` 
                            }}
                          >
                            {item.value}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="analytics-card full-width">
                <h3>Geographic Performance</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Country</th>
                      <th>Conversion Rate</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricingAnalytics.geographicPerformance?.map((item, index) => (
                      <tr key={index}>
                        <td>{item.country}</td>
                        <td>{item.conversionRate}%</td>
                        <td>${item.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="analytics-card full-width">
                <h3>Price Elasticity Analysis</h3>
                <div className="elasticity-info">
                  <div className="elasticity-score">
                    <h4>Price Elasticity Score</h4>
                    <div className={`score-value ${pricingAnalytics.priceElasticity?.elasticityScore < -1 ? 'elastic' : 'inelastic'}`}>
                      {pricingAnalytics.priceElasticity?.elasticityScore}
                    </div>
                    <div className="score-label">
                      {pricingAnalytics.priceElasticity?.elasticityScore < -1 ? 
                        'Elastic (price sensitive)' : 
                        'Inelastic (less price sensitive)'
                      }
                    </div>
                  </div>
                  
                  <div className="optimal-prices">
                    <h4>Optimal Price Points</h4>
                    <table>
                      <thead>
                        <tr>
                          <th>Course</th>
                          <th>Current Price</th>
                          <th>Optimal Price</th>
                          <th>Recommendation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pricingAnalytics.priceElasticity?.optimalPricePoints.map((item, index) => (
                          <tr key={index}>
                            <td>{item.course}</td>
                            <td>${item.currentPrice}</td>
                            <td>${item.optimalPrice}</td>
                            <td>
                              {item.optimalPrice > item.currentPrice ? (
                                <span className="increase">Increase <FaChartLine /></span>
                              ) : item.optimalPrice < item.currentPrice ? (
                                <span className="decrease">Decrease <FaChartLine className="down" /></span>
                              ) : (
                                <span className="maintain">Maintain <FaCheck /></span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DynamicPricing;
