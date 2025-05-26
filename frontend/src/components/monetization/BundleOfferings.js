import React, {useState, useEffect, useCallback} from 'react';
import { FaEdit, FaSave, FaUndo, FaPlus, FaTrash, FaCheck, FaTimes, FaChartLine, FaUsers, FaBox, FaPercentage } from 'react-icons/fa';
import './BundleOfferings.css';

const BundleOfferings = () => {
  const [bundles, setBundles] = useState([]);
  const [products, setProducts] = useState([]);
  const [bundleMetrics, setBundleMetrics] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editingBundleId, setEditingBundleId] = useState(null);
  const [showAddBundleModal, setShowAddBundleModal] = useState(false);
  const [newBundle, setNewBundle] = useState({
    name: '',
    description: '',
    price: 0,
    discount: 0,
    products: [],
    active: true
  });
  
  

const handleSaveBundle = useCallback((bundleId) => { {
    // Recalculate original price and discount
    setBundles(prevBundles => 
      prevBundles.map(bundle => {
        if (bundle.id === bundleId) {
          const bundleProducts = bundle.products.map(
            productId => products.find(p => p.id === productId)
          );
          const originalPrice = bundleProducts.reduce(
            (sum, product) => sum + product.price, 0
          );
          const discount = Math.round(((originalPrice - bundle.price) / originalPrice) * 100);
          
          return {
            ...bundle,
            originalPrice,
            discount
          }, []);\n\nconst handleEditBundle = useCallback((bundleId) => { {
    setEditingBundleId(bundleId);
    setIsEditing(true);
  }, []);// Fetch bundles, products, and metrics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockProducts = [
      {
        id: 1,
        name: 'JavaScript Fundamentals',
        type: 'course',
        price: 49.99,
        sales: 1245
      },
      {
        id: 2,
        name: 'Advanced React Patterns',
        type: 'course',
        price: 79.99,
        sales: 842
      },
      {
        id: 3,
        name: 'Node.js Masterclass',
        type: 'course',
        price: 99.99,
        sales: 567
      },
      {
        id: 4,
        name: 'Web Development Toolkit',
        type: 'digital_product',
        price: 29.99,
        sales: 328
      },
      {
        id: 5,
        name: 'UI/UX Design Principles',
        type: 'course',
        price: 59.99,
        sales: 721
      },
      {
        id: 6,
        name: 'Python for Data Science',
        type: 'course',
        price: 89.99,
        sales: 934
      },
      {
        id: 7,
        name: 'Mobile App Development',
        type: 'course',
        price: 69.99,
        sales: 412
      },
      {
        id: 8,
        name: 'Developer Productivity Pack',
        type: 'digital_product',
        price: 39.99,
        sales: 256
      }
    ];
    
    const mockBundles = [
      {
        id: 1,
        name: 'Web Development Complete Package',
        description: 'Everything you need to become a full-stack web developer',
        price: 199.99,
        originalPrice: 229.97,
        discount: 13,
        products: [1, 2, 3],
        active: true,
        sales: 345,
        revenue: 68996.55
      },
      {
        id: 2,
        name: 'Frontend Developer Bundle',
        description: 'Master frontend development with JavaScript and React',
        price: 109.99,
        originalPrice: 129.98,
        discount: 15,
        products: [1, 2],
        active: true,
        sales: 521,
        revenue: 57294.79
      },
      {
        id: 3,
        name: 'Developer Essentials',
        description: 'Core courses and tools for modern web development',
        price: 149.99,
        originalPrice: 179.97,
        discount: 17,
        products: [1, 3, 4],
        active: true,
        sales: 287,
        revenue: 43047.13
      },
      {
        id: 4,
        name: 'Design & Development Combo',
        description: 'Learn both design and development skills',
        price: 99.99,
        originalPrice: 139.98,
        discount: 29,
        products: [1, 5],
        active: true,
        sales: 198,
        revenue: 19798.02
      },
      {
        id: 5,
        name: 'Legacy Full Stack Bundle',
        description: 'Previous version of our full stack curriculum',
        price: 179.99,
        originalPrice: 219.97,
        discount: 18,
        products: [1, 3, 7],
        active: false,
        sales: 124,
        revenue: 22318.76
      }
    ];
    
    const mockBundleMetrics = {
      totalBundles: 5,
      activeBundles: 4,
      totalSales: 1475,
      totalRevenue: 211455.25,
      averageDiscount: 18.4,
      conversionRate: 8.2,
      topPerformers: [
        { name: 'Frontend Developer Bundle', sales: 521, revenue: 57294.79 },
        { name: 'Web Development Complete Package', sales: 345, revenue: 68996.55 },
        { name: 'Developer Essentials', sales: 287, revenue: 43047.13 }
      ],
      salesByMonth: [
        { month: 'Jan', sales: 245 },
        { month: 'Feb', sales: 278 },
        { month: 'Mar', sales: 312 },
        { month: 'Apr', sales: 298 },
        { month: 'May', sales: 342 }
      ],
      comparisonToIndividual: {
        bundleSales: 1475,
        individualSales: 5305,
        bundleRevenue: 211455.25,
        individualRevenue: 324567.89,
        averageOrderValue: {
          bundle: 143.36,
          individual: 61.18
        }
      }
    };
    
    setProducts(mockProducts);
    setBundles(mockBundles);
    setBundleMetrics(mockBundleMetrics);
  }, []);
  
  // Start editing a bundle
  
  
  // Save edited bundle
  
        }
        return bundle;
      })
    );
    
    setEditingBundleId(null);
    setIsEditing(false);
    // In a real app, this would make an API call to save the changes
  };
  
  // Cancel editing
  const handleCancelEdit = () => {
    setEditingBundleId(null);
    setIsEditing(false);
  };
  
  // Toggle bundle active status
  const toggleBundleStatus = (bundleId) => {
    setBundles(prevBundles => 
      prevBundles.map(bundle => 
        bundle.id === bundleId 
          ? { ...bundle, active: !bundle.active }
          : bundle
      )
    );
  };
  
  // Handle input change for new bundle
  const handleNewBundleChange = (field, value) => {
    setNewBundle(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // Toggle product selection in new bundle
  const toggleProductInNewBundle = (productId) => {
    setNewBundle(prev => {
      const isSelected = prev.products.includes(productId);
      
      if (isSelected) {
        return {
          ...prev,
          products: prev.products.filter(id => id !== productId)
        };
      } else {
        return {
          ...prev,
          products: [...prev.products, productId]
        };
      }
    });
  };
  
  // Toggle product selection in existing bundle
  const toggleProductInBundle = (bundleId, productId) => {
    setBundles(prevBundles => 
      prevBundles.map(bundle => {
        if (bundle.id === bundleId) {
          const isSelected = bundle.products.includes(productId);
          
          if (isSelected) {
            return {
              ...bundle,
              products: bundle.products.filter(id => id !== productId)
            };
          } else {
            return {
              ...bundle,
              products: [...bundle.products, productId]
            };
          }
        }
        return bundle;
      })
    );
  };
  
  // Calculate original price for new bundle
  const calculateNewBundleOriginalPrice = () => {
    return newBundle.products.reduce(
      (sum, productId) => {
        const product = products.find(p => p.id === productId);
        return sum + (product ? product.price : 0);
      }, 
      0
    );
  };
  
  // Add new bundle
  const handleAddBundle = () => {
    const originalPrice = calculateNewBundleOriginalPrice();
    const discount = Math.round(((originalPrice - newBundle.price) / originalPrice) * 100);
    
    const newBundleWithId = {
      ...newBundle,
      id: Date.now(), // In a real app, this would be assigned by the server
      originalPrice,
      discount,
      sales: 0,
      revenue: 0
    };
    
    setBundles(prev => [...prev, newBundleWithId]);
    setShowAddBundleModal(false);
    setNewBundle({
      name: '',
      description: '',
      price: 0,
      discount: 0,
      products: [],
      active: true
    });
    
    // In a real app, this would make an API call to save the new bundle
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  // Get product details by ID
  const getProductById = (productId) => {
    return products.find(product => product.id === productId);
  };
  
  return (
    <div className="bundle-offerings">
      <div className="bundle-header">
        <h2>Bundle Offerings</h2>
        <button className="add-bundle-button" onClick={() => setShowAddBundleModal(true)}>
          <FaPlus /> Create New Bundle
        </button>
      </div>
      
      <div className="bundle-content">
        <div className="bundles-panel">
          <div className="panel-header">
            <h3>Product Bundles</h3>
          </div>
          
          <div className="bundles-list">
            {bundles.map(bundle => (
              <div key={bundle.id} className={`bundle-card ${!bundle.active ? 'inactive' : ''}`}>
                <div className="bundle-header">
                  <div className="bundle-title">
                    {editingBundleId === bundle.id ? (
                      <input 
                        type="text" 
                        value={bundle.name} 
                        onChange={(e) => {
                          setBundles(prevBundles => 
                            prevBundles.map(b => 
                              b.id === bundle.id 
                                ? { ...b, name: e.target.value }
                                : b
                            )
                          );
                        }}
                      />
                    ) : (
                      <h4>{bundle.name}</h4>
                    )}
                    <span className={`bundle-status ${bundle.active ? 'active' : 'inactive'}`}>
                      {bundle.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="bundle-actions">
                    {editingBundleId === bundle.id ? (
                      <>
                        <button className="icon-button" onClick={() => handleSaveBundle(bundle.id)}>
                          <FaSave />
                        </button>
                        <button className="icon-button" onClick={handleCancelEdit}>
                          <FaUndo />
                        </button>
                      </>
                    ) : (
                      <button className="icon-button" onClick={() => handleEditBundle(bundle.id)}>
                        <FaEdit />
                      </button>
                    )}
                    <button 
                      className="icon-button" 
                      onClick={() => toggleBundleStatus(bundle.id)}
                    >
                      {bundle.active ? <FaTimes /> : <FaCheck />}
                    </button>
                  </div>
                </div>
                
                <div className="bundle-description">
                  {editingBundleId === bundle.id ? (
                    <textarea 
                      value={bundle.description} 
                      onChange={(e) => {
                        setBundles(prevBundles => 
                          prevBundles.map(b => 
                            b.id === bundle.id 
                              ? { ...b, description: e.target.value }
                              : b
                          )
                        );
                      }}
                    />
                  ) : (
                    <p>{bundle.description}</p>
                  )}
                </div>
                
                <div className="bundle-pricing">
                  <div className="price-item">
                    <span className="price-label">Bundle Price</span>
                    {editingBundleId === bundle.id ? (
                      <input 
                        type="number" 
                        value={bundle.price} 
                        onChange={(e) => {
                          setBundles(prevBundles => 
                            prevBundles.map(b => 
                              b.id === bundle.id 
                                ? { ...b, price: parseFloat(e.target.value) }
                                : b
                            )
                          );
                        }}
                        step="0.01"
                        min="0"
                      />
                    ) : (
                      <span className="price-value">{formatCurrency(bundle.price)}</span>
                    )}
                  </div>
                  <div className="price-item">
                    <span className="price-label">Original Value</span>
                    <span className="price-value original">{formatCurrency(bundle.originalPrice)}</span>
                  </div>
                  <div className="price-item">
                    <span className="price-label">Discount</span>
                    <span className="price-value discount">{bundle.discount}% Off</span>
                  </div>
                </div>
                
                <div className="bundle-products">
                  <h5>Included Products</h5>
                  {editingBundleId === bundle.id ? (
                    <div className="product-selection">
                      {products.map(product => (
                        <div key={product.id} className="product-option">
                          <input 
                            type="checkbox" 
                            id={`bundle-${bundle.id}-product-${product.id}`} 
                            checked={bundle.products.includes(product.id)} 
                            onChange={() => toggleProductInBundle(bundle.id, product.id)}
                          />
                          <label htmlFor={`bundle-${bundle.id}-product-${product.id}`}>
                            {product.name} ({formatCurrency(product.price)}, [handleEditBundle, handleSaveBundle])
                          </label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="product-list">
                      {bundle.products.map(productId => {
                        const product = getProductById(productId);
                        return product ? (
                          <li key={productId}>
                            <span className="product-name">{product.name}</span>
                            <span className="product-price">{formatCurrency(product.price)}</span>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  )}
                </div>
                
                <div className="bundle-metrics">
                  <div className="metric-item">
                    <span className="metric-value">{bundle.sales}</span>
                    <span className="metric-label">Sales</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-value">{formatCurrency(bundle.revenue)}</span>
                    <span className="metric-label">Revenue</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-value">{formatCurrency(bundle.revenue / (bundle.sales || 1))}</span>
                    <span className="metric-label">Avg. Value</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bundle-metrics-panel">
          <div className="panel-header">
            <h3>Bundle Performance</h3>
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
                  <FaBox />
                </div>
                <div className="metric-value">{bundleMetrics.totalSales?.toLocaleString()}</div>
                <div className="metric-label">Total Bundle Sales</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaUsers />
                </div>
                <div className="metric-value">{formatCurrency(bundleMetrics.totalRevenue)}</div>
                <div className="metric-label">Total Revenue</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaPercentage />
                </div>
                <div className="metric-value">{bundleMetrics.averageDiscount}%</div>
                <div className="metric-label">Avg. Discount</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon">
                  <FaChartLine />
                </div>
                <div className="metric-value">{bundleMetrics.conversionRate}%</div>
                <div className="metric-label">Conversion Rate</div>
              </div>
            </div>
            
            <div className="metrics-charts">
              <div className="chart-card">
                <h4>Top Performing Bundles</h4>
                <div className="top-performers">
                  {bundleMetrics.topPerformers?.map((bundle, index) => (
                    <div key={index} className="performer-item">
                      <div className="performer-rank">{index + 1}</div>
                      <div className="performer-details">
                        <div className="performer-name">{bundle.name}</div>
                        <div className="performer-stats">
                          <span>{bundle.sales} sales</span>
                          <span>{formatCurrency(bundle.revenue)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="chart-card">
                <h4>Bundle vs. Individual Sales</h4>
                <div className="comparison-chart">
                  <div className="comparison-section">
                    <h5>Sales Count</h5>
                    <div className="comparison-bars">
                      <div className="comparison-item">
                        <div className="comparison-label">Bundles</div>
                        <div className="comparison-bar-container">
                          <div 
                            className="comparison-bar bundles" 
                            style={{ 
                              width: `${(bundleMetrics.comparisonToIndividual?.bundleSales / 
                                (bundleMetrics.comparisonToIndividual?.bundleSales + 
                                bundleMetrics.comparisonToIndividual?.individualSales)) * 100}%` 
                            }}
                          >
                            {bundleMetrics.comparisonToIndividual?.bundleSales.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="comparison-item">
                        <div className="comparison-label">Individual</div>
                        <div className="comparison-bar-container">
                          <div 
                            className="comparison-bar individual" 
                            style={{ 
                              width: `${(bundleMetrics.comparisonToIndividual?.individualSales / 
                                (bundleMetrics.comparisonToIndividual?.bundleSales + 
                                bundleMetrics.comparisonToIndividual?.individualSales)) * 100}%` 
                            }}
                          >
                            {bundleMetrics.comparisonToIndividual?.individualSales.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="comparison-section">
                    <h5>Average Order Value</h5>
                    <div className="comparison-bars">
                      <div className="comparison-item">
                        <div className="comparison-label">Bundles</div>
                        <div className="comparison-bar-container">
                          <div 
                            className="comparison-bar bundles" 
                            style={{ 
                              width: `${(bundleMetrics.comparisonToIndividual?.averageOrderValue.bundle / 
                                (bundleMetrics.comparisonToIndividual?.averageOrderValue.bundle + 
                                bundleMetrics.comparisonToIndividual?.averageOrderValue.individual)) * 100}%` 
                            }}
                          >
                            {formatCurrency(bundleMetrics.comparisonToIndividual?.averageOrderValue.bundle)}
                          </div>
                        </div>
                      </div>
                      <div className="comparison-item">
                        <div className="comparison-label">Individual</div>
                        <div className="comparison-bar-container">
                          <div 
                            className="comparison-bar individual" 
                            style={{ 
                              width: `${(bundleMetrics.comparisonToIndividual?.averageOrderValue.individual / 
                                (bundleMetrics.comparisonToIndividual?.averageOrderValue.bundle + 
                                bundleMetrics.comparisonToIndividual?.averageOrderValue.individual)) * 100}%` 
                            }}
                          >
                            {formatCurrency(bundleMetrics.comparisonToIndividual?.averageOrderValue.individual)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="chart-card growth-chart">
              <h4>Bundle Sales Trend</h4>
              <div className="chart-placeholder">
                <div className="chart-message">Line chart showing bundle sales trend would be displayed here</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {showAddBundleModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create New Bundle</h3>
              <button className="close-button" onClick={() => setShowAddBundleModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Bundle Name</label>
                <input 
                  type="text" 
                  value={newBundle.name} 
                  onChange={(e) => handleNewBundleChange('name', e.target.value)}
                  placeholder="e.g., Complete Web Development Bundle"
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={newBundle.description} 
                  onChange={(e) => handleNewBundleChange('description', e.target.value)}
                  placeholder="Describe what's included in the bundle and its benefits"
                />
              </div>
              
              <div className="form-group">
                <label>Select Products</label>
                <div className="product-selection">
                  {products.map(product => (
                    <div key={product.id} className="product-option">
                      <input 
                        type="checkbox" 
                        id={`new-bundle-product-${product.id}`} 
                        checked={newBundle.products.includes(product.id)} 
                        onChange={() => toggleProductInNewBundle(product.id)}
                      />
                      <label htmlFor={`new-bundle-product-${product.id}`}>
                        {product.name} ({formatCurrency(product.price)})
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bundle-pricing-summary">
                <div className="pricing-row">
                  <span>Original Value:</span>
                  <span>{formatCurrency(calculateNewBundleOriginalPrice())}</span>
                </div>
                
                <div className="form-group">
                  <label>Bundle Price</label>
                  <input 
                    type="number" 
                    value={newBundle.price} 
                    onChange={(e) => handleNewBundleChange('price', parseFloat(e.target.value))}
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <div className="pricing-row discount">
                  <span>Discount:</span>
                  <span>
                    {calculateNewBundleOriginalPrice() > 0 
                      ? `${Math.round(((calculateNewBundleOriginalPrice() - newBundle.price) / calculateNewBundleOriginalPrice()) * 100)}%` 
                      : '0%'}
                  </span>
                </div>
              </div>
              
              <div className="form-group">
                <label>Status</label>
                <div className="toggle-switch">
                  <input 
                    type="checkbox" 
                    id="new-bundle-status" 
                    checked={newBundle.active} 
                    onChange={(e) => handleNewBundleChange('active', e.target.checked)}
                  />
                  <label htmlFor="new-bundle-status"></label>
                </div>
                <span className="toggle-label">{newBundle.active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                type="button" 
                className="cancel-button"
                onClick={() => setShowAddBundleModal(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="add-button"
                onClick={handleAddBundle}
                disabled={!newBundle.name || newBundle.products.length === 0}
              >
                Create Bundle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BundleOfferings;
