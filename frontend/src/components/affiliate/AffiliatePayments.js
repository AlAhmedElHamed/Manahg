import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AffiliatePayments.css';
import { getMockData } from '../../mock-data/mockDataIntegration';
import useMockData from '../../hooks/useMockData';

/**
 * Component for managing affiliate payments
 */
const AffiliatePayments = () => {
  const { t } = useTranslation();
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
  
  // Use the mock data hook for affiliate payments
  const { isEnabled } = useMockData('affiliate');

  // Fetch payments data
  useEffect(() => {
    const fetchPaymentsData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call to fetch payments data
        // For now, we'll use our centralized mock data system
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Get data from our centralized mock data system
        const mockData = isEnabled ? getMockData('affiliate', { includePayments: true }) : {
          balance: {
            available: 1250.75,
            pending: 450.25,
            total: 1701.00,
            minimumPayout: 50,
            nextPayoutDate: '2025-06-01T00:00:00Z'
          },
          paymentMethods: [
            { id: 'pm1', type: 'paypal', email: 'user@example.com', isDefault: true },
            { id: 'pm2', type: 'bank', accountName: 'John Doe', accountNumber: '****4567', bankName: 'Global Bank', swiftCode: 'GLBAUS33', isDefault: false }
          ],
          paymentHistory: [
            { id: 'pay1', date: '2025-05-01T10:30:00Z', amount: 950.25, method: 'paypal', status: 'completed', reference: 'REF123456' },
            { id: 'pay2', date: '2025-04-01T11:15:00Z', amount: 875.50, method: 'paypal', status: 'completed', reference: 'REF123123' },
            { id: 'pay3', date: '2025-03-01T09:45:00Z', amount: 1025.75, method: 'bank', status: 'completed', reference: 'REF122987' },
            { id: 'pay4', date: '2025-02-01T14:20:00Z', amount: 750.00, method: 'bank', status: 'completed', reference: 'REF122456' }
          ],
          pendingPayments: [
            { id: 'pend1', dueDate: '2025-06-01T00:00:00Z', amount: 450.25, status: 'pending' }
          ]
        };
        
        setPaymentsData(mockData);
        setPaymentMethods(mockData.paymentMethods);
      } catch (error) {
        console.error('Error fetching payments data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPaymentsData();
  }, [isEnabled]);
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  // Handle payout method change
  const handlePayoutMethodChange = (method) => {
    setPayoutMethod(method);
  };
  
  // Handle withdrawal request
  const handleWithdrawal = () => {
    // In a real application, this would send a request to the server
    alert(t('affiliate.withdrawalRequestSubmitted'));
  };
  
  // Handle new payment method form input change
  const handleNewMethodInputChange = (e) => {
    const { name, value } = e.target;
    setNewMethodData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle payment method type change
  const handleMethodTypeChange = (type) => {
    setNewMethodData(prev => ({
      ...prev,
      type
    }));
  };
  
  // Handle add payment method form submission
  const handleAddPaymentMethod = (e) => {
    e.preventDefault();
    
    // In a real application, this would send a request to the server
    // For now, we'll just update the local state
    const newMethod = {
      id: `pm${paymentMethods.length + 1}`,
      ...newMethodData,
      isDefault: paymentMethods.length === 0
    };
    
    setPaymentMethods(prev => [...prev, newMethod]);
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
    
    alert(t('affiliate.paymentMethodAdded'));
  };
  
  // Handle setting a payment method as default
  const handleSetDefaultMethod = (id) => {
    setPaymentMethods(prev => 
      prev.map(method => ({
        ...method,
        isDefault: method.id === id
      }))
    );
  };
  
  // Handle removing a payment method
  const handleRemovePaymentMethod = (id) => {
    if (window.confirm(t('affiliate.confirmRemovePaymentMethod'))) {
      setPaymentMethods(prev => prev.filter(method => method.id !== id));
    }
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="affiliate-payments loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }
  
  // Render no data state
  if (!paymentsData) {
    return (
      <div className="affiliate-payments no-data">
        <div className="no-data-message">
          <i className="fas fa-money-bill-wave no-data-icon"></i>
          <h2>{t('affiliate.noPaymentsData')}</h2>
          <p>{t('affiliate.noPaymentsDescription')}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="affiliate-payments">
      <div className="payments-header">
        <h1>{t('affiliate.payments')}</h1>
      </div>
      
      <div className="balance-cards">
        <div className="balance-card">
          <div className="card-icon available-icon">
            <i className="fas fa-wallet"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.availableBalance')}</h3>
            <div className="card-value">{formatCurrency(paymentsData.balance.available)}</div>
            <div className="card-actions">
              {paymentsData.balance.available >= paymentsData.balance.minimumPayout && (
                <button 
                  className="btn btn-primary withdraw-btn"
                  onClick={handleWithdrawal}
                >
                  {t('affiliate.withdrawFunds')}
                </button>
              )}
              {paymentsData.balance.available < paymentsData.balance.minimumPayout && (
                <div className="minimum-notice">
                  {t('affiliate.minimumPayoutNotice', { amount: formatCurrency(paymentsData.balance.minimumPayout) })}
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="balance-card">
          <div className="card-icon pending-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.pendingCommissions')}</h3>
            <div className="card-value">{formatCurrency(paymentsData.balance.pending)}</div>
            <div className="card-note">{t('affiliate.pendingNote')}</div>
          </div>
        </div>
        
        <div className="balance-card">
          <div className="card-icon total-icon">
            <i className="fas fa-coins"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.totalEarnings')}</h3>
            <div className="card-value">{formatCurrency(paymentsData.balance.total)}</div>
            <div className="card-note">{t('affiliate.lifetimeEarnings')}</div>
          </div>
        </div>
      </div>
      
      <div className="payments-tabs">
        <div className="tab-buttons">
          <button 
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => handleTabChange('history')}
          >
            <i className="fas fa-history"></i>
            {t('affiliate.paymentHistory')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'methods' ? 'active' : ''}`}
            onClick={() => handleTabChange('methods')}
          >
            <i className="fas fa-credit-card"></i>
            {t('affiliate.paymentMethods')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => handleTabChange('settings')}
          >
            <i className="fas fa-cog"></i>
            {t('affiliate.payoutSettings')}
          </button>
        </div>
        
        <div className="tab-content">
          {activeTab === 'history' && (
            <div className="payment-history">
              <h2>{t('affiliate.paymentHistory')}</h2>
              
              {paymentsData.pendingPayments.length > 0 && (
                <div className="pending-payments">
                  <h3>{t('affiliate.pendingPayments')}</h3>
                  <div className="table-container">
                    <table className="payments-table">
                      <thead>
                        <tr>
                          <th>{t('affiliate.dueDate')}</th>
                          <th>{t('affiliate.amount')}</th>
                          <th>{t('affiliate.status')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentsData.pendingPayments.map(payment => (
                          <tr key={payment.id} className="pending-row">
                            <td>{formatDate(payment.dueDate)}</td>
                            <td>{formatCurrency(payment.amount)}</td>
                            <td>
                              <span className="status-badge status-pending">
                                {t('affiliate.statusPending')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              <div className="completed-payments">
                <h3>{t('affiliate.completedPayments')}</h3>
                
                {paymentsData.paymentHistory.length === 0 ? (
                  <div className="no-payments-message">
                    <p>{t('affiliate.noPaymentsYet')}</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="payments-table">
                      <thead>
                        <tr>
                          <th>{t('affiliate.date')}</th>
                          <th>{t('affiliate.amount')}</th>
                          <th>{t('affiliate.method')}</th>
                          <th>{t('affiliate.reference')}</th>
                          <th>{t('affiliate.status')}</th>
                          <th>{t('affiliate.receipt')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentsData.paymentHistory.map(payment => (
                          <tr key={payment.id}>
                            <td>{formatDate(payment.date)}</td>
                            <td>{formatCurrency(payment.amount)}</td>
                            <td>
                              {payment.method === 'paypal' ? (
                                <span className="method-badge paypal">
                                  <i className="fab fa-paypal"></i> PayPal
                                </span>
                              ) : payment.method === 'bank' ? (
                                <span className="method-badge bank">
                                  <i className="fas fa-university"></i> {t('affiliate.bankTransfer')}
                                </span>
                              ) : payment.method === 'crypto' ? (
                                <span className="method-badge crypto">
                                  <i className="fab fa-bitcoin"></i> {t('affiliate.cryptocurrency')}
                                </span>
                              ) : (
                                payment.method
                              )}
                            </td>
                            <td>{payment.reference}</td>
                            <td>
                              <span className={`status-badge status-${payment.status}`}>
                                {t(`affiliate.status${payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}`)}
                              </span>
                            </td>
                            <td>
                              <button className="btn btn-sm btn-secondary">
                                <i className="fas fa-download"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'methods' && (
            <div className="payment-methods">
              <div className="methods-header">
                <h2>{t('affiliate.paymentMethods')}</h2>
                <button 
                  className="btn btn-primary add-method-btn"
                  onClick={() => setShowAddMethodForm(true)}
                >
                  <i className="fas fa-plus"></i>
                  {t('affiliate.addPaymentMethod')}
                </button>
              </div>
              
              {showAddMethodForm && (
                <div className="add-method-form-container">
                  <div className="form-header">
                    <h3>{t('affiliate.addPaymentMethod')}</h3>
                    <button 
                      className="close-btn"
                      onClick={() => setShowAddMethodForm(false)}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                  
                  <form onSubmit={handleAddPaymentMethod} className="add-method-form">
                    <div className="method-type-selector">
                      <div 
                        className={`method-type-option ${newMethodData.type === 'paypal' ? 'active' : ''}`}
                        onClick={() => handleMethodTypeChange('paypal')}
                      >
                        <i className="fab fa-paypal"></i>
                        <span>PayPal</span>
                      </div>
                      <div 
                        className={`method-type-option ${newMethodData.type === 'bank' ? 'active' : ''}`}
                        onClick={() => handleMethodTypeChange('bank')}
                      >
                        <i className="fas fa-university"></i>
                        <span>{t('affiliate.bankTransfer')}</span>
                      </div>
                      <div 
                        className={`method-type-option ${newMethodData.type === 'crypto' ? 'active' : ''}`}
                        onClick={() => handleMethodTypeChange('crypto')}
                      >
                        <i className="fab fa-bitcoin"></i>
                        <span>{t('affiliate.cryptocurrency')}</span>
                      </div>
                    </div>
                    
                    {newMethodData.type === 'paypal' && (
                      <div className="form-group">
                        <label htmlFor="email">{t('affiliate.paypalEmail')}</label>
                        <input 
                          type="email"
                          id="email"
                          name="email"
                          value={newMethodData.email}
                          onChange={handleNewMethodInputChange}
                          placeholder={t('affiliate.paypalEmailPlaceholder')}
                          required
                        />
                      </div>
                    )}
                    
                    {newMethodData.type === 'bank' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="accountName">{t('affiliate.accountName')}</label>
                          <input 
                            type="text"
                            id="accountName"
                            name="accountName"
                            value={newMethodData.accountName}
                            onChange={handleNewMethodInputChange}
                            placeholder={t('affiliate.accountNamePlaceholder')}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="accountNumber">{t('affiliate.accountNumber')}</label>
                          <input 
                            type="text"
                            id="accountNumber"
                            name="accountNumber"
                            value={newMethodData.accountNumber}
                            onChange={handleNewMethodInputChange}
                            placeholder={t('affiliate.accountNumberPlaceholder')}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="bankName">{t('affiliate.bankName')}</label>
                          <input 
                            type="text"
                            id="bankName"
                            name="bankName"
                            value={newMethodData.bankName}
                            onChange={handleNewMethodInputChange}
                            placeholder={t('affiliate.bankNamePlaceholder')}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="swiftCode">{t('affiliate.swiftCode')}</label>
                          <input 
                            type="text"
                            id="swiftCode"
                            name="swiftCode"
                            value={newMethodData.swiftCode}
                            onChange={handleNewMethodInputChange}
                            placeholder={t('affiliate.swiftCodePlaceholder')}
                            required
                          />
                        </div>
                      </>
                    )}
                    
                    {newMethodData.type === 'crypto' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="walletAddress">{t('affiliate.walletAddress')}</label>
                          <input 
                            type="text"
                            id="walletAddress"
                            name="walletAddress"
                            value={newMethodData.walletAddress}
                            onChange={handleNewMethodInputChange}
                            placeholder={t('affiliate.walletAddressPlaceholder')}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="currency">{t('affiliate.cryptoCurrency')}</label>
                          <select
                            id="currency"
                            name="currency"
                            value={newMethodData.currency}
                            onChange={handleNewMethodInputChange}
                            required
                          >
                            <option value="BTC">Bitcoin (BTC)</option>
                            <option value="ETH">Ethereum (ETH)</option>
                            <option value="USDT">Tether (USDT)</option>
                            <option value="USDC">USD Coin (USDC)</option>
                          </select>
                        </div>
                      </>
                    )}
                    
                    <div className="form-actions">
                      <button 
                        type="button" 
                        className="btn btn-secondary cancel-btn"
                        onClick={() => setShowAddMethodForm(false)}
                      >
                        {t('common.cancel')}
                      </button>
                      <button type="submit" className="btn btn-primary save-btn">
                        {t('common.save')}
                      </button>
                    </div>
                  </form>
                </div>
              )}
              
              <div className="methods-list">
                {paymentMethods.length === 0 ? (
                  <div className="no-methods-message">
                    <p>{t('affiliate.noPaymentMethods')}</p>
                    <button 
                      className="btn btn-primary add-first-method-btn"
                      onClick={() => setShowAddMethodForm(true)}
                    >
                      {t('affiliate.addFirstPaymentMethod')}
                    </button>
                  </div>
                ) : (
                  paymentMethods.map(method => (
                    <div key={method.id} className="payment-method-card">
                      <div className="method-icon">
                        {method.type === 'paypal' ? (
                          <i className="fab fa-paypal"></i>
                        ) : method.type === 'bank' ? (
                          <i className="fas fa-university"></i>
                        ) : method.type === 'crypto' ? (
                          <i className="fab fa-bitcoin"></i>
                        ) : (
                          <i className="fas fa-credit-card"></i>
                        )}
                      </div>
                      <div className="method-details">
                        <div className="method-name">
                          {method.type === 'paypal' ? 'PayPal' : 
                           method.type === 'bank' ? t('affiliate.bankTransfer') : 
                           method.type === 'crypto' ? t('affiliate.cryptocurrency') : 
                           method.type}
                          {method.isDefault && (
                            <span className="default-badge">
                              {t('affiliate.default')}
                            </span>
                          )}
                        </div>
                        <div className="method-info">
                          {method.type === 'paypal' && method.email}
                          {method.type === 'bank' && `${method.bankName} - ${method.accountNumber}`}
                          {method.type === 'crypto' && `${method.currency} - ${method.walletAddress.substring(0, 10)}...`}
                        </div>
                      </div>
                      <div className="method-actions">
                        {!method.isDefault && (
                          <button 
                            className="btn btn-sm btn-secondary make-default-btn"
                            onClick={() => handleSetDefaultMethod(method.id)}
                          >
                            {t('affiliate.makeDefault')}
                          </button>
                        )}
                        <button 
                          className="btn btn-sm btn-danger remove-btn"
                          onClick={() => handleRemovePaymentMethod(method.id)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'settings' && (
            <div className="payout-settings">
              <h2>{t('affiliate.payoutSettings')}</h2>
              
              <div className="settings-form">
                <div className="form-group">
                  <label htmlFor="payoutMethod">{t('affiliate.preferredPayoutMethod')}</label>
                  <div className="payout-method-selector">
                    <div 
                      className={`payout-method-option ${payoutMethod === 'paypal' ? 'active' : ''}`}
                      onClick={() => handlePayoutMethodChange('paypal')}
                    >
                      <i className="fab fa-paypal"></i>
                      <span>PayPal</span>
                    </div>
                    <div 
                      className={`payout-method-option ${payoutMethod === 'bank' ? 'active' : ''}`}
                      onClick={() => handlePayoutMethodChange('bank')}
                    >
                      <i className="fas fa-university"></i>
                      <span>{t('affiliate.bankTransfer')}</span>
                    </div>
                    <div 
                      className={`payout-method-option ${payoutMethod === 'crypto' ? 'active' : ''}`}
                      onClick={() => handlePayoutMethodChange('crypto')}
                    >
                      <i className="fab fa-bitcoin"></i>
                      <span>{t('affiliate.cryptocurrency')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="payoutFrequency">{t('affiliate.payoutFrequency')}</label>
                  <select id="payoutFrequency" className="payout-frequency-select">
                    <option value="monthly">{t('affiliate.monthly')}</option>
                    <option value="biweekly">{t('affiliate.biweekly')}</option>
                    <option value="weekly">{t('affiliate.weekly')}</option>
                  </select>
                  <div className="setting-note">
                    {t('affiliate.payoutFrequencyNote')}
                  </div>
                </div>
                
                <div className="form-group">
                  <label>{t('affiliate.minimumPayoutAmount')}</label>
                  <div className="minimum-payout-info">
                    {formatCurrency(paymentsData.balance.minimumPayout)}
                    <div className="setting-note">
                      {t('affiliate.minimumPayoutNote')}
                    </div>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>{t('affiliate.payoutSchedule')}</label>
                  <div className="payout-schedule-info">
                    <div className="next-payout">
                      <span className="label">{t('affiliate.nextScheduledPayout')}:</span>
                      <span className="value">{formatDate(paymentsData.balance.nextPayoutDate)}</span>
                    </div>
                    <div className="setting-note">
                      {t('affiliate.payoutScheduleNote')}
                    </div>
                  </div>
                </div>
                
                <div className="form-group tax-info">
                  <label>{t('affiliate.taxInformation')}</label>
                  <div className="tax-info-content">
                    <p>{t('affiliate.taxInfoDescription')}</p>
                    <button className="btn btn-secondary tax-form-btn">
                      <i className="fas fa-file-alt"></i>
                      {t('affiliate.submitTaxForm')}
                    </button>
                  </div>
                </div>
                
                <div className="form-actions">
                  <button className="btn btn-primary save-settings-btn">
                    {t('common.save')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AffiliatePayments;
