import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaCheck, FaArrowRight, FaShoppingCart, FaChartLine } from 'react-icons/fa';
import './UpsellCrossSell.css';

const UpsellCrossSell = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('campaigns');
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [analytics, setAnalytics] = useState({});
  
  
const handleCampaignSubmit = useCallback((e) => { {
    e.preventDefault();
    // Logic to save campaign
    setShowCampaignForm(false);
    setEditingCampaign(null);
  }, []);// Fetch campaigns, products, and analytics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockCampaigns = [
      {
        id: 1,
        name: 'Web Development Bundle Upsell',
        type: 'upsell',
        triggerType: 'post-purchase',
        triggerProducts: [1],
        offerProducts: [2, 4],
        discount: 20,
        active: true,
        startDate: '2025-04-01',
        endDate: '2025-07-31',
        conversionRate: 12.4,
        revenue: 8750
      },
      {
        id: 2,
        name: 'Data Science Cross-sell',
        type: 'cross-sell',
        triggerType: 'product-view',
        triggerProducts: [2],
        offerProducts: [3],
        discount: 15,
        active: true,
        startDate: '2025-04-15',
        endDate: '2025-06-30',
        conversionRate: 8.7,
        revenue: 5250
      },
      {
        id: 3,
        name: 'Mobile Development Upgrade',
        type: 'upsell',
        triggerType: 'cart',
        triggerProducts: [4],
        offerProducts: [5],
        discount: 10,
        active: false,
        startDate: '2025-05-01',
        endDate: '2025-06-01',
        conversionRate: 0,
        revenue: 0
      }
    ];
    
    const mockProducts = [
      { id: 1, name: 'HTML & CSS Basics', type: 'course', price: 49.99 },
      { id: 2, name: 'JavaScript Fundamentals', type: 'course', price: 79.99 },
      { id: 3, name: 'Python for Data Science', type: 'course', price: 99.99 },
      { id: 4, name: 'React Essentials', type: 'course', price: 89.99 },
      { id: 5, name: 'React Native Mobile Development', type: 'course', price: 129.99 },
      { id: 6, name: 'Web Development Bundle', type: 'bundle', price: 199.99 },
      { id: 7, name: 'Data Science Certification', type: 'certification', price: 299.99 }
    ];
    
    const mockAnalytics = {
      totalRevenue: 14000,
      totalConversions: 187,
      averageConversionRate: 10.5,
      campaignPerformance: [
        { name: 'Web Development Bundle Upsell', conversions: 112, revenue: 8750 },
        { name: 'Data Science Cross-sell', conversions: 75, revenue: 5250 }
      ],
      conversionByType: [
        { type: 'post-purchase', rate: 12.4 },
        { type: 'product-view', rate: 8.7 },
        { type: 'cart', rate: 15.2 },
        { type: 'abandoned-cart', rate: 6.8 }
      ],
      topPerformingCombinations: [
        { trigger: 'HTML & CSS Basics', offer: 'JavaScript Fundamentals', conversionRate: 18.2 },
        { trigger: 'JavaScript Fundamentals', offer: 'React Essentials', conversionRate: 15.7 },
        { trigger: 'Python for Data Science', offer: 'Data Science Certification', conversionRate: 12.9 }
      ]
    };
    
    setCampaigns(mockCampaigns);
    setProducts(mockProducts);
    setAnalytics(mockAnalytics);
  }, []);
  
  // Handle campaign form submission
  
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get product names by IDs
  const getProductNames = (productIds) => {
    return productIds.map(id => {
      const product = products.find(p => p.id === id);
      return product ? product.name : '';
    }).join(', ');
  };
  
  return (
    <div className="upsell-cross-sell">
      <div className="upsell-header">
        <h2>Upsell & Cross-sell Automation</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'campaigns' ? 'active' : ''} 
            onClick={() => setActiveTab('campaigns')}
          >
            Campaigns
          </button>
          <button 
            className={activeTab === 'analytics' ? 'active' : ''} 
            onClick={() => setActiveTab('analytics')}
          >
            Performance Analytics
          </button>
        </div>
      </div>
      
      <div className="upsell-content">
        {/* Campaigns Tab */}
        {activeTab === 'campaigns' && (
          <div className="campaigns-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingCampaign(null);
                setShowCampaignForm(true);
              }}>
                <FaPlus /> Create New Campaign
              </button>
            </div>
            
            {showCampaignForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingCampaign ? 'Edit Campaign' : 'Create New Campaign'}</h3>
                  <form onSubmit={handleCampaignSubmit}>
                    <div className="form-group">
                      <label>Campaign Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingCampaign?.name || ''} 
                        required 
                      />
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Campaign Type</label>
                        <select defaultValue={editingCampaign?.type || 'upsell'}>
                          <option value="upsell">Upsell</option>
                          <option value="cross-sell">Cross-sell</option>
                        </select>
                      </div>
                      
                      <div className="form-group">
                        <label>Trigger Type</label>
                        <select defaultValue={editingCampaign?.triggerType || 'post-purchase'}>
                          <option value="post-purchase">Post Purchase</option>
                          <option value="product-view">Product View</option>
                          <option value="cart">Cart</option>
                          <option value="abandoned-cart">Abandoned Cart</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Trigger Products</label>
                      <select multiple defaultValue={editingCampaign?.triggerProducts || []}>
                        {products.map(product => (
                          <option key={product.id} value={product.id}>
                            {product.name} (${product.price})
                          </option>
                        ))}
                      </select>
                      <small className="help-text">Hold Ctrl/Cmd to select multiple</small>
                    </div>
                    
                    <div className="form-group">
                      <label>Offer Products</label>
                      <select multiple defaultValue={editingCampaign?.offerProducts || []}>
                        {products.map(product => (
                          <option key={product.id} value={product.id}>
                            {product.name} (${product.price})
                          </option>
                        ))}
                      </select>
                      <small className="help-text">Hold Ctrl/Cmd to select multiple</small>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Discount (%)</label>
                        <input 
                          type="number" 
                          min="0"
                          max="100"
                          defaultValue={editingCampaign?.discount || 0} 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Start Date</label>
                        <input 
                          type="date"
                          defaultValue={editingCampaign?.startDate || ''} 
                          required
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>End Date</label>
                        <input 
                          type="date"
                          defaultValue={editingCampaign?.endDate || ''} 
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="active"
                        defaultChecked={editingCampaign?.active || true}
                      />
                      <label htmlFor="active">Campaign Active</label>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowCampaignForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingCampaign ? 'Update Campaign' : 'Create Campaign'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="campaigns-list">
              <table>
                <thead>
                  <tr>
                    <th>Campaign Name</th>
                    <th>Type</th>
                    <th>Trigger</th>
                    <th>Offer</th>
                    <th>Discount</th>
                    <th>Date Range</th>
                    <th>Conversion</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map(campaign => (
                    <tr key={campaign.id}>
                      <td>{campaign.name}</td>
                      <td>
                        <span className={`campaign-type ${campaign.type}`}>
                          {campaign.type === 'upsell' ? 'Upsell' : 'Cross-sell'}
                        </span>
                      </td>
                      <td>
                        <div className="trigger-info">
                          <div className="trigger-type">{campaign.triggerType}</div>
                          <div className="trigger-products">{getProductNames(campaign.triggerProducts)}</div>
                        </div>
                      </td>
                      <td>{getProductNames(campaign.offerProducts)}</td>
                      <td>{campaign.discount}%</td>
                      <td>
                        {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
                      </td>
                      <td>
                        {campaign.active ? (
                          <div className="conversion-rate">
                            <span className="rate">{campaign.conversionRate}%</span>
                            <span className="revenue">${campaign.revenue}</span>
                          </div>
                        ) : (
                          <span className="text-muted">Not active</span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${campaign.active ? 'active' : 'inactive'}`}>
                          {campaign.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="actions">
                        <button className="icon-button" title="Edit campaign" onClick={() => {
                          setEditingCampaign(campaign);
                          setShowCampaignForm(true);
                        }}>
                          <FaEdit />
                        </button>
                        <button className="icon-button danger" title="Delete campaign">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="campaign-preview">
              <h3>Campaign Preview</h3>
              <p className="help-text">
                This shows how your campaigns will appear to customers.
              </p>
              
              <div className="preview-container">
                <div className="preview-card">
                  <div className="preview-header">
                    <h4>Post-Purchase Upsell</h4>
                  </div>
                  <div className="preview-content">
                    <div className="preview-message">
                      <div className="success-message">
                        <FaCheck /> Thank you for your purchase!
                      </div>
                      <div className="upsell-message">
                        <strong>Special Offer:</strong> Upgrade your learning experience with our recommended course:
                      </div>
                    </div>
                    <div className="preview-product">
                      <div className="product-info">
                        <h5>React Essentials</h5>
                        <p>Take your JavaScript skills to the next level with our comprehensive React course.</p>
                        <div className="product-price">
                          <span className="original-price">$89.99</span>
                          <span className="discount-price">$71.99</span>
                          <span className="discount-badge">20% OFF</span>
                        </div>
                      </div>
                      <div className="product-action">
                        <button className="add-to-cart">
                          <FaShoppingCart /> Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="preview-card">
                  <div className="preview-header">
                    <h4>Product Page Cross-sell</h4>
                  </div>
                  <div className="preview-content">
                    <div className="preview-message">
                      <div className="cross-sell-message">
                        <strong>Frequently Bought Together:</strong>
                      </div>
                    </div>
                    <div className="preview-product-combo">
                      <div className="product-item">
                        <h5>JavaScript Fundamentals</h5>
                        <div className="product-price">$79.99</div>
                      </div>
                      <div className="combo-plus">
                        <FaPlus />
                      </div>
                      <div className="product-item">
                        <h5>Python for Data Science</h5>
                        <div className="product-price">
                          <span className="original-price">$99.99</span>
                          <span className="discount-price">$84.99</span>
                        </div>
                      </div>
                      <div className="combo-equals">
                        <FaArrowRight />
                      </div>
                      <div className="combo-total">
                        <div className="total-label">Bundle Price:</div>
                        <div className="total-price">
                          <span className="original-price">$179.98</span>
                          <span className="discount-price">$164.98</span>
                        </div>
                        <div className="discount-badge">Save $15</div>
                      </div>
                    </div>
                    <div className="product-action centered">
                      <button className="add-both">
                        <FaShoppingCart /> Add Both to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <div className="analytics-summary">
              <div className="summary-card">
                <div className="summary-value">${analytics.totalRevenue?.toLocaleString()}</div>
                <div className="summary-label">Total Revenue</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{analytics.totalConversions}</div>
                <div className="summary-label">Total Conversions</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{analytics.averageConversionRate}%</div>
                <div className="summary-label">Avg. Conversion Rate</div>
              </div>
            </div>
            
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Campaign Performance</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {analytics.campaignPerformance?.map((item, index) => (
                      <div className="chart-item" key={index}>
                        <div className="chart-label">{item.name}</div>
                        <div className="chart-bar-container">
                          <div 
                            className="chart-bar" 
                            style={{ 
                              width: `${(item.revenue / Math.max(...analytics.campaignPerformance.map(i => i.revenue))) * 100}%` 
                            }}
                          >
                            ${item.revenue}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="analytics-card">
                <h3>Conversion Rate by Trigger Type</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {analytics.conversionByType?.map((item, index) => (
                      <div className="chart-item" key={index}>
                        <div className="chart-label">{item.type}</div>
                        <div className="chart-bar-container">
                          <div 
                            className="chart-bar" 
                            style={{ 
                              width: `${(item.rate / Math.max(...analytics.conversionByType.map(i => i.rate))) * 100}%` 
                            }}
                          >
                            {item.rate}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="analytics-card full-width">
                <h3>Top Performing Product Combinations</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Trigger Product</th>
                      <th>Offer Product</th>
                      <th>Conversion Rate</th>
                      <th>Recommendation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.topPerformingCombinations?.map((item, index) => (
                      <tr key={index}>
                        <td>{item.trigger}</td>
                        <td>{item.offer}</td>
                        <td>{item.conversionRate}%</td>
                        <td>
                          {item.conversionRate > 15 ? (
                            <span className="recommendation high">
                              <FaChartLine /> High Performer
                            </span>
                          ) : item.conversionRate > 10 ? (
                            <span className="recommendation medium">
                              <FaChartLine /> Good Performer
                            </span>
                          ) : (
                            <span className="recommendation low">
                              <FaChartLine /> Average Performer
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpsellCrossSell;
