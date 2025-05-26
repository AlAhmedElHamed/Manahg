import React, {useState, useEffect, useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddPaymentMethod.css';

// Import Stripe.js if using Stripe Elements
// import { loadStripe } from '@stripe/stripe-js';
// import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const AddPaymentMethod = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentType, setPaymentType] = useState('card');
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [paypalEnabled, setPaypalEnabled] = useState(false);
  const [fawryEnabled, setFawryEnabled] = useState(false);
  const [paymobEnabled, setPaymobEnabled] = useState(false);
  
  // Card form state
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvc: '',
    setAsDefault: true
  });
  
  // PayPal form state
  const [paypalForm, setPaypalForm] = useState({
    email: '',
    setAsDefault: true
  });
  
  // Bank account form state
  const [bankForm, setBankForm] = useState({
    accountNumber: '',
    routingNumber: '',
    accountHolder: '',
    accountType: 'checking',
    setAsDefault: true
  });
  
  // Fawry form state
  const [fawryForm, setFawryForm] = useState({
    mobileNumber: '',
    email: '',
    setAsDefault: true
  });
  
  // Paymob form state
  const [paymobForm, setPaymobForm] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    setAsDefault: true
  });

  const fetchPaymentSettings = useCallback(async () => {
    try {
      // Fetch Stripe settings
      const stripeResponse = await axios.get('/api/payment-settings/stripe');
      setStripeEnabled(stripeResponse.data.enabled);
      
      // Fetch PayPal settings
      const paypalResponse = await axios.get('/api/payment-settings/paypal');
      setPaypalEnabled(paypalResponse.data.enabled);
      
      // Fetch Fawry settings
      const fawryResponse = await axios.get('/api/payment-settings/fawry');
      setFawryEnabled(fawryResponse.data.enabled);
      
      // Fetch Paymob settings
      const paymobResponse = await axios.get('/api/payment-settings/paymob');
      setPaymobEnabled(paymobResponse.data.enabled);
      
      // If Stripe is not enabled but another gateway is, default to that one
      if (!stripeResponse.data.enabled) {
        if (paypalResponse.data.enabled) {
          setPaymentType('paypal');
        } else if (fawryResponse.data.enabled) {
          setPaymentType('fawry');
        } else if (paymobResponse.data.enabled) {
          setPaymentType('paymob');
        }
      }
      
      // If no gateways are enabled, show an error
      if (!stripeResponse.data.enabled && 
          !paypalResponse.data.enabled && 
          !fawryResponse.data.enabled && 
          !paymobResponse.data.enabled) {
        setError('No payment gateways are currently enabled. Please contact the administrator.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payment settings');
    }
  }, []);

  useEffect(() => {
    fetchPaymentSettings();
  }, [fetchPaymentSettings]);

  const handleCardChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCardForm({
      ...cardForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handlePaypalChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPaypalForm({
      ...paypalForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleBankChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBankForm({
      ...bankForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleFawryChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFawryForm({
      ...fawryForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handlePaymobChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPaymobForm({
      ...paymobForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const validateCardForm = () => {
    if (!cardForm.cardNumber.trim()) return 'Card number is required';
    if (!cardForm.cardHolder.trim()) return 'Cardholder name is required';
    if (!cardForm.expiryMonth.trim()) return 'Expiry month is required';
    if (!cardForm.expiryYear.trim()) return 'Expiry year is required';
    if (!cardForm.cvc.trim()) return 'CVC is required';
    
    // Basic validation
    if (!/^\d{16}$/.test(cardForm.cardNumber.replace(/\s/g, ''))) {
      return 'Card number must be 16 digits';
    }
    
    if (!/^\d{1,2}$/.test(cardForm.expiryMonth)) {
      return 'Expiry month must be 1-2 digits';
    }
    
    if (parseInt(cardForm.expiryMonth) < 1 || parseInt(cardForm.expiryMonth) > 12) {
      return 'Expiry month must be between 1-12';
    }
    
    if (!/^\d{4}$/.test(cardForm.expiryYear)) {
      return 'Expiry year must be 4 digits';
    }
    
    const currentYear = new Date().getFullYear();
    if (parseInt(cardForm.expiryYear) < currentYear) {
      return 'Card has expired';
    }
    
    if (!/^\d{3,4}$/.test(cardForm.cvc)) {
      return 'CVC must be 3-4 digits';
    }
    
    return null;
  };

  const validatePaypalForm = () => {
    if (!paypalForm.email.trim()) return 'Email is required';
    
    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paypalForm.email)) {
      return 'Please enter a valid email address';
    }
    
    return null;
  };

  const validateBankForm = () => {
    if (!bankForm.accountNumber.trim()) return 'Account number is required';
    if (!bankForm.routingNumber.trim()) return 'Routing number is required';
    if (!bankForm.accountHolder.trim()) return 'Account holder name is required';
    
    // Basic validation
    if (!/^\d{8,17}$/.test(bankForm.accountNumber.replace(/\s/g, ''))) {
      return 'Account number must be 8-17 digits';
    }
    
    if (!/^\d{9}$/.test(bankForm.routingNumber.replace(/\s/g, ''))) {
      return 'Routing number must be 9 digits';
    }
    
    return null;
  };
  
  const validateFawryForm = () => {
    if (!fawryForm.mobileNumber.trim()) return 'Mobile number is required';
    if (!fawryForm.email.trim()) return 'Email is required';
    
    // Basic mobile number validation for Egypt
    if (!/^01[0-2|5]{1}[0-9]{8}$/.test(fawryForm.mobileNumber.replace(/\s/g, ''))) {
      return 'Please enter a valid Egyptian mobile number';
    }
    
    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fawryForm.email)) {
      return 'Please enter a valid email address';
    }
    
    return null;
  };
  
  const validatePaymobForm = () => {
    if (!paymobForm.cardNumber.trim()) return 'Card number is required';
    if (!paymobForm.cardHolder.trim()) return 'Cardholder name is required';
    if (!paymobForm.expiryMonth.trim()) return 'Expiry month is required';
    if (!paymobForm.expiryYear.trim()) return 'Expiry year is required';
    if (!paymobForm.cvv.trim()) return 'CVV is required';
    
    // Basic validation
    if (!/^\d{16}$/.test(paymobForm.cardNumber.replace(/\s/g, ''))) {
      return 'Card number must be 16 digits';
    }
    
    if (!/^\d{1,2}$/.test(paymobForm.expiryMonth)) {
      return 'Expiry month must be 1-2 digits';
    }
    
    if (parseInt(paymobForm.expiryMonth) < 1 || parseInt(paymobForm.expiryMonth) > 12) {
      return 'Expiry month must be between 1-12';
    }
    
    if (!/^\d{4}$/.test(paymobForm.expiryYear)) {
      return 'Expiry year must be 4 digits';
    }
    
    const currentYear = new Date().getFullYear();
    if (parseInt(paymobForm.expiryYear) < currentYear) {
      return 'Card has expired';
    }
    
    if (!/^\d{3,4}$/.test(paymobForm.cvv)) {
      return 'CVV must be 3-4 digits';
    }
    
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setError(null);
    
    // Validate form based on payment type
    let validationError = null;
    
    if (paymentType === 'card') {
      validationError = validateCardForm();
    } else if (paymentType === 'paypal') {
      validationError = validatePaypalForm();
    } else if (paymentType === 'bank') {
      validationError = validateBankForm();
    } else if (paymentType === 'fawry') {
      validationError = validateFawryForm();
    } else if (paymentType === 'paymob') {
      validationError = validatePaymobForm();
    }
    
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setLoading(true);
    
    try {
      // In a real implementation, you would use Stripe.js or PayPal SDK
      // to securely collect payment information
      
      // For this demo, we'll simulate a successful API call
      let response;
      
      if (paymentType === 'card') {
        response = await axios.post('/api/payment-methods/card', {
          cardNumber: cardForm.cardNumber.replace(/\s/g, ''),
          cardHolder: cardForm.cardHolder,
          expiryMonth: cardForm.expiryMonth,
          expiryYear: cardForm.expiryYear,
          cvc: cardForm.cvc,
          setAsDefault: cardForm.setAsDefault
        });
      } else if (paymentType === 'paypal') {
        response = await axios.post('/api/payment-methods/paypal', {
          email: paypalForm.email,
          setAsDefault: paypalForm.setAsDefault
        });
      } else if (paymentType === 'bank') {
        response = await axios.post('/api/payment-methods/bank', {
          accountNumber: bankForm.accountNumber.replace(/\s/g, ''),
          routingNumber: bankForm.routingNumber.replace(/\s/g, ''),
          accountHolder: bankForm.accountHolder,
          accountType: bankForm.accountType,
          setAsDefault: bankForm.setAsDefault
        });
      } else if (paymentType === 'fawry') {
        response = await axios.post('/api/payment-methods/fawry', {
          mobileNumber: fawryForm.mobileNumber.replace(/\s/g, ''),
          email: fawryForm.email,
          setAsDefault: fawryForm.setAsDefault
        });
      } else if (paymentType === 'paymob') {
        response = await axios.post('/api/payment-methods/paymob', {
          cardNumber: paymobForm.cardNumber.replace(/\s/g, ''),
          cardHolder: paymobForm.cardHolder,
          expiryMonth: paymobForm.expiryMonth,
          expiryYear: paymobForm.expiryYear,
          cvv: paymobForm.cvv,
          setAsDefault: paymobForm.setAsDefault
        });
      }
      
      setLoading(false);
      
      // Redirect to payment methods page
      navigate('/payment-methods');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add payment method');
      setLoading(false);
    }
  };

  const formatCardNumber = (value) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // Add a space after every 4 digits
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    
    return formatted;
  };

  return (
    <div className="add-payment-method">
      <div className="form-header">
        <h2>Add Payment Method</h2>
        <p>Enter your payment information securely</p>
      </div>
      
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      
      <div className="payment-type-selector">
        {stripeEnabled && (
          <button 
            className={`type-btn ${paymentType === 'card' ? 'active' : ''}`}
            onClick={() => setPaymentType('card')}
            type="button"
          >
            <i className="far fa-credit-card"></i>
            <span>Credit Card</span>
          </button>
        )}
        
        {paypalEnabled && (
          <button 
            className={`type-btn ${paymentType === 'paypal' ? 'active' : ''}`}
            onClick={() => setPaymentType('paypal')}
            type="button"
          >
            <i className="fab fa-paypal"></i>
            <span>PayPal</span>
          </button>
        )}
        
        {fawryEnabled && (
          <button 
            className={`type-btn ${paymentType === 'fawry' ? 'active' : ''}`}
            onClick={() => setPaymentType('fawry')}
            type="button"
          >
            <i className="fas fa-money-bill-wave"></i>
            <span>Fawry</span>
          </button>
        )}
        
        {paymobEnabled && (
          <button 
            className={`type-btn ${paymentType === 'paymob' ? 'active' : ''}`}
            onClick={() => setPaymentType('paymob')}
            type="button"
          >
            <i className="fas fa-credit-card"></i>
            <span>Paymob</span>
          </button>
        )}
        
        <button 
          className={`type-btn ${paymentType === 'bank' ? 'active' : ''}`}
          onClick={() => setPaymentType('bank')}
          type="button"
        >
          <i className="fas fa-university"></i>
          <span>Bank Account</span>
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="payment-form">
        {paymentType === 'card' && (
          <div className="card-form">
            <div className="form-group">
              <label htmlFor="cardNumber">Card Number</label>
              <input
                type="text"
                id="cardNumber"
                name="cardNumber"
                className="form-control"
                placeholder="1234 5678 9012 3456"
                value={cardForm.cardNumber}
                onChange={(e) => {
                  const formatted = formatCardNumber(e.target.value);
                  setCardForm({ ...cardForm, cardNumber: formatted });
                }}
                maxLength={19}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="cardHolder">Cardholder Name</label>
              <input
                type="text"
                id="cardHolder"
                name="cardHolder"
                className="form-control"
                placeholder="John Doe"
                value={cardForm.cardHolder}
                onChange={handleCardChange}
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="expiryMonth">Expiry Month</label>
                <select
                  id="expiryMonth"
                  name="expiryMonth"
                  className="form-control"
                  value={cardForm.expiryMonth}
                  onChange={handleCardChange}
                  required
                >
                  <option value="">Month</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {(i + 1).toString().padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="expiryYear">Expiry Year</label>
                <select
                  id="expiryYear"
                  name="expiryYear"
                  className="form-control"
                  value={cardForm.expiryYear}
                  onChange={handleCardChange}
                  required
                >
                  <option value="">Year</option>
                  {Array.from({ length: 10 }, (_, i) => {
                    const year = new Date().getFullYear() + i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="cvc">CVC</label>
                <input
                  type="text"
                  id="cvc"
                  name="cvc"
                  className="form-control"
                  placeholder="123"
                  value={cardForm.cvc}
                  onChange={handleCardChange}
                  maxLength={4}
                  required
                />
              </div>
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                id="setAsDefault"
                name="setAsDefault"
                className="form-check-input"
                checked={cardForm.setAsDefault}
                onChange={handleCardChange}
              />
              <label className="form-check-label" htmlFor="setAsDefault">
                Set as default payment method
              </label>
            </div>
          </div>
        )}
        
        {paymentType === 'paypal' && (
          <div className="paypal-form">
            <div className="form-group">
              <label htmlFor="paypalEmail">PayPal Email</label>
              <input
                type="email"
                id="paypalEmail"
                name="email"
                className="form-control"
                placeholder="your.email@example.com"
                value={paypalForm.email}
                onChange={handlePaypalChange}
                required
              />
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                id="paypalSetAsDefault"
                name="setAsDefault"
                className="form-check-input"
                checked={paypalForm.setAsDefault}
                onChange={handlePaypalChange}
              />
              <label className="form-check-label" htmlFor="paypalSetAsDefault">
                Set as default payment method
              </label>
            </div>
            
            <div className="paypal-info">
              <p>
                <i className="fas fa-info-circle"></i>
                You will be redirected to PayPal to complete the setup.
              </p>
            </div>
          </div>
        )}
        
        {paymentType === 'bank' && (
          <div className="bank-form">
            <div className="form-group">
              <label htmlFor="accountHolder">Account Holder Name</label>
              <input
                type="text"
                id="accountHolder"
                name="accountHolder"
                className="form-control"
                placeholder="John Doe"
                value={bankForm.accountHolder}
                onChange={handleBankChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="accountType">Account Type</label>
              <select
                id="accountType"
                name="accountType"
                className="form-control"
                value={bankForm.accountType}
                onChange={handleBankChange}
                required
              >
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="routingNumber">Routing Number</label>
              <input
                type="text"
                id="routingNumber"
                name="routingNumber"
                className="form-control"
                placeholder="123456789"
                value={bankForm.routingNumber}
                onChange={handleBankChange}
                maxLength={9}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="accountNumber">Account Number</label>
              <input
                type="text"
                id="accountNumber"
                name="accountNumber"
                className="form-control"
                placeholder="1234567890"
                value={bankForm.accountNumber}
                onChange={handleBankChange}
                maxLength={17}
                required
              />
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                id="bankSetAsDefault"
                name="setAsDefault"
                className="form-check-input"
                checked={bankForm.setAsDefault}
                onChange={handleBankChange}
              />
              <label className="form-check-label" htmlFor="bankSetAsDefault">
                Set as default payment method
              </label>
            </div>
            
            <div className="bank-info">
              <p>
                <i className="fas fa-info-circle"></i>
                Your bank account information is securely stored and processed.
              </p>
            </div>
          </div>
        )}
        
        {paymentType === 'fawry' && (
          <div className="fawry-form">
            <div className="form-group">
              <label htmlFor="fawryMobileNumber">Mobile Number</label>
              <input
                type="text"
                id="fawryMobileNumber"
                name="mobileNumber"
                className="form-control"
                placeholder="01xxxxxxxxx"
                value={fawryForm.mobileNumber}
                onChange={handleFawryChange}
                required
              />
              <small className="form-text text-muted">
                Enter your Egyptian mobile number (e.g., 01012345678)
              </small>
            </div>
            
            <div className="form-group">
              <label htmlFor="fawryEmail">Email Address</label>
              <input
                type="email"
                id="fawryEmail"
                name="email"
                className="form-control"
                placeholder="your.email@example.com"
                value={fawryForm.email}
                onChange={handleFawryChange}
                required
              />
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                id="fawrySetAsDefault"
                name="setAsDefault"
                className="form-check-input"
                checked={fawryForm.setAsDefault}
                onChange={handleFawryChange}
              />
              <label className="form-check-label" htmlFor="fawrySetAsDefault">
                Set as default payment method
              </label>
            </div>
            
            <div className="fawry-info">
              <p>
                <i className="fas fa-info-circle"></i>
                You will receive a payment reference number via SMS to complete your payment at any Fawry outlet.
              </p>
            </div>
          </div>
        )}
        
        {paymentType === 'paymob' && (
          <div className="paymob-form">
            <div className="form-group">
              <label htmlFor="paymobCardNumber">Card Number</label>
              <input
                type="text"
                id="paymobCardNumber"
                name="cardNumber"
                className="form-control"
                placeholder="1234 5678 9012 3456"
                value={paymobForm.cardNumber}
                onChange={(e) => {
                  const formatted = formatCardNumber(e.target.value);
                  setPaymobForm({ ...paymobForm, cardNumber: formatted });
                }}
                maxLength={19}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="paymobCardHolder">Cardholder Name</label>
              <input
                type="text"
                id="paymobCardHolder"
                name="cardHolder"
                className="form-control"
                placeholder="John Doe"
                value={paymobForm.cardHolder}
                onChange={handlePaymobChange}
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="paymobExpiryMonth">Expiry Month</label>
                <select
                  id="paymobExpiryMonth"
                  name="expiryMonth"
                  className="form-control"
                  value={paymobForm.expiryMonth}
                  onChange={handlePaymobChange}
                  required
                >
                  <option value="">Month</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {(i + 1).toString().padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="paymobExpiryYear">Expiry Year</label>
                <select
                  id="paymobExpiryYear"
                  name="expiryYear"
                  className="form-control"
                  value={paymobForm.expiryYear}
                  onChange={handlePaymobChange}
                  required
                >
                  <option value="">Year</option>
                  {Array.from({ length: 10 }, (_, i) => {
                    const year = new Date().getFullYear() + i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="paymobCvv">CVV</label>
                <input
                  type="text"
                  id="paymobCvv"
                  name="cvv"
                  className="form-control"
                  placeholder="123"
                  value={paymobForm.cvv}
                  onChange={handlePaymobChange}
                  maxLength={4}
                  required
                />
              </div>
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                id="paymobSetAsDefault"
                name="setAsDefault"
                className="form-check-input"
                checked={paymobForm.setAsDefault}
                onChange={handlePaymobChange}
              />
              <label className="form-check-label" htmlFor="paymobSetAsDefault">
                Set as default payment method
              </label>
            </div>
            
            <div className="paymob-info">
              <p>
                <i className="fas fa-info-circle"></i>
                Your card information is securely processed through Paymob's payment gateway.
              </p>
            </div>
          </div>
        )}
        
        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/payment-methods')}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Add Payment Method'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPaymentMethod;
