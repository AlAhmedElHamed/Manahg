import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PaymentSettings from '../components/payments/PaymentSettings';
import './PaymentMethodsPage.css';

const PaymentMethodsPage = () => {
  const [activeTab, setActiveTab] = useState('settings');
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (activeTab === 'methods') {
      fetchPaymentMethods();
    } else {
      setLoading(false);
    }
  }, [activeTab]);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      console.log('Using mock payment methods data');
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock payment methods data
      const mockPaymentMethods = [
        {
          _id: 'pm_123456',
          type: 'card',
          isDefault: true,
          card: {
            brand: 'Visa',
            last4: '4242',
            expMonth: 12,
            expYear: 2025
          },
          createdAt: '2023-01-15T00:00:00.000Z'
        },
        {
          _id: 'pm_234567',
          type: 'card',
          isDefault: false,
          card: {
            brand: 'Mastercard',
            last4: '5555',
            expMonth: 10,
            expYear: 2024
          },
          createdAt: '2023-02-20T00:00:00.000Z'
        },
        {
          _id: 'pm_345678',
          type: 'paypal',
          isDefault: false,
          paypal: {
            email: 'user@example.com'
          },
          createdAt: '2023-03-10T00:00:00.000Z'
        }
      ];
      
      setPaymentMethods(mockPaymentMethods);
      setLoading(false);
    } catch (err) {
      setError('Failed to load payment methods');
      setLoading(false);
    }
  };

  const handleDeleteMethod = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment method?')) {
      try {
        console.log(`Mock deleting payment method with ID: ${id}`);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update UI by filtering out the deleted method
        setPaymentMethods(paymentMethods.filter(method => method._id !== id));
      } catch (err) {
        setError('Failed to delete payment method');
      }
    }
  };

  const formatCardNumber = (number) => {
    return `•••• •••• •••• ${number.slice(-4)}`;
  };

  const formatExpiryDate = (month, year) => {
    return `${month.toString().padStart(2, '0')}/${year.toString().slice(-2)}`;
  };

  const getCardIcon = (brand) => {
    switch (brand.toLowerCase()) {
      case 'visa':
        return <i className="fab fa-cc-visa"></i>;
      case 'mastercard':
        return <i className="fab fa-cc-mastercard"></i>;
      case 'amex':
      case 'american express':
        return <i className="fab fa-cc-amex"></i>;
      case 'discover':
        return <i className="fab fa-cc-discover"></i>;
      case 'jcb':
        return <i className="fab fa-cc-jcb"></i>;
      case 'diners':
      case 'diners club':
        return <i className="fab fa-cc-diners-club"></i>;
      default:
        return <i className="far fa-credit-card"></i>;
    }
  };

  return (
    <div className="payment-methods-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Payment Methods</h1>
          <p>Manage your payment gateways and saved payment methods</p>
        </div>
      </div>

      <div className="page-tabs">
        <button 
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <i className="fas fa-cog"></i> Gateway Settings
        </button>
        <button 
          className={`tab-btn ${activeTab === 'methods' ? 'active' : ''}`}
          onClick={() => setActiveTab('methods')}
        >
          <i className="fas fa-credit-card"></i> Saved Payment Methods
        </button>
      </div>

      <div className="page-content">
        {activeTab === 'settings' && (
          <PaymentSettings />
        )}

        {activeTab === 'methods' && (
          <div className="payment-methods-container">
            {loading ? (
              <div className="loading-container">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            ) : (
              <>
                <div className="methods-header">
                  <h2>Saved Payment Methods</h2>
                  <Link to="/payment-methods/add" className="btn btn-primary">
                    <i className="fas fa-plus"></i> Add Payment Method
                  </Link>
                </div>

                {paymentMethods.length === 0 ? (
                  <div className="no-methods">
                    <div className="no-methods-icon">
                      <i className="far fa-credit-card"></i>
                    </div>
                    <h3>No Payment Methods</h3>
                    <p>You don't have any saved payment methods yet.</p>
                    <Link to="/payment-methods/add" className="btn btn-primary">
                      Add Payment Method
                    </Link>
                  </div>
                ) : (
                  <div className="methods-list">
                    {paymentMethods.map(method => (
                      <div key={method._id} className="method-card">
                        <div className="method-icon">
                          {method.type === 'card' ? (
                            getCardIcon(method.card.brand)
                          ) : method.type === 'paypal' ? (
                            <i className="fab fa-paypal"></i>
                          ) : (
                            <i className="fas fa-money-bill-wave"></i>
                          )}
                        </div>
                        <div className="method-details">
                          {method.type === 'card' ? (
                            <>
                              <h3>{method.card.brand}</h3>
                              <p className="method-number">{formatCardNumber(method.card.last4)}</p>
                              <div className="method-meta">
                                <span>Expires: {formatExpiryDate(method.card.expMonth, method.card.expYear)}</span>
                                {method.isDefault && <span className="default-badge">Default</span>}
                              </div>
                            </>
                          ) : method.type === 'paypal' ? (
                            <>
                              <h3>PayPal</h3>
                              <p className="method-email">{method.paypal.email}</p>
                              {method.isDefault && <span className="default-badge">Default</span>}
                            </>
                          ) : (
                            <>
                              <h3>Bank Account</h3>
                              <p className="method-number">•••• {method.bankAccount.last4}</p>
                              {method.isDefault && <span className="default-badge">Default</span>}
                            </>
                          )}
                        </div>
                        <div className="method-actions">
                          {!method.isDefault && (
                            <button 
                              className="btn btn-sm btn-outline-primary"
                              onClick={async () => {
                                try {
                                  console.log(`Mock setting payment method ${method._id} as default`);
                                  
                                  // Simulate API delay
                                  await new Promise(resolve => setTimeout(resolve, 500));
                                  
                                  // Update UI directly instead of refetching
                                  const updatedMethods = paymentMethods.map(m => ({
                                    ...m,
                                    isDefault: m._id === method._id
                                  }));
                                  
                                  setPaymentMethods(updatedMethods);
                                } catch (err) {
                                  setError('Failed to set default payment method');
                                }
                              }}
                            >
                              Set as Default
                            </button>
                          )}
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteMethod(method._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentMethodsPage;
