import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaChartLine, FaShoppingCart, FaArrowUp, FaArrowRight } from 'react-icons/fa';
import './UpsellCrossSellAutomation.css';

const UpsellCrossSellAutomation = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [products, setProducts] = useState([]);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [activeTab, setActiveTab] = useState('campaigns');
  const [campaignMetrics, setCampaignMetrics] = useState({});
  
  // Fetch campaigns, products, and metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockProducts = [
      {
        id: 1,
        name: 'JavaScript Fundamentals',
        type: 'course',
        price: 49.99,
        sales: 1245,
        category: 'programming'
      },
      {
        id: 2,
        name: 'Advanced React Patterns',
        type: 'course',
        price: 79.99,
        sales: 842,
        category: 'programming'
      },
      {
        id: 3,
        name: 'Node.js Masterclass',
        type: 'course',
        price: 99.99,
        sales: 567,
        category: 'programming'
      },
      {
        id: 4,
        name: 'Web Development Toolkit',
        type: 'digital_product',
        price: 29.99,
        sales: 328,
        category: 'tools'
      },
      {
        id: 5,
        name: 'UI/UX Design Principles',
        type: 'course',
        price: 59.99,
        sales: 721,
        category: 'design'
      },
      {
        id: 6,
        name: 'Python for Data Science',
        type: 'course',
        price: 89.99,
        sales: 934,
        category: 'data_science'
      }
    ];
    
    const mockCampaigns = [
      {
        id: 1,
        name: 'Web Dev Upsell',
        type: 'upsell',
        triggerProductIds: [1],
        offerProductIds: [2, 3],
        discount: 15,
        timing: 'post-purchase',
        active: true,
        conditions: {
          userSegments: ['new-developers'],
          excludedUsers: ['enterprise-plan'],
          maxDisplays: 3
        },
        conversions: 142,
        displays: 845,
        revenue: 11289.58
      },
      {
        id: 2,
        name: 'Design Cross-sell',
        type: 'cross-sell',
        triggerProductIds: [1, 2, 3],
        offerProductIds: [5],
        discount: 10,
        timing: 'checkout',
        active: true,
        conditions: {
          userSegments: ['all'],
          excludedUsers: [],
          maxDisplays: 5
        },
        conversions: 98,
        displays: 1245,
        revenue: 5279.12
      },
      {
        id: 3,
        name: 'Data Science Bundle',
        type: 'cross-sell',
        triggerProductIds: [6],
        offerProductIds: [4],
        discount: 20,
        timing: 'post-purchase',
        active: true,
        conditions: {
          userSegments: ['data-enthusiasts'],
          excludedUsers: [],
          maxDisplays: 2
        },
        conversions: 76,
        displays: 412,
        revenue: 1823.88
      },
      {
        id: 4,
        name: 'Premium Course Upgrade',
        type: 'upsell',
        triggerProductIds: [1, 5],
        offerProductIds: [3, 6],
        discount: 25,
        timing: 'in-course',
        active: false,
        conditions: {
          userSegments: ['engaged-learners'],
          excludedUsers: ['premium-members'],
          maxDisplays: 4
        },
        conversions: 0,
        displays: 0,
        revenue: 0
      }
    ];
    
    const mockCampaignMetrics = {
      totalCampaigns: 4,
      activeCampaigns: 3,
      totalConversions: 316,
      totalRevenue: 18392.58,
      conversionRate: 12.6,
      averageOrderValue: 58.20,
      campaignPerformance: [
        { name: 'Web Dev Upsell', conversions: 142, revenue: 11289.58, conversionRate: 16.8 },
        { name: 'Design Cross-sell', conversions: 98, revenue: 5279.12, conversionRate: 7.9 },
        { name: 'Data Science Bundle', conversions: 76, revenue: 1823.88, conversionRate: 18.4 }
      ],
      revenueByType: {
        upsell: 11289.58,
        crossSell: 7103.00
      },
      conversionsByTiming: {
        checkout: 98,
        postPurchase: 218,
        inCourse: 0
      }
    };
    
    setProducts(mockProducts);
    setCampaigns(mockCampaigns);
    setCampaignMetrics(mockCampaignMetrics);
  }, []);
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  // Get product by ID
  const getProductById = (productId) => {
    return products.find(product => product.id === productId);
  };
  
  // Toggle campaign status
  const toggleCampaignStatus = (campaignId) => {
    setCampaigns(prevCampaigns => 
      prevCampaigns.map(campaign => 
        campaign.id === campaignId 
          ? { ...campaign, active: !campaign.active }
          : campaign
      )
    );
  };
  
  // Edit campaign
  const handleEditCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setShowCampaignModal(true);
  };
  
  // Delete campaign
  const handleDeleteCampaign = (campaignId) => {
    setCampaigns(prevCampaigns => 
      prevCampaigns.filter(campaign => campaign.id !== campaignId)
    );
  };
  
  // Campaigns tab content
  const renderCampaignsTab = () => (
    <>
      <div className="actions-bar">
        <button className="add-button" onClick={() => {
          setEditingCampaign(null);
          setShowCampaignModal(true);
        }}>
          <FaPlus /> Create Campaign
        </button>
      </div>
      
      <div className="campaigns-list">
        {campaigns.map(campaign => (
          <div key={campaign.id} className={`campaign-card ${!campaign.active ? 'inactive' : ''}`}>
            <div className="campaign-header">
              <div className="campaign-title">
                <h4>{campaign.name}</h4>
                <span className={`campaign-status ${campaign.active ? 'active' : 'inactive'}`}>
                  {campaign.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="campaign-actions">
                <button className="icon-button" onClick={() => handleEditCampaign(campaign)}>
                  <FaEdit />
                </button>
                <button className="icon-button" onClick={() => toggleCampaignStatus(campaign.id)}>
                  {campaign.active ? <FaTimes /> : <FaCheck />}
                </button>
                <button className="icon-button danger" onClick={() => handleDeleteCampaign(campaign.id)}>
                  <FaTrash />
                </button>
              </div>
            </div>
            
            <div className="campaign-type">
              <span className={`type-badge ${campaign.type}`}>
                {campaign.type === 'upsell' ? <FaArrowUp /> : <FaArrowRight />}
                {campaign.type === 'upsell' ? 'Upsell' : 'Cross-sell'}
              </span>
              <span className="timing-badge">
                {campaign.timing === 'checkout' ? 'At Checkout' : 
                 campaign.timing === 'post-purchase' ? 'Post Purchase' : 'In Course'}
              </span>
            </div>
            
            <div className="campaign-products">
              <div className="trigger-products">
                <h5>Trigger Products</h5>
                <ul>
                  {campaign.triggerProductIds.map(productId => {
                    const product = getProductById(productId);
                    return product ? (
                      <li key={productId}>
                        <span className="product-name">{product.name}</span>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
              
              <div className="offer-products">
                <h5>Offer Products</h5>
                <ul>
                  {campaign.offerProductIds.map(productId => {
                    const product = getProductById(productId);
                    return product ? (
                      <li key={productId}>
                        <span className="product-name">{product.name}</span>
                        <span className="product-price">
                          {formatCurrency(product.price * (1 - campaign.discount / 100))}
                          <span className="original-price">{formatCurrency(product.price)}</span>
                        </span>
                      </li>
                    ) : null;
                  })}
                </ul>
                <div className="discount-badge">{campaign.discount}% Off</div>
              </div>
            </div>
            
            <div className="campaign-metrics">
              <div className="metric-item">
                <span className="metric-value">{campaign.conversions}</span>
                <span className="metric-label">Conversions</span>
              </div>
              <div className="metric-item">
                <span className="metric-value">
                  {campaign.displays > 0 ? `${((campaign.conversions / campaign.displays) * 100).toFixed(1)}%` : '0%'}
                </span>
                <span className="metric-label">Conv. Rate</span>
              </div>
              <div className="metric-item">
                <span className="metric-value">{formatCurrency(campaign.revenue)}</span>
                <span className="metric-label">Revenue</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
  
  // Analytics tab content
  const renderAnalyticsTab = () => (
    <div className="analytics-container">
      <div className="metrics-summary">
        <div className="metrics-cards">
          <div className="metric-card">
            <div className="metric-icon">
              <FaShoppingCart />
            </div>
            <div className="metric-value">{campaignMetrics.totalConversions}</div>
            <div className="metric-label">Total Conversions</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon">
              <FaChartLine />
            </div>
            <div className="metric-value">{campaignMetrics.conversionRate}%</div>
            <div className="metric-label">Conversion Rate</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon">
              <FaArrowUp />
            </div>
            <div className="metric-value">{formatCurrency(campaignMetrics.revenueByType?.upsell || 0)}</div>
            <div className="metric-label">Upsell Revenue</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon">
              <FaArrowRight />
            </div>
            <div className="metric-value">{formatCurrency(campaignMetrics.revenueByType?.crossSell || 0)}</div>
            <div className="metric-label">Cross-sell Revenue</div>
          </div>
        </div>
        
        <div className="metrics-charts">
          <div className="chart-card">
            <h4>Campaign Performance</h4>
            <div className="performance-chart">
              {campaignMetrics.campaignPerformance?.map((campaign, index) => (
                <div key={index} className="performance-item">
                  <div className="performance-name">{campaign.name}</div>
                  <div className="performance-bars">
                    <div className="performance-metric">
                      <div className="metric-label">Conversion Rate</div>
                      <div className="bar-container">
                        <div 
                          className="bar conversion-rate" 
                          style={{ width: `${Math.min(campaign.conversionRate * 5, 100)}%` }}
                        >
                          {campaign.conversionRate}%
                        </div>
                      </div>
                    </div>
                    <div className="performance-metric">
                      <div className="metric-label">Revenue</div>
                      <div className="bar-container">
                        <div 
                          className="bar revenue" 
                          style={{ 
                            width: `${(campaign.revenue / Math.max(...campaignMetrics.campaignPerformance.map(c => c.revenue))) * 100}%` 
                          }}
                        >
                          {formatCurrency(campaign.revenue)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="chart-card">
            <h4>Conversions by Timing</h4>
            <div className="timing-chart">
              <div className="chart-placeholder">
                Pie chart showing conversion distribution by timing would appear here
              </div>
              <div className="timing-legend">
                <div className="legend-item">
                  <div className="legend-color checkout"></div>
                  <div className="legend-label">At Checkout</div>
                  <div className="legend-value">{campaignMetrics.conversionsByTiming?.checkout || 0}</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color post-purchase"></div>
                  <div className="legend-label">Post Purchase</div>
                  <div className="legend-value">{campaignMetrics.conversionsByTiming?.postPurchase || 0}</div>
                </div>
                <div className="legend-item">
                  <div className="legend-color in-course"></div>
                  <div className="legend-label">In Course</div>
                  <div className="legend-value">{campaignMetrics.conversionsByTiming?.inCourse || 0}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  
  // Campaign modal content
  const renderCampaignModal = () => {
    const isEditing = !!editingCampaign;
    const campaign = editingCampaign || {
      name: '',
      type: 'upsell',
      triggerProductIds: [],
      offerProductIds: [],
      discount: 10,
      timing: 'checkout',
      active: true,
      conditions: {
        userSegments: ['all'],
        excludedUsers: [],
        maxDisplays: 3
      }
    };
    
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>{isEditing ? 'Edit Campaign' : 'Create Campaign'}</h3>
            <button className="close-button" onClick={() => setShowCampaignModal(false)}>×</button>
          </div>
          
          <div className="modal-body">
            <div className="form-group">
              <label>Campaign Name</label>
              <input 
                type="text" 
                placeholder="e.g., Premium Course Upsell"
                value={campaign.name}
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Campaign Type</label>
                <select value={campaign.type}>
                  <option value="upsell">Upsell</option>
                  <option value="cross-sell">Cross-sell</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Display Timing</label>
                <select value={campaign.timing}>
                  <option value="checkout">At Checkout</option>
                  <option value="post-purchase">Post Purchase</option>
                  <option value="in-course">In Course</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label>Trigger Products</label>
              <div className="product-selection">
                {products.map(product => (
                  <div key={product.id} className="product-option">
                    <input 
                      type="checkbox" 
                      id={`trigger-product-${product.id}`} 
                      checked={campaign.triggerProductIds.includes(product.id)} 
                    />
                    <label htmlFor={`trigger-product-${product.id}`}>
                      {product.name} ({formatCurrency(product.price)})
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="form-group">
              <label>Offer Products</label>
              <div className="product-selection">
                {products.map(product => (
                  <div key={product.id} className="product-option">
                    <input 
                      type="checkbox" 
                      id={`offer-product-${product.id}`} 
                      checked={campaign.offerProductIds.includes(product.id)} 
                    />
                    <label htmlFor={`offer-product-${product.id}`}>
                      {product.name} ({formatCurrency(product.price)})
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="form-group">
              <label>Discount Percentage</label>
              <input 
                type="number" 
                min="0" 
                max="100" 
                value={campaign.discount} 
              />
            </div>
            
            <div className="form-group">
              <label>Status</label>
              <div className="toggle-switch">
                <input 
                  type="checkbox" 
                  id="campaign-status" 
                  checked={campaign.active} 
                />
                <label htmlFor="campaign-status"></label>
              </div>
              <span className="toggle-label">{campaign.active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => setShowCampaignModal(false)}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="save-button"
            >
              {isEditing ? 'Update Campaign' : 'Create Campaign'}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="upsell-crosssell">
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
            Analytics
          </button>
        </div>
      </div>
      
      <div className="upsell-content">
        {activeTab === 'campaigns' ? renderCampaignsTab() : renderAnalyticsTab()}
      </div>
      
      {showCampaignModal && renderCampaignModal()}
    </div>
  );
};

export default UpsellCrossSellAutomation;
