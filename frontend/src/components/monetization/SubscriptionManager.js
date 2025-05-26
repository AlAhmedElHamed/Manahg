import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaCreditCard, FaHistory } from 'react-icons/fa';
import './SubscriptionManager.css';

const SubscriptionManager = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [editingTier, setEditingTier] = useState(null);
  const [showTierForm, setShowTierForm] = useState(false);
  const [showBundleForm, setShowBundleForm] = useState(false);
  const [bundles, setBundles] = useState([]);
  const [editingBundle, setEditingBundle] = useState(null);
  const [invoices, setInvoices] = useState([]);
  
  

const handleBundleSubmit = useCallback((e) => { {
    e.preventDefault();
    // Logic to save bundle
    setShowBundleForm(false);
    setEditingBundle(null);
  }, []);\n\nconst handleTierSubmit = useCallback((e) => { {
    e.preventDefault();
    // Logic to save tier
    setShowTierForm(false);
    setEditingTier(null);
  }, []);// Fetch subscriptions, tiers, bundles and invoices
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockSubscriptions = [
      {
        id: 1,
        userId: 101,
        userName: 'John Smith',
        tierName: 'Professional',
        status: 'active',
        startDate: '2025-01-15',
        endDate: '2026-01-15',
        autoRenew: true,
        price: 199.99,
        paymentMethod: 'Credit Card',
        lastPayment: '2025-04-15'
      },
      {
        id: 2,
        userId: 102,
        userName: 'Sarah Johnson',
        tierName: 'Enterprise',
        status: 'active',
        startDate: '2025-02-10',
        endDate: '2026-02-10',
        autoRenew: true,
        price: 499.99,
        paymentMethod: 'Bank Transfer',
        lastPayment: '2025-04-10'
      },
      {
        id: 3,
        userId: 103,
        userName: 'Michael Brown',
        tierName: 'Basic',
        status: 'expired',
        startDate: '2024-11-05',
        endDate: '2025-04-05',
        autoRenew: false,
        price: 99.99,
        paymentMethod: 'PayPal',
        lastPayment: '2024-11-05'
      }
    ];
    
    const mockTiers = [
      {
        id: 1,
        name: 'Basic',
        price: 99.99,
        billingCycle: 'monthly',
        features: [
          'Up to 5 courses',
          'Basic analytics',
          'Email support',
          'Standard video hosting'
        ],
        isPopular: false,
        maxStudents: 100,
        maxInstructors: 1,
        maxStorage: '10GB'
      },
      {
        id: 2,
        name: 'Professional',
        price: 199.99,
        billingCycle: 'monthly',
        features: [
          'Up to 20 courses',
          'Advanced analytics',
          'Priority support',
          'HD video hosting',
          'Custom domain'
        ],
        isPopular: true,
        maxStudents: 500,
        maxInstructors: 5,
        maxStorage: '50GB'
      },
      {
        id: 3,
        name: 'Enterprise',
        price: 499.99,
        billingCycle: 'monthly',
        features: [
          'Unlimited courses',
          'Enterprise analytics',
          'Dedicated support',
          '4K video hosting',
          'Custom domain',
          'White labeling',
          'API access'
        ],
        isPopular: false,
        maxStudents: 'Unlimited',
        maxInstructors: 'Unlimited',
        maxStorage: '500GB'
      }
    ];
    
    const mockBundles = [
      {
        id: 1,
        name: 'Starter Bundle',
        description: 'Perfect for new course creators',
        includedTiers: ['Basic'],
        additionalFeatures: [
          'Course creation workshop',
          'Marketing starter kit'
        ],
        price: 89.99,
        regularPrice: 99.99,
        duration: '3 months'
      },
      {
        id: 2,
        name: 'Growth Bundle',
        description: 'Ideal for expanding your course offerings',
        includedTiers: ['Professional'],
        additionalFeatures: [
          'Advanced marketing tools',
          'Student engagement toolkit',
          '1-on-1 onboarding call'
        ],
        price: 179.99,
        regularPrice: 199.99,
        duration: '6 months'
      }
    ];
    
    const mockInvoices = [
      {
        id: 1,
        userId: 101,
        userName: 'John Smith',
        amount: 199.99,
        status: 'paid',
        date: '2025-04-15',
        dueDate: '2025-04-15',
        items: [
          { description: 'Professional Plan - Monthly', amount: 199.99 }
        ],
        paymentMethod: 'Credit Card'
      },
      {
        id: 2,
        userId: 102,
        userName: 'Sarah Johnson',
        amount: 499.99,
        status: 'paid',
        date: '2025-04-10',
        dueDate: '2025-04-10',
        items: [
          { description: 'Enterprise Plan - Monthly', amount: 499.99 }
        ],
        paymentMethod: 'Bank Transfer'
      },
      {
        id: 3,
        userId: 104,
        userName: 'David Wilson',
        amount: 199.99,
        status: 'overdue',
        date: '2025-03-15',
        dueDate: '2025-03-25',
        items: [
          { description: 'Professional Plan - Monthly', amount: 199.99 }
        ],
        paymentMethod: 'Credit Card'
      }
    ];
    
    setSubscriptions(mockSubscriptions);
    setTiers(mockTiers);
    setBundles(mockBundles);
    setInvoices(mockInvoices);
  }, []);
  
  // Handle tier form submission
  
  
  // Handle bundle form submission
  
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <div className="subscription-manager">
      <div className="subscription-header">
        <h2>Subscription Management</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'subscriptions' ? 'active' : ''} 
            onClick={() => setActiveTab('subscriptions')}
          >
            Subscriptions
          </button>
          <button 
            className={activeTab === 'tiers' ? 'active' : ''} 
            onClick={() => setActiveTab('tiers')}
          >
            Subscription Tiers
          </button>
          <button 
            className={activeTab === 'bundles' ? 'active' : ''} 
            onClick={() => setActiveTab('bundles')}
          >
            Bundle Offerings
          </button>
          <button 
            className={activeTab === 'invoices' ? 'active' : ''} 
            onClick={() => setActiveTab('invoices')}
          >
            Billing & Invoices
          </button>
        </div>
      </div>
      
      <div className="subscription-content">
        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div className="subscriptions-tab">
            <div className="actions-bar">
              <input type="text" placeholder="Search subscriptions..." className="search-input" />
              <div className="filters">
                <select defaultValue="">
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="pending">Pending</option>
                </select>
                <select defaultValue="">
                  <option value="">All Tiers</option>
                  {tiers.map(tier => (
                    <option key={tier.id} value={tier.name}>{tier.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="subscriptions-list">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Tier</th>
                    <th>Status</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Price</th>
                    <th>Auto-Renew</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map(subscription => (
                    <tr key={subscription.id} className={`status-${subscription.status}`}>
                      <td>{subscription.userName}</td>
                      <td>{subscription.tierName}</td>
                      <td>
                        <span className={`status-badge ${subscription.status}`}>
                          {subscription.status}
                        </span>
                      </td>
                      <td>{formatDate(subscription.startDate)}</td>
                      <td>{formatDate(subscription.endDate)}</td>
                      <td>{formatCurrency(subscription.price)}</td>
                      <td>
                        {subscription.autoRenew ? 
                          <FaCheck className="icon-success" /> : 
                          <FaTimes className="icon-danger" />
                        }
                      </td>
                      <td className="actions">
                        <button className="icon-button" title="Edit">
                          <FaEdit />
                        </button>
                        <button className="icon-button" title="View payment history">
                          <FaHistory />
                        </button>
                        <button className="icon-button danger" title="Cancel subscription">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Subscription Tiers Tab */}
        {activeTab === 'tiers' && (
          <div className="tiers-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingTier(null);
                setShowTierForm(true);
              }}>
                <FaPlus /> Add New Tier
              </button>
            </div>
            
            {showTierForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingTier ? 'Edit Tier' : 'Add New Tier'}</h3>
                  <form onSubmit={handleTierSubmit}>
                    <div className="form-group">
                      <label>Tier Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingTier?.name || ''} 
                        required 
                      />
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Price</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          defaultValue={editingTier?.price || ''} 
                          required 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Billing Cycle</label>
                        <select defaultValue={editingTier?.billingCycle || 'monthly'}>
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="annually">Annually</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Features (one per line)</label>
                      <textarea 
                        rows="5"
                        defaultValue={editingTier?.features.join('\n') || ''}
                        required
                      ></textarea>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Max Students</label>
                        <input 
                          type="text"
                          defaultValue={editingTier?.maxStudents || ''}
                          required
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Max Instructors</label>
                        <input 
                          type="text"
                          defaultValue={editingTier?.maxInstructors || ''}
                          required
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Max Storage</label>
                        <input 
                          type="text"
                          defaultValue={editingTier?.maxStorage || ''}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="isPopular"
                        defaultChecked={editingTier?.isPopular || false}
                      />
                      <label htmlFor="isPopular">Mark as Popular</label>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowTierForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingTier ? 'Update Tier' : 'Create Tier'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="tiers-grid">
              {tiers.map(tier => (
                <div key={tier.id} className={`tier-card ${tier.isPopular ? 'popular' : ''}`}>
                  {tier.isPopular && <div className="popular-badge">Most Popular</div>}
                  <h3 className="tier-name">{tier.name}</h3>
                  <div className="tier-price">
                    <span className="amount">{formatCurrency(tier.price)}</span>
                    <span className="cycle">/{tier.billingCycle}</span>
                  </div>
                  
                  <ul className="tier-features">
                    {tier.features.map((feature, index) => (
                      <li key={index}><FaCheck /> {feature}</li>
                    ))}
                  </ul>
                  
                  <div className="tier-limits">
                    <div className="limit">
                      <label>Students:</label>
                      <span>{tier.maxStudents}</span>
                    </div>
                    <div className="limit">
                      <label>Instructors:</label>
                      <span>{tier.maxInstructors}</span>
                    </div>
                    <div className="limit">
                      <label>Storage:</label>
                      <span>{tier.maxStorage}</span>
                    </div>
                  </div>
                  
                  <div className="tier-actions">
                    <button className="edit-button" onClick={() => {
                      setEditingTier(tier);
                      setShowTierForm(true);
                    }}>
                      <FaEdit /> Edit
                    </button>
                    <button className="delete-button">
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Bundle Offerings Tab */}
        {activeTab === 'bundles' && (
          <div className="bundles-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingBundle(null);
                setShowBundleForm(true);
              }}>
                <FaPlus /> Add New Bundle
              </button>
            </div>
            
            {showBundleForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingBundle ? 'Edit Bundle' : 'Add New Bundle'}</h3>
                  <form onSubmit={handleBundleSubmit}>
                    <div className="form-group">
                      <label>Bundle Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingBundle?.name || ''} 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Description</label>
                      <textarea 
                        rows="2"
                        defaultValue={editingBundle?.description || ''}
                        required
                      ></textarea>
                    </div>
                    
                    <div className="form-group">
                      <label>Included Tiers</label>
                      <div className="checkbox-group">
                        {tiers.map(tier => (
                          <div key={tier.id} className="checkbox">
                            <input 
                              type="checkbox"
                              id={`tier-${tier.id}`}
                              defaultChecked={editingBundle?.includedTiers.includes(tier.name) || false}
                            />
                            <label htmlFor={`tier-${tier.id}`}>{tier.name}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Additional Features (one per line)</label>
                      <textarea 
                        rows="3"
                        defaultValue={editingBundle?.additionalFeatures.join('\n') || ''}
                        required
                      ></textarea>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Bundle Price</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          defaultValue={editingBundle?.price || ''} 
                          required 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Regular Price</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          defaultValue={editingBundle?.regularPrice || ''} 
                          required 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Duration</label>
                        <input 
                          type="text"
                          defaultValue={editingBundle?.duration || ''}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowBundleForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingBundle ? 'Update Bundle' : 'Create Bundle'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="bundles-grid">
              {bundles.map(bundle => (
                <div key={bundle.id} className="bundle-card">
                  <div className="bundle-header">
                    <h3>{bundle.name}</h3>
                    <div className="bundle-price">
                      <span className="discount-price">{formatCurrency(bundle.price)}</span>
                      <span className="regular-price">{formatCurrency(bundle.regularPrice)}</span>
                    </div>
                  </div>
                  
                  <p className="bundle-description">{bundle.description}</p>
                  
                  <div className="bundle-duration">
                    <span>Duration: {bundle.duration}</span>
                  </div>
                  
                  <div className="bundle-tiers">
                    <h4>Included Tiers:</h4>
                    <ul>
                      {bundle.includedTiers.map((tier, index) => (
                        <li key={index}>{tier}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bundle-features">
                    <h4>Additional Features:</h4>
                    <ul>
                      {bundle.additionalFeatures.map((feature, index) => (
                        <li key={index}><FaCheck /> {feature}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bundle-actions">
                    <button className="edit-button" onClick={() => {
                      setEditingBundle(bundle);
                      setShowBundleForm(true);
                    }}>
                      <FaEdit /> Edit
                    </button>
                    <button className="delete-button">
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Billing & Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="invoices-tab">
            <div className="actions-bar">
              <input type="text" placeholder="Search invoices..." className="search-input" />
              <div className="filters">
                <select defaultValue="">
                  <option value="">All Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <input type="date" placeholder="From date" />
                <input type="date" placeholder="To date" />
              </div>
            </div>
            
            <div className="invoices-list">
              <table>
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>User</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Due Date</th>
                    <th>Payment Method</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(invoice => (
                    <tr key={invoice.id} className={`status-${invoice.status}`}>
                      <td>INV-{invoice.id.toString().padStart(5, '0')}</td>
                      <td>{invoice.userName}</td>
                      <td>{formatCurrency(invoice.amount)}</td>
                      <td>
                        <span className={`status-badge ${invoice.status}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td>{formatDate(invoice.date)}</td>
                      <td>{formatDate(invoice.dueDate)}</td>
                      <td>{invoice.paymentMethod}</td>
                      <td className="actions">
                        <button className="icon-button" title="View invoice">
                          <FaEdit />
                        </button>
                        <button className="icon-button" title="Process payment">
                          <FaCreditCard />
                        </button>
                        <button className="icon-button danger" title="Delete invoice">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionManager;
