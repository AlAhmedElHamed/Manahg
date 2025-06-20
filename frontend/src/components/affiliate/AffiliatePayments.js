import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AffiliatePayments.css';
import { 
  getAffiliatePayments, 
  updateAffiliatePaymentSettings, 
  requestAffiliatePayment 
} from '../../services/affiliateService';

/**
 * Component for managing affiliate payments
 */
const AffiliatePayments = () => {
  const { t } = useTranslation('courses');
  const [isLoading, setIsLoading] = useState(true);
  const [paymentsData, setPaymentsData] = useState(null);
  const [activeTab, setActiveTab] = useState('history');
  const [payoutMethod, setPayoutMethod] = useState('paypal');
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [showAddMethodForm, setShowAddMethodForm] = useState(false);
  const [newMethodData, setNewMethodData] = useState({
    type: 'paypal',
    email: '',
    accountName: '',
    accountNumber: '',
    bankName: '',
    swiftCode: '',
    walletAddress: '',
    currency: 'USD'
  });
  
  // Mock affiliate ID - should be replaced with real user ID from auth context
  const affiliateId = "current-user-affiliate-id";

  // Fetch affiliate payments data
  const fetchPaymentsData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Get payments data from API
      const payments = await getAffiliatePayments(affiliateId, {
        limit: 50,
        sortBy: 'date',
        sortDirection: 'desc'
      });
      
      // Transform API data to component format if needed
      setPaymentsData({
        pendingPayments: payments.filter(p => p.status === 'pending'),
        paymentHistory: payments.filter(p => p.status !== 'pending'),
        paymentMethods: paymentMethods,
        paymentStats: {
          totalEarned: payments.reduce((sum, p) => sum + p.amount, 0),
          pendingAmount: payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0),
          paidAmount: payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0),
          lastPaymentDate: payments.filter(p => p.status === 'paid').sort((a, b) => new Date(b.date) - new Date(a.date))[0]?.date || null
        }
      });
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching affiliate payments:', error);
      setIsLoading(false);
      
      // Set default data structure if API fails
      setPaymentsData({
        pendingPayments: [],
        paymentHistory: [],
        paymentMethods: paymentMethods,
        paymentStats: {
          totalEarned: 0,
          pendingAmount: 0,
          paidAmount: 0,
          lastPaymentDate: null
        }
      });
    }
  }, [affiliateId, paymentMethods]);

  // Fetch payment methods
  const fetchPaymentMethods = useCallback(async () => {
    try {
      // In a real implementation, this would be an API call
      // For now, we'll use some default methods
      setPaymentMethods([
        {
          id: 'paypal-1',
          type: 'paypal',
          email: 'user@example.com',
          isDefault: true
        }
      ]);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      setPaymentMethods([]);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  useEffect(() => {
    if (paymentMethods.length > 0) {
      fetchPaymentsData();
    }
  }, [fetchPaymentsData, paymentMethods]);

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Handle payout method change
  const handlePayoutMethodChange = (method) => {
    setPayoutMethod(method);
    setNewMethodData({
      ...newMethodData,
      type: method
    });
  };

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewMethodData({
      ...newMethodData,
      [name]: value
    });
  };

  // Add new payment method
  const handleAddPaymentMethod = async (e) => {
    e.preventDefault();
    
    try {
      // In a real implementation, this would be an API call
      const newMethod = {
        id: `${newMethodData.type}-${Date.now()}`,
        ...newMethodData,
        isDefault: paymentMethods.length === 0
      };
      
      const updatedMethods = [...paymentMethods, newMethod];
      setPaymentMethods(updatedMethods);
      
      // Update payment settings on the backend
      await updateAffiliatePaymentSettings(affiliateId, {
        paymentMethods: updatedMethods
      });
      
      setShowAddMethodForm(false);
      setNewMethodData({
        type: 'paypal',
        email: '',
        accountName: '',
        accountNumber: '',
        bankName: '',
        swiftCode: '',
        walletAddress: '',
        currency: 'USD'
      });
    } catch (error) {
      console.error('Error adding payment method:', error);
      // Show error notification
    }
  };

  // Set default payment method
  const handleSetDefaultMethod = async (methodId) => {
    try {
      const updatedMethods = paymentMethods.map(method => ({
        ...method,
        isDefault: method.id === methodId
      }));
      
      setPaymentMethods(updatedMethods);
      
      // Update payment settings on the backend
      await updateAffiliatePaymentSettings(affiliateId, {
        paymentMethods: updatedMethods
      });
    } catch (error) {
      console.error('Error setting default payment method:', error);
      // Show error notification
    }
  };

  // Delete payment method
  const handleDeleteMethod = async (methodId) => {
    try {
      const updatedMethods = paymentMethods.filter(method => method.id !== methodId);
      
      // If we're deleting the default method, set a new default
      if (updatedMethods.length > 0 && paymentMethods.find(m => m.id === methodId)?.isDefault) {
        updatedMethods[0].isDefault = true;
      }
      
      setPaymentMethods(updatedMethods);
      
      // Update payment settings on the backend
      await updateAffiliatePaymentSettings(affiliateId, {
        paymentMethods: updatedMethods
      });
    } catch (error) {
      console.error('Error deleting payment method:', error);
      // Show error notification
    }
  };

  // Request payment
  const handleRequestPayment = async () => {
    try {
      // Find default payment method
      const defaultMethod = paymentMethods.find(method => method.isDefault);
      
      if (!defaultMethod) {
        // Show error notification
        console.error('No default payment method set');
        return;
      }
      
      // Request payment from API
      await requestAffiliatePayment(affiliateId, {
        paymentMethodId: defaultMethod.id,
        amount: paymentsData?.paymentStats?.pendingAmount || 0
      });
      
      // Refresh payments data
      fetchPaymentsData();
      
      // Show success notification
    } catch (error) {
      console.error('Error requesting payment:', error);
      // Show error notification
    }
  };

  // Loading state
  if (isLoading || !paymentsData) {
    return (
      <div className="affiliate-payments">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('Loading payment data...')}</p>
        </div>
      </div>
    );
  }

  // Render payment method form based on selected type
  const renderPaymentMethodForm = () => {
    switch (payoutMethod) {
      case 'paypal':
        return (
          <div className="form-group">
            <label htmlFor="email">{t('PayPal Email')}</label>
            <input
              type="email"
              id="email"
              name="email"
              value={newMethodData.email}
              onChange={handleInputChange}
              required
            />
          </div>
        );
      
      case 'bank':
        return (
          <>
            <div className="form-group">
              <label htmlFor="accountName">{t('Account Holder Name')}</label>
              <input
                type="text"
                id="accountName"
                name="accountName"
                value={newMethodData.accountName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="accountNumber">{t('Account Number')}</label>
              <input
                type="text"
                id="accountNumber"
                name="accountNumber"
                value={newMethodData.accountNumber}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="bankName">{t('Bank Name')}</label>
              <input
                type="text"
                id="bankName"
                name="bankName"
                value={newMethodData.bankName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="swiftCode">{t('SWIFT/BIC Code')}</label>
              <input
                type="text"
                id="swiftCode"
                name="swiftCode"
                value={newMethodData.swiftCode}
                onChange={handleInputChange}
                required
              />
            </div>
          </>
        );
      
      case 'crypto':
        return (
          <div className="form-group">
            <label htmlFor="walletAddress">{t('Wallet Address')}</label>
            <input
              type="text"
              id="walletAddress"
              name="walletAddress"
              value={newMethodData.walletAddress}
              onChange={handleInputChange}
              required
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="affiliate-payments">
      <div className="payments-header">
        <h2>{t('Affiliate Payments')}</h2>
        <div className="payments-summary">
          <div className="summary-item">
            <span className="label">{t('Total Earned')}:</span>
            <span className="value">${paymentsData.paymentStats.totalEarned.toFixed(2)}</span>
          </div>
          <div className="summary-item">
            <span className="label">{t('Pending')}:</span>
            <span className="value">${paymentsData.paymentStats.pendingAmount.toFixed(2)}</span>
          </div>
          <div className="summary-item">
            <span className="label">{t('Paid')}:</span>
            <span className="value">${paymentsData.paymentStats.paidAmount.toFixed(2)}</span>
          </div>
          {paymentsData.paymentStats.lastPaymentDate && (
            <div className="summary-item">
              <span className="label">{t('Last Payment')}:</span>
              <span className="value">
                {new Date(paymentsData.paymentStats.lastPaymentDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="payments-tabs">
        <button
          className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => handleTabChange('history')}
        >
          {t('Payment History')}
        </button>
        <button
          className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => handleTabChange('pending')}
        >
          {t('Pending Payments')}
        </button>
        <button
          className={`tab-button ${activeTab === 'methods' ? 'active' : ''}`}
          onClick={() => handleTabChange('methods')}
        >
          {t('Payment Methods')}
        </button>
      </div>

      <div className="payments-content">
        {activeTab === 'history' && (
          <div className="payment-history">
            <h3>{t('Payment History')}</h3>
            {paymentsData.paymentHistory.length > 0 ? (
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>{t('Date')}</th>
                    <th>{t('Amount')}</th>
                    <th>{t('Method')}</th>
                    <th>{t('Status')}</th>
                    <th>{t('Reference')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsData.paymentHistory.map(payment => (
                    <tr key={payment.id}>
                      <td>{new Date(payment.date).toLocaleDateString()}</td>
                      <td>${payment.amount.toFixed(2)}</td>
                      <td>{payment.method}</td>
                      <td>
                        <span className={`status ${payment.status}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td>{payment.reference || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <p>{t('No payment history found.')}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pending' && (
          <div className="pending-payments">
            <div className="pending-header">
              <h3>{t('Pending Payments')}</h3>
              {paymentsData.paymentStats.pendingAmount > 0 && paymentMethods.length > 0 && (
                <button 
                  className="request-payment-btn"
                  onClick={handleRequestPayment}
                >
                  {t('Request Payment')}
                </button>
              )}
            </div>
            
            {paymentsData.pendingPayments.length > 0 ? (
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>{t('Date')}</th>
                    <th>{t('Amount')}</th>
                    <th>{t('Source')}</th>
                    <th>{t('Status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsData.pendingPayments.map(payment => (
                    <tr key={payment.id}>
                      <td>{new Date(payment.date).toLocaleDateString()}</td>
                      <td>${payment.amount.toFixed(2)}</td>
                      <td>{payment.source}</td>
                      <td>
                        <span className="status pending">
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <p>{t('No pending payments found.')}</p>
              </div>
            )}
            
            {paymentsData.paymentStats.pendingAmount > 0 && paymentMethods.length === 0 && (
              <div className="payment-notice">
                <p>{t('You have pending payments. Please add a payment method to request a payout.')}</p>
                <button 
                  className="add-method-btn"
                  onClick={() => {
                    setActiveTab('methods');
                    setShowAddMethodForm(true);
                  }}
                >
                  {t('Add Payment Method')}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'methods' && (
          <div className="payment-methods">
            <div className="methods-header">
              <h3>{t('Payment Methods')}</h3>
              {!showAddMethodForm && (
                <button 
                  className="add-method-btn"
                  onClick={() => setShowAddMethodForm(true)}
                >
                  {t('Add Method')}
                </button>
              )}
            </div>
            
            {showAddMethodForm && (
              <div className="add-method-form">
                <h4>{t('Add Payment Method')}</h4>
                <div className="method-type-selector">
                  <button 
                    className={`method-type ${payoutMethod === 'paypal' ? 'active' : ''}`}
                    onClick={() => handlePayoutMethodChange('paypal')}
                  >
                    PayPal
                  </button>
                  <button 
                    className={`method-type ${payoutMethod === 'bank' ? 'active' : ''}`}
                    onClick={() => handlePayoutMethodChange('bank')}
                  >
                    {t('Bank Transfer')}
                  </button>
                  <button 
                    className={`method-type ${payoutMethod === 'crypto' ? 'active' : ''}`}
                    onClick={() => handlePayoutMethodChange('crypto')}
                  >
                    {t('Cryptocurrency')}
                  </button>
                </div>
                
                <form onSubmit={handleAddPaymentMethod}>
                  {renderPaymentMethodForm()}
                  
                  <div className="form-group">
                    <label htmlFor="currency">{t('Currency')}</label>
                    <select
                      id="currency"
                      name="currency"
                      value={newMethodData.currency}
                      onChange={handleInputChange}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="CAD">CAD</option>
                      <option value="AUD">AUD</option>
                    </select>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      type="button" 
                      className="cancel-btn"
                      onClick={() => setShowAddMethodForm(false)}
                    >
                      {t('Cancel')}
                    </button>
                    <button 
                      type="submit" 
                      className="save-btn"
                    >
                      {t('Save Method')}
                    </button>
                  </div>
                </form>
              </div>
            )}
            
            {!showAddMethodForm && (
              <>
                {paymentMethods.length > 0 ? (
                  <div className="methods-list">
                    {paymentMethods.map(method => (
                      <div key={method.id} className="method-item">
                        <div className="method-info">
                          <div className="method-type-icon">
                            {method.type === 'paypal' && 'PayPal'}
                            {method.type === 'bank' && t('Bank')}
                            {method.type === 'crypto' && t('Crypto')}
                          </div>
                          <div className="method-details">
                            {method.type === 'paypal' && (
                              <span>{method.email}</span>
                            )}
                            {method.type === 'bank' && (
                              <span>{method.bankName} - {method.accountName}</span>
                            )}
                            {method.type === 'crypto' && (
                              <span>{method.walletAddress.substring(0, 12)}...</span>
                            )}
                            <span className="method-currency">{method.currency}</span>
                          </div>
                        </div>
                        <div className="method-actions">
                          {method.isDefault ? (
                            <span className="default-badge">{t('Default')}</span>
                          ) : (
                            <button 
                              className="set-default-btn"
                              onClick={() => handleSetDefaultMethod(method.id)}
                            >
                              {t('Set as Default')}
                            </button>
                          )}
                          <button 
                            className="delete-btn"
                            onClick={() => handleDeleteMethod(method.id)}
                          >
                            {t('Delete')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <p>{t('No payment methods found.')}</p>
                    <p>{t('Add a payment method to receive your affiliate earnings.')}</p>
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

export default AffiliatePayments;
